export const runtime = "nodejs";

const pdfParse = require("pdf-parse/lib/pdf-parse.js");

// ── Constants ──────────────────────────────────────────────────────────────────
const MAX_FILE_SIZE_MB  = 20;
const MAX_FILE_SIZE     = MAX_FILE_SIZE_MB * 1024 * 1024;
const MAX_PREVIEW_CHARS = 8000;

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf":                                                  "PDF",
  "text/plain":                                                       "Plain Text",
  "application/msword":                                               "Word Document",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "Word Document (DOCX)",
};

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Clean up raw extracted text: collapse whitespace, remove junk lines. */
function cleanText(raw: string): string {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 1)           // drop single-char artifact lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")                  // collapse excessive blank lines
    .trim();
}

/** Rough word count for metadata. */
function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Rough reading time in minutes. */
function readingTime(words: number): number {
  return Math.max(1, Math.round(words / 200));
}

/** Extract text from a PDF buffer. */
async function extractPdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return cleanText(data.text);
}

/** Extract text from a plain-text buffer. */
function extractPlainText(buffer: Buffer): string {
  return cleanText(buffer.toString("utf-8"));
}

/** Best-effort plain-text extraction from a DOCX (unzips XML, strips tags). */
async function extractDocx(buffer: Buffer): Promise<string> {
  // Dynamically import to avoid issues if the package is absent
  try {
    const AdmZip = (await import("adm-zip")).default;
    const zip    = new AdmZip(buffer);
    const entry  = zip.getEntry("word/document.xml");
    if (!entry) throw new Error("No document.xml found in DOCX.");
    const xml    = entry.getData().toString("utf-8");
    const text   = xml
      .replace(/<w:p[ >]/g, "\n<w:p>")           // paragraph → newline
      .replace(/<[^>]+>/g, "")                    // strip all tags
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    return cleanText(text);
  } catch {
    return "DOCX text extraction failed — try converting to PDF first.";
  }
}

// ── Route handler ──────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  // 1. Parse multipart form
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return Response.json(
      { success: false, message: "Invalid form data — could not parse request." },
      { status: 400 }
    );
  }

  const file = formData.get("file") as File | null;

  // 2. Validate file presence
  if (!file || typeof file === "string") {
    return Response.json(
      { success: false, message: "No file uploaded. Please select a file and try again." },
      { status: 400 }
    );
  }

  // 3. Validate file type
  const mimeType   = file.type || "";
  const friendlyType = ALLOWED_TYPES[mimeType];
  if (!friendlyType) {
    return Response.json(
      {
        success: false,
        message: `Unsupported file type "${mimeType || "unknown"}". Please upload a PDF, TXT, DOC, or DOCX file.`,
      },
      { status: 415 }
    );
  }

  // 4. Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return Response.json(
      {
        success: false,
        message: `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`,
      },
      { status: 413 }
    );
  }

  if (file.size === 0) {
    return Response.json(
      { success: false, message: "The uploaded file is empty. Please upload a file with content." },
      { status: 400 }
    );
  }

  // 5. Read file into buffer
  let buffer: Buffer;
  try {
    const bytes = await file.arrayBuffer();
    buffer      = Buffer.from(bytes);
  } catch {
    return Response.json(
      { success: false, message: "Failed to read the file. Please try again." },
      { status: 500 }
    );
  }

  // 6. Extract text based on type
  let extractedText = "";
  let extractionNote: string | null = null;

  try {
    if (mimeType === "application/pdf") {
      extractedText = await extractPdf(buffer);
    } else if (mimeType === "text/plain") {
      extractedText = extractPlainText(buffer);
    } else if (
      mimeType === "application/msword" ||
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      extractedText = await extractDocx(buffer);
    }

    if (!extractedText.trim()) {
      extractedText  = "";
      extractionNote = "No readable text could be extracted. The file may be scanned or image-based.";
    }
  } catch (error: unknown) {
    console.error("[StudyVault Upload] Extraction error:", error);
    extractedText  = "";
    extractionNote = "Text extraction encountered an error. The file was uploaded but content could not be read.";
  }

  // 7. Build metadata
  const words   = wordCount(extractedText);
  const readMin = readingTime(words);
  const preview = extractedText.slice(0, MAX_PREVIEW_CHARS);

  // 8. Return enriched response
  return Response.json({
    success:   true,
    message:   "File uploaded successfully!",
    filename:  file.name,
    size:      file.size,
    type:      friendlyType,
    mimeType,
    metadata: {
      wordCount:       words,
      readingTimeMin:  readMin,
      charCount:       extractedText.length,
      truncated:       extractedText.length > MAX_PREVIEW_CHARS,
      extractionNote:  extractionNote ?? null,
    },
    preview,
  });
}