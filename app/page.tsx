import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center px-6 py-20 overflow-hidden relative">

      {/* Ambient background blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-blue-700/20 rounded-full blur-[120px] animate-blob" />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] animate-blob animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-violet-700/10 rounded-full blur-[100px] animate-blob animation-delay-4000" />
      </div>

      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Badge */}
      <div className="animate-fade-up relative z-10 mb-8 inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium px-4 py-1.5 rounded-full">
        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
        AI-Powered Study Assistant
      </div>

      {/* Hero */}
      <div className="relative z-10 max-w-3xl text-center">
        <h1
          className="animate-fade-up text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight"
          style={{ animationDelay: "80ms" }}
        >
          Study{" "}
          <span className="relative inline-block">
            <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-violet-400 to-indigo-400">
              smarter
            </span>
            <span
              className="absolute bottom-1 left-0 w-full h-3 bg-blue-500/20 rounded-full blur-sm"
              aria-hidden="true"
            />
          </span>
          {", "}not harder.
        </h1>

        <p
          className="animate-fade-up text-gray-400 text-lg md:text-xl mt-6 leading-relaxed max-w-xl mx-auto"
          style={{ animationDelay: "160ms" }}
        >
          Upload your notes, PDFs, and assignments. Chat with your material
          using AI and turn hours of studying into minutes.
        </p>

        {/* CTA Buttons */}
        <div
          className="animate-fade-up flex flex-col sm:flex-row gap-4 justify-center mt-10"
          style={{ animationDelay: "240ms" }}
        >
          <Link
            href="/upload"
            className="group relative inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] px-8 py-4 rounded-2xl text-base font-semibold transition-all duration-200 shadow-lg shadow-blue-900/40"
          >
            <svg className="w-5 h-5 transition-transform duration-200 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload Notes
          </Link>

          <Link
            href="/chat"
            className="group inline-flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 active:scale-[0.98] border border-gray-700 hover:border-gray-600 px-8 py-4 rounded-2xl text-base font-semibold transition-all duration-200"
          >
            <svg className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3-3-3z" />
            </svg>
            Start Chatting
          </Link>
        </div>

        {/* Social proof */}
        <p
          className="animate-fade-up text-xs text-gray-600 mt-6"
          style={{ animationDelay: "320ms" }}
        >
          No credit card required · Works with PDF, TXT, DOCX
        </p>
      </div>

      {/* Feature Cards */}
      <div
        className="animate-fade-up relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 mt-24 max-w-4xl w-full"
        style={{ animationDelay: "400ms" }}
      >
        {[
          {
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            ),
            color: "blue",
            title: "Upload PDFs",
            desc: "Drop in notes, assignments, and textbooks. We extract and index everything instantly.",
          },
          {
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            ),
            color: "violet",
            title: "AI Chat",
            desc: "Ask anything about your uploaded material. Get clear explanations, summaries, and answers.",
          },
          {
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ),
            color: "indigo",
            title: "Notes History",
            desc: "All your uploaded study materials saved and searchable — access them anytime.",
          },
        ].map(({ icon, color, title, desc }, i) => (
          <div
            key={title}
            className="group relative bg-gray-900/80 backdrop-blur-sm border border-gray-800 hover:border-gray-700 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30"
            style={{ animationDelay: `${400 + i * 80}ms` }}
          >
            {/* Hover glow */}
            <div
              className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl -z-10
                ${color === "blue" ? "bg-blue-600/10" : color === "violet" ? "bg-violet-600/10" : "bg-indigo-600/10"}
              `}
            />

            <div
              className={`inline-flex items-center justify-center w-11 h-11 rounded-xl mb-4
                ${color === "blue" ? "bg-blue-500/10 text-blue-400" : color === "violet" ? "bg-violet-500/10 text-violet-400" : "bg-indigo-500/10 text-indigo-400"}
              `}
            >
              {icon}
            </div>

            <h2 className="text-base font-semibold mb-2 text-white">{title}</h2>
            <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* Keyframes */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blob {
          0%, 100% { transform: scale(1) translate(0, 0); }
          33%       { transform: scale(1.08) translate(20px, -20px); }
          66%       { transform: scale(0.95) translate(-15px, 15px); }
        }
        .animate-fade-up { animation: fadeUp 0.55s ease both; }
        .animate-blob    { animation: blob 10s ease-in-out infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </main>
  );
}