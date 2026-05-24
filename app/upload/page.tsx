"use client";

import { useState, useRef } from "react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadedFile, setUploadedFile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<number | null>(null);

  function handleFileSelect(selectedFile: File) {
    setFile(selectedFile);
    setUploadedFile(null);
    setShowPreview(false);
    setProgress(0);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);

    const droppedFile = e.dataTransfer.files[0];

    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }

  function clearFile() {
    setFile(null);
    setUploadedFile(null);
    setProgress(0);
    setShowPreview(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function animateProgress(target: number, duration: number, cb?: () => void) {
    const start = performance.now();
    const from = progress;

    function step(now: number) {
      const percent = Math.min((now - start) / duration, 1);
      const value = Math.round(from + (target - from) * percent);

      setProgress(value);

      if (percent < 1) {
        progressRef.current = requestAnimationFrame(step);
      } else {
        cb?.();
      }
    }

    progressRef.current = requestAnimationFrame(step);
  }

  async function handleUpload() {
    if (!file) return;

    setLoading(true);
    setUploadedFile(null);
    setShowPreview(false);
    setProgress(0);

    animateProgress(70, 1000, () => animateProgress(90, 700));

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (progressRef.current) {
        cancelAnimationFrame(progressRef.current);
      }

      animateProgress(100, 300, () => {
        setTimeout(() => setProgress(0), 600);
      });

      if (data.success && data.preview) {
        localStorage.setItem("studyvault_notes", data.preview);
        localStorage.setItem("studyvault_filename", data.filename);

        const existingHistory = JSON.parse(
          localStorage.getItem("studyvault_history") || "[]"
        );

        const newEntry = {
          id: crypto.randomUUID(),
          filename: data.filename,
          preview: data.preview,
          uploadedAt: new Date().toLocaleString(),
        };

        existingHistory.unshift(newEntry);

        localStorage.setItem(
          "studyvault_history",
          JSON.stringify(existingHistory)
        );
      }

      setUploadedFile(data);
    } catch (error) {
      if (progressRef.current) {
        cancelAnimationFrame(progressRef.current);
      }

      setProgress(0);

      setUploadedFile({
        success: false,
        message: "Upload failed. Please try again.",
      });
    }

    setLoading(false);
  }

  const formatSize = (bytes: number) => {
    return (bytes / 1024).toFixed(1) + " KB";
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070a13] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.16),transparent_35%)]" />

      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:60px_60px]" />

      <section className="relative z-10 flex min-h-screen items-center justify-center px-8 py-12">
        <div className="w-full max-w-5xl">
          <div className="mb-10 animate-fade-up text-center">
            <p className="mb-3 font-mono text-sm tracking-[0.3em] text-blue-400">
              STUDYVAULT AI
            </p>

            <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">
              Upload Your Notes
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-400">
              Drop your PDFs, notes, or study material and turn them into an AI-powered study companion.
            </p>
          </div>

          <div className="animate-fade-up rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-2xl backdrop-blur-xl md:p-10">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`group relative flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-10 text-center transition-all duration-300 ${
                dragging
                  ? "scale-[1.02] border-blue-400 bg-blue-500/10"
                  : "border-gray-600 hover:border-blue-500 hover:bg-blue-500/5"
              }`}
            >
              <div className="absolute inset-6 rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />

              <div
                className={`relative mb-6 text-7xl transition-all duration-300 ${
                  dragging ? "scale-125 -translate-y-2" : "group-hover:scale-110"
                }`}
              >
                ☁️
              </div>

              <h2 className="relative text-2xl font-bold">
                {dragging ? "Drop your file here" : "Drag & drop your file"}
              </h2>

              <p className="relative mt-3 text-gray-400">
                or{" "}
                <span className="font-semibold text-blue-400 underline underline-offset-4">
                  browse files
                </span>{" "}
                — PDF, TXT, DOC, DOCX
              </p>

              <p className="relative mt-4 text-sm text-gray-500">
                Recommended: PDF files under 5MB for faster extraction.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
            />

            {file && (
              <div className="mt-6 animate-slide-in rounded-2xl border border-white/10 bg-gray-900/80 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-2xl">
                    📄
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">
                      {file.name}
                    </p>

                    <p className="text-sm text-gray-400">
                      {formatSize(file.size)}
                    </p>
                  </div>

                  <button
                    onClick={clearFile}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-red-300 transition hover:bg-red-500/20"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            {loading && progress > 0 && (
              <div className="mt-6 animate-slide-in">
                <div className="h-3 overflow-hidden rounded-full bg-gray-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-2 text-sm text-gray-400">
                  {progress < 100
                    ? `Uploading and extracting text... ${progress}%`
                    : "Processing complete..."}
                </p>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={loading || !file}
              className={`mt-7 flex w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 text-lg font-bold transition-all duration-200 ${
                loading || !file
                  ? "cursor-not-allowed bg-gray-800 text-gray-500"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/20 hover:-translate-y-1 hover:shadow-blue-500/30"
              }`}
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Uploading...
                </>
              ) : (
                <>↑ Upload File</>
              )}
            </button>

            {uploadedFile?.success && (
              <div className="mt-7 animate-slide-in rounded-2xl border border-green-500/30 bg-green-500/10 p-6">
                <div className="mb-4 flex items-center gap-3 text-xl font-bold text-green-300">
                  <span>✓</span>
                  Upload Successful
                </div>

                <div className="grid gap-3 text-sm text-gray-300 md:grid-cols-3">
                  <p>
                    <span className="block text-gray-500">File</span>
                    {uploadedFile.filename}
                  </p>

                  <p>
                    <span className="block text-gray-500">Size</span>
                    {formatSize(uploadedFile.size)}
                  </p>

                  <p>
                    <span className="block text-gray-500">Type</span>
                    {uploadedFile.type}
                  </p>
                </div>

                <p className="mt-4 text-sm text-green-300">
                  Saved to StudyVault memory and notes history.
                </p>

                {uploadedFile.preview && (
                  <>
                    <button
                      onClick={() => setShowPreview((prev) => !prev)}
                      className="mt-5 text-sm font-semibold text-blue-400 hover:text-blue-300"
                    >
                      {showPreview ? "▲ Hide extracted text" : "▼ Show extracted text"}
                    </button>

                    {showPreview && (
                      <div className="mt-4 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-gray-950 p-5 text-sm leading-7 text-gray-300">
                        {uploadedFile.preview}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {uploadedFile && !uploadedFile.success && (
              <div className="mt-7 animate-slide-in rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
                <div className="mb-2 flex items-center gap-3 text-lg font-bold text-red-300">
                  ⚠ Upload Failed
                </div>

                <p className="text-gray-300">
                  {uploadedFile.message}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-up {
          animation: fadeUp 0.7s ease both;
        }

        .animate-slide-in {
          animation: slideIn 0.35s ease both;
        }
      `}</style>
    </main>
  );
}