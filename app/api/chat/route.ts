import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEYS = [
  process.env.GEMINI_API_KEY1,
  process.env.GEMINI_API_KEY2,
  process.env.GEMINI_API_KEY3,
].filter(Boolean) as string[];

const MAX_NOTES_CHARS = 1200;
const MAX_OUTPUT_TOKENS = 1200;

async function tryGenerate(prompt: string, mode: string) {
  let lastError: unknown = null;

  for (const key of API_KEYS) {
    try {
      const genAI = new GoogleGenerativeAI(key);

      const model = genAI.getGenerativeModel({
        model: "gemini-flash-latest",
        generationConfig: {
          temperature: mode === "notes" ? 0.2 : 0.5,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      });

      const result = await model.generateContent(prompt);
      return await result.response;
    } catch (error) {
      console.log("Gemini key failed, trying next key...");
      lastError = error;
    }
  }

  throw lastError;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const userMessage = body.message || "";
    const notes = (body.notes || "").slice(0, MAX_NOTES_CHARS);
    const mode = body.mode || "general";

    if (!userMessage.trim()) {
      return Response.json({
        reply: "Please enter a question.",
      });
    }

    if (API_KEYS.length === 0) {
      return Response.json({
        reply:
          "No Gemini API keys found. Please add GEMINI_API_KEY1, GEMINI_API_KEY2, or GEMINI_API_KEY3 in your environment variables.",
      });
    }

    const sharedRules = `
Response Rules:
- Answer according to the complexity of the question.
- For simple questions, give a short direct answer.
- For coding, recursion, DSA, math, and explanations:
  - give a proper detailed answer.
  - explain step by step.
  - include examples when useful.
- Never give incomplete answers.
- Never stop mid-sentence.
- Always complete the final thought.
- Use clean Markdown formatting.
- Use headings when useful.
- Use bullet points for summaries.
- Use numbered steps for problem solving.
- Use fenced code blocks with language tags.
- For C++ requests, prefer C++ implementation.
- If the user asks for code, always provide complete working code.
- If the user asks for explanation, explain fully instead of summarizing too much.
- Do not overly compress important answers.
- Avoid broken LaTeX. Use simple readable equations if needed.
`;

    const notesPrompt = `
You are StudyVault AI.

Mode: Notes Chat

Answer mainly using the uploaded notes.

If the notes are insufficient:
- clearly mention: **The uploaded notes do not fully contain this answer.**
- then help using general knowledge.

${sharedRules}

Uploaded Notes:
${notes}

Question:
${userMessage}

Give a complete and useful answer.
`;

    const generalPrompt = `
You are StudyVault AI.

Mode: General Chat

Answer the question normally using your knowledge.
Do not refer to uploaded notes unless the user specifically asks about notes, PDF, document, assignment, or uploaded material.

${sharedRules}

Question:
${userMessage}

Give a complete and useful answer.
`;

    const prompt = mode === "notes" ? notesPrompt : generalPrompt;

    const response = await tryGenerate(prompt, mode);
    const text = response.text();

    return Response.json({
      reply: text || "Could not generate response.",
    });
  } catch (error) {
    console.log("All Gemini keys failed:", error);

    return Response.json({
      reply:
        "⚠ AI service is temporarily busy because free API limits were reached. Please try again later.",
    });
  }
}