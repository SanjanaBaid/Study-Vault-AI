"use client";

import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useState, useEffect, useRef } from "react";

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hello! Ask me anything 🚀",
    },
  ]);

  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"general" | "notes">("general");
  const [loading, setLoading] = useState(false);
  const [notesAvailable, setNotesAvailable] = useState(false);
  const [fileName, setFileName] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const savedNotes = localStorage.getItem("studyvault_notes");
    const savedFileName = localStorage.getItem("studyvault_filename");

    setNotesAvailable(!!savedNotes);
    setFileName(savedFileName || "");
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage() {
    if (input.trim() === "" || loading) return;

    const userText = input;
    const savedNotes = localStorage.getItem("studyvault_notes");

    if (mode === "notes" && !savedNotes) {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userText },
        {
          role: "ai",
          text: "Please upload a PDF first or switch to **General Chat** mode.",
        },
      ]);

      setInput("");
      return;
    }

    const existingChats = JSON.parse(
      localStorage.getItem("studyvault_chats") || "[]"
    );

    existingChats.push({
      message: userText,
      mode,
      createdAt: new Date().toLocaleString(),
    });

    localStorage.setItem("studyvault_chats", JSON.stringify(existingChats));

    setMessages((prev) => [...prev, { role: "user", text: userText }]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userText,
          notes: savedNotes,
          mode,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.reply || "I could not generate a response.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Error connecting to AI.",
        },
      ]);
    }

    setLoading(false);
  }

  function clearNotes() {
    localStorage.removeItem("studyvault_notes");
    localStorage.removeItem("studyvault_filename");

    setNotesAvailable(false);
    setFileName("");
    setMode("general");

    setMessages((prev) => [
      ...prev,
      {
        role: "ai",
        text: "Uploaded notes cleared. You can continue in **General Chat** mode.",
      },
    ]);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070a13] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.16),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_35%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px]" />

      <section className="relative z-10 flex min-h-screen flex-col">
        <header className="border-b border-white/10 bg-gray-950/60 px-8 py-7 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="animate-fade-up">
              <p className="mb-2 font-mono text-xs tracking-[0.3em] text-blue-400">
                STUDYVAULT AI
              </p>

              <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
                AI Study Chat
              </h1>

              <p className="mt-3 max-w-2xl text-gray-400">
                Ask general questions or switch to notes mode for PDF-based answers.
              </p>
            </div>

            <div className="animate-fade-up flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/10 bg-gray-900/80 p-1">
                <button
                  onClick={() => setMode("general")}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    mode === "general"
                      ? "bg-blue-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  General Chat
                </button>

                <button
                  onClick={() => setMode("notes")}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    mode === "notes"
                      ? "bg-purple-600 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Notes Chat
                </button>
              </div>

              {notesAvailable ? (
                <>
                  <span className="rounded-2xl border border-green-400/20 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-300">
                    ● Notes loaded: {fileName || "Uploaded notes"}
                  </span>

                  <button
                    onClick={clearNotes}
                    className="rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                  >
                    Clear Notes
                  </button>
                </>
              ) : (
                <span className="rounded-2xl border border-yellow-400/20 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-300">
                  No notes uploaded
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-8 py-8">
          <div className="flex-1 overflow-y-auto rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`mb-6 flex animate-message-in ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div
                  className={`max-w-3xl rounded-3xl px-5 py-4 leading-relaxed shadow-lg ${
                    message.role === "user"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                      : "border border-white/10 bg-gray-900/90 text-gray-100"
                  }`}
                >
                  <div className="prose prose-invert max-w-none prose-p:my-2 prose-headings:mb-3 prose-headings:mt-4 prose-li:my-1">
                    <ReactMarkdown
                      remarkPlugins={[remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                      components={{
                        code(props) {
                          const { children, className } = props;
                          const match = /language-(\w+)/.exec(className || "");

                          return match ? (
                            <SyntaxHighlighter
                              style={oneDark}
                              language={match[1]}
                              PreTag="div"
                            >
                              {String(children).replace(/\n$/, "")}
                            </SyntaxHighlighter>
                          ) : (
                            <code className="rounded bg-gray-950 px-1.5 py-0.5 text-sm">
                              {children}
                            </code>
                          );
                        },
                      }}
                    >
                      {message.text}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="mb-6 flex justify-start animate-message-in">
                <div className="rounded-3xl border border-white/10 bg-gray-900/90 px-5 py-4">
                  <div className="flex items-center gap-2 text-gray-300">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:120ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-pink-400 [animation-delay:240ms]" />
                    <span className="ml-2 text-sm">Thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="mt-5 rounded-3xl border border-white/10 bg-gray-950/70 p-4 shadow-xl backdrop-blur-xl">
            <div className="flex gap-4">
              <input
                type="text"
                placeholder={
                  mode === "notes"
                    ? "Ask from your notes..."
                    : "Ask anything..."
                }
                value={input}
                disabled={loading}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessage();
                  }
                }}
                className="flex-1 rounded-2xl border border-white/10 bg-gray-900 px-5 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500/60 disabled:opacity-50"
              />

              <button
                onClick={sendMessage}
                disabled={loading}
                className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes messageIn {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .animate-fade-up {
          animation: fadeUp 0.6s ease both;
        }

        .animate-message-in {
          animation: messageIn 0.35s ease both;
        }
      `}</style>
    </main>
  );
}