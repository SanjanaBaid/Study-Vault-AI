"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// ── Types ──────────────────────────────────────────────────────────────────────
interface StatCard {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: React.ReactNode;
}

interface ActionCard {
  href: string;
  title: string;
  desc: string;
  label: string;
  delay: string;
  color: string;
  glow: string;
  icon: React.ReactNode;
  badge?: string;
}

// ── Tiny hook: animated counter ────────────────────────────────────────────────
function useCounter(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return val;
}

// ── Stat card with animated number ────────────────────────────────────────────
function StatItem({ label, value, sub, color, icon }: StatCard) {
  const numeric = parseInt(value.replace(/\D/g, "")) || 0;
  const counted = useCounter(numeric);
  const display = isNaN(numeric) || numeric === 0 ? value : String(counted);

  return (
    <div
      className={`
        relative overflow-hidden bg-gray-900/80 border border-gray-800/60
        rounded-2xl p-5 flex items-center gap-4
        hover:border-gray-700 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30
        transition-all duration-300 group
      `}
    >
      {/* Glow on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${color} blur-2xl -z-10`} />

      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color} bg-opacity-10`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-white tracking-tight">{display}</p>
        <p className="text-sm font-medium text-white/80">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [notesCount, setNotesCount] = useState(0);
  const [filename, setFilename]     = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const history = JSON.parse(localStorage.getItem("studyvault_history") || "[]");
      setNotesCount(history.length);
      setFilename(localStorage.getItem("studyvault_filename"));
    } catch {}
  }, []);

  // ── Data ───────────────────────────────────────────────────────────────────
  const stats: StatCard[] = [
    {
      label: "Notes Uploaded",
      value: String(notesCount),
      sub:   notesCount === 1 ? "1 document in vault" : `${notesCount} documents in vault`,
      color: "bg-blue-500/10 text-blue-400",
      icon: (
        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      label: "AI Sessions",
      value: "0",
      sub:   "Chat sessions started",
      color: "bg-violet-500/10 text-violet-400",
      icon: (
        <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3-3-3z" />
        </svg>
      ),
    },
    {
      label: "Study Streak",
      value: "1",
      sub:   "Days in a row",
      color: "bg-amber-500/10 text-amber-400",
      icon: (
        <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      label: "Words Indexed",
      value: "0",
      sub:   "Across all uploads",
      color: "bg-green-500/10 text-green-400",
      icon: (
        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  const actions: ActionCard[] = [
    {
      href:  "/upload",
      title: "Upload Notes",
      desc:  "Add PDFs, text files, or documents to your vault and let AI index them instantly.",
      label: "Upload a file",
      delay: "200ms",
      color: "text-blue-400",
      glow:  "group-hover:bg-blue-600/10",
      badge: "Supports PDF · TXT · DOCX",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
      ),
    },
    {
      href:  "/notes",
      title: "Saved Notes",
      desc:  "Browse, search, and manage all your previously uploaded study materials.",
      label: "View notes",
      delay: "300ms",
      color: "text-violet-400",
      glow:  "group-hover:bg-violet-600/10",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ),
    },
    {
      href:  "/chat",
      title: "Ask AI",
      desc:  "Ask questions about your notes, get summaries, solve problems, and study faster.",
      label: "Start chatting",
      delay: "400ms",
      color: "text-green-400",
      glow:  "group-hover:bg-green-600/10",
      badge: "Powered by Gemini",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
      ),
    },
  ];

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <main className="relative min-h-screen bg-gray-950 text-white px-6 py-10 overflow-hidden">

      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-blue-700/15 rounded-full blur-[100px] animate-blob" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-700/10 rounded-full blur-[90px] animate-blob animation-delay-3000" />
      </div>

      {/* ── Header ── */}
      <div className="max-w-5xl mx-auto">
        <div className="animate-fade-up flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-medium text-gray-500 uppercase tracking-widest">
                Dashboard
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Welcome back 👋
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              {filename
                ? <>Last upload: <span className="text-gray-300 font-medium">{filename}</span></>
                : "No notes uploaded yet — get started below."}
            </p>
          </div>

          <Link
            href="/upload"
            className="inline-flex items-center gap-2 shrink-0 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg shadow-blue-900/30"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v16m8-8H4" />
            </svg>
            New Upload
          </Link>
        </div>

        {/* ── Stats ── */}
        <div
          className="animate-fade-up grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
          style={{ animationDelay: "100ms" }}
        >
          {mounted && stats.map((s) => <StatItem key={s.label} {...s} />)}
        </div>

        {/* ── Action Cards ── */}
        <p
          className="animate-fade-up text-[10px] font-semibold uppercase tracking-widest text-gray-600 mb-4"
          style={{ animationDelay: "150ms" }}
        >
          Quick Actions
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {actions.map(({ href, title, desc, label, delay, color, glow, icon, badge }) => (
            <Link
              key={href}
              href={href}
              className="animate-fade-up group relative bg-gray-900/80 border border-gray-800/60 hover:border-gray-700 rounded-2xl p-6 flex flex-col gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30 overflow-hidden"
              style={{ animationDelay: delay }}
            >
              {/* Card glow */}
              <div className={`absolute inset-0 transition-all duration-300 rounded-2xl ${glow} -z-10`} />

              {/* Icon */}
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color} bg-current/10`}
                style={{ background: "rgba(255,255,255,0.04)" }}>
                <span className={color}>{icon}</span>
              </div>

              {/* Text */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <h2 className="text-base font-semibold text-white">{title}</h2>
                  {badge && (
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
              </div>

              {/* CTA row */}
              <div className={`flex items-center gap-1.5 text-sm font-medium ${color} mt-auto`}>
                {label}
                <svg
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Activity strip ── */}
        <div
          className="animate-fade-up mt-10 bg-gray-900/60 border border-gray-800/60 rounded-2xl p-5"
          style={{ animationDelay: "500ms" }}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-white">Recent Activity</p>
            <Link href="/notes" className="text-xs text-blue-400 hover:opacity-70 transition-opacity">
              View all →
            </Link>
          </div>

          {notesCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center mb-3">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-sm text-gray-500">No activity yet.</p>
              <p className="text-xs text-gray-600 mt-1">Upload your first notes to get started.</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-gray-800/60 border border-gray-700/40 rounded-xl px-4 py-3">
              <span className="text-lg">📄</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{filename}</p>
                <p className="text-xs text-gray-500">Most recent upload</p>
              </div>
              <Link
                href="/chat"
                className="shrink-0 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg"
              >
                Ask AI →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── Keyframes ── */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blob {
          0%, 100% { transform: scale(1) translate(0,0); }
          33%       { transform: scale(1.07) translate(16px,-16px); }
          66%       { transform: scale(0.95) translate(-12px,12px); }
        }
        .animate-fade-up       { animation: fadeUp 0.5s ease both; }
        .animate-blob          { animation: blob 12s ease-in-out infinite; }
        .animation-delay-3000  { animation-delay: 3s; }
      `}</style>
    </main>
  );
}