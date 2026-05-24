"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Sidebar() {
  const [notesCount, setNotesCount] = useState(0);
  const [chatsCount, setChatsCount] = useState(0);

  function updateCounts() {
    const history = JSON.parse(
      localStorage.getItem("studyvault_history") || "[]"
    );

    const chats = JSON.parse(
      localStorage.getItem("studyvault_chats") || "[]"
    );

    setNotesCount(history.length);
    setChatsCount(chats.length);
  }

  useEffect(() => {
    updateCounts();

    window.addEventListener("storage", updateCounts);
    window.addEventListener("focus", updateCounts);

    const interval = setInterval(updateCounts, 1000);

    return () => {
      window.removeEventListener("storage", updateCounts);
      window.removeEventListener("focus", updateCounts);
      clearInterval(interval);
    };
  }, []);

  const navItems = [
    {
      href: "/chat",
      label: "AI Chat",
      badge: "New",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3-3-3z"
          />
        </svg>
      ),
    },
    {
      href: "/upload",
      label: "Upload Notes",
      badge: null,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
      ),
    },
    {
      href: "/notes",
      label: "Saved Notes",
      badge: null,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.75}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
      ),
    },
  ];

  return (
    <aside className="relative w-72 min-h-screen bg-gray-900/90 border-r border-gray-800 p-6 text-white overflow-hidden">
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-700/20 rounded-full blur-[80px]" />
      <div className="absolute -bottom-24 -right-10 w-56 h-56 bg-violet-700/15 rounded-full blur-[70px]" />

      <div className="relative z-10 mb-12 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg">
          📖
        </div>

        <div>
          <h1 className="text-xl font-bold">
            StudyVault <span className="text-purple-400">AI</span>
          </h1>

          <p className="text-green-400 text-xs mt-1">
            ● Active
          </p>
        </div>
      </div>

      <p className="relative z-10 text-gray-500 text-xs font-bold tracking-widest mb-5">
        NAVIGATION
      </p>

      <nav className="relative z-10 flex flex-col gap-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800/80 border border-transparent hover:border-gray-700/50 transition-all duration-200"
          >
            <span className="text-gray-500 group-hover:text-blue-400 transition-colors">
              {item.icon}
            </span>

            <span className="flex-1">{item.label}</span>

            {item.badge && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">
                {item.badge}
              </span>
            )}

            <svg
              className="w-3 h-3 text-gray-700 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </nav>

      <div className="relative z-10 border-t border-gray-800 mt-10 pt-8 grid grid-cols-2 gap-3">
        <div className="bg-gray-800/70 border border-gray-700/50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold">{notesCount}</p>
          <p className="text-gray-400 text-xs mt-1">Notes</p>
        </div>

        <div className="bg-gray-800/70 border border-gray-700/50 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold">{chatsCount}</p>
          <p className="text-gray-400 text-xs mt-1">Chats</p>
        </div>
      </div>

      <div className="relative z-10 mt-10 bg-gradient-to-br from-blue-600/10 to-violet-600/10 border border-blue-500/20 rounded-2xl p-4">
        <p className="text-blue-400 font-semibold text-sm">
          ⚡ AI-Powered
        </p>

        <p className="text-gray-400 text-sm mt-2 leading-relaxed">
          Your intelligent study assistant — upload, chat, and learn faster.
        </p>
      </div>
    </aside>
  );
}