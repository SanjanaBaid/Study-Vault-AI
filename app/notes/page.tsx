"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Note {
  id?: string;
  filename: string;
  preview: string;
  uploadedAt: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const history = JSON.parse(
      localStorage.getItem("studyvault_history") || "[]"
    ) as Note[];

    setNotes(history);
  }, []);

  function getNoteKey(note: Note, index: number) {
    return note.id || `${note.filename}-${index}`;
  }

  function openNotes(note: Note, index: number) {
    const noteKey = getNoteKey(note, index);

    localStorage.setItem("studyvault_notes", note.preview);
    localStorage.setItem("studyvault_filename", note.filename);

    setLoadedKey(noteKey);

    setTimeout(() => {
      setLoadedKey(null);
    }, 2000);
  }

  function deleteNote(indexToDelete: number) {
    const note = notes[indexToDelete];
    const noteKey = getNoteKey(note, indexToDelete);

    setDeletingKey(noteKey);

    setTimeout(() => {
      const updatedNotes = notes.filter((_, index) => index !== indexToDelete);

      setNotes(updatedNotes);

      localStorage.setItem(
        "studyvault_history",
        JSON.stringify(updatedNotes)
      );

      setDeletingKey(null);
    }, 300);
  }

  function clearAllNotes() {
    if (!confirm("Are you sure you want to delete all notes?")) return;

    setNotes([]);

    localStorage.removeItem("studyvault_history");
    localStorage.removeItem("studyvault_notes");
    localStorage.removeItem("studyvault_filename");
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&family=Inter:wght@400;500;600;700&display=swap');

        * {
          box-sizing: border-box;
        }

        body {
          background: #080b12;
        }

        .page {
          min-height: 100vh;
          background:
            radial-gradient(circle at top left, rgba(99,120,255,0.08), transparent 35%),
            radial-gradient(circle at bottom right, rgba(167,139,250,0.08), transparent 35%),
            #080b12;
          color: white;
          padding: 50px 40px;
          font-family: 'Inter', sans-serif;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 50px;
          flex-wrap: wrap;
          gap: 20px;
        }

        .heading-small {
          font-family: 'DM Mono', monospace;
          color: #8da2ff;
          letter-spacing: 0.2em;
          font-size: 11px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2.8rem, 6vw, 5rem);
          line-height: 1;
          font-weight: 800;
          letter-spacing: -0.04em;
          background: linear-gradient(135deg, #ffffff, #b8c6ff, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .subtitle {
          margin-top: 18px;
          color: #7c86aa;
          font-size: 15px;
          letter-spacing: 0.02em;
        }

        .count {
          margin-top: 20px;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(99,120,255,0.1);
          border: 1px solid rgba(99,120,255,0.2);
          padding: 8px 18px;
          border-radius: 999px;
          color: #b5c1ff;
          font-size: 13px;
        }

        .dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #6378ff;
        }

        .clear-btn {
          background: rgba(255,77,109,0.1);
          border: 1px solid rgba(255,77,109,0.3);
          color: #ff6b86;
          padding: 12px 22px;
          border-radius: 12px;
          cursor: pointer;
          transition: 0.25s ease;
          font-family: 'DM Mono', monospace;
        }

        .clear-btn:hover {
          background: rgba(255,77,109,0.18);
          transform: translateY(-2px);
        }

        .notes-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
          gap: 32px;
        }

        .card {
          background: rgba(14,19,32,0.92);
          border: 1px solid rgba(99,120,255,0.15);
          border-radius: 24px;
          padding: 30px;
          transition: 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .card:hover {
          transform: translateY(-6px);
          border-color: rgba(99,120,255,0.4);
          box-shadow:
            0 20px 50px rgba(0,0,0,0.45),
            0 0 0 1px rgba(99,120,255,0.08);
        }

        .card.deleting {
          opacity: 0;
          transform: scale(0.95);
        }

        .file-icon {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          background: rgba(99,120,255,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          margin-bottom: 22px;
        }

        .card-title {
          font-size: 22px;
          font-weight: 700;
          line-height: 1.3;
          letter-spacing: -0.02em;
          color: white;
          margin-bottom: 10px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .card-date {
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: #7f89aa;
          margin-bottom: 22px;
          letter-spacing: 0.08em;
        }

        .card-preview {
          background: linear-gradient(
            180deg,
            rgba(20,25,41,0.95),
            rgba(15,19,32,0.95)
          );
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 16px;
          padding: 18px;
          font-family: 'Inter', sans-serif;
          font-size: 13px;
          color: #aeb8d3;
          line-height: 1.8;
          letter-spacing: 0.01em;
          max-height: 170px;
          overflow-y: auto;
          white-space: pre-wrap;
          margin-bottom: 24px;
        }

        .card-actions {
          display: flex;
          gap: 12px;
        }

        .load-btn {
          flex: 1;
          background: linear-gradient(
            135deg,
            rgba(99,120,255,0.22),
            rgba(167,139,250,0.16)
          );
          border: 1px solid rgba(99,120,255,0.35);
          color: #dbe3ff;
          padding: 13px 18px;
          border-radius: 14px;
          cursor: pointer;
          transition: 0.25s ease;
          font-family: 'DM Mono', monospace;
          font-size: 12px;
        }

        .load-btn:hover {
          transform: translateY(-2px);
          background: linear-gradient(
            135deg,
            rgba(99,120,255,0.35),
            rgba(167,139,250,0.25)
          );
        }

        .load-btn.loaded {
          background: rgba(52,211,153,0.14);
          border-color: rgba(52,211,153,0.4);
          color: #34d399;
        }

        .delete-btn {
          width: 50px;
          border-radius: 14px;
          background: rgba(255,77,109,0.08);
          border: 1px solid rgba(255,77,109,0.2);
          color: #ff6b86;
          cursor: pointer;
          transition: 0.25s ease;
        }

        .delete-btn:hover {
          transform: scale(1.05);
          background: rgba(255,77,109,0.18);
        }

        .empty {
          background: rgba(14,19,32,0.9);
          border: 1px dashed rgba(99,120,255,0.2);
          border-radius: 24px;
          padding: 80px 40px;
          text-align: center;
        }

        .empty h2 {
          font-size: 28px;
          margin-bottom: 14px;
        }

        .empty p {
          color: #7f89aa;
          margin-bottom: 28px;
        }

        .upload-link {
          display: inline-block;
          background: linear-gradient(135deg, #6378ff, #8b5cf6);
          color: white;
          text-decoration: none;
          padding: 14px 24px;
          border-radius: 14px;
          transition: 0.25s ease;
        }

        .upload-link:hover {
          transform: translateY(-2px);
        }

        @media(max-width: 768px) {
          .page {
            padding: 30px 18px;
          }

          .notes-grid {
            grid-template-columns: 1fr;
          }

          .card {
            padding: 24px;
          }
        }
      `}</style>

      <div className="page">
        <div className="container">
          <div className="topbar">
            <div>
              <div className="heading-small">STUDY VAULT</div>

              <div className="title">Saved Notes</div>

              <div className="subtitle">
                Your uploaded study materials, ready to load.
              </div>

              {mounted && notes.length > 0 && (
                <div className="count">
                  <div className="dot" />
                  {notes.length} saved document
                  {notes.length !== 1 ? "s" : ""}
                </div>
              )}
            </div>

            {notes.length > 0 && (
              <button onClick={clearAllNotes} className="clear-btn">
                Clear All
              </button>
            )}
          </div>

          {notes.length === 0 ? (
            <div className="empty">
              <h2>No Saved Notes</h2>

              <p>Upload your PDFs and study material to get started.</p>

              <Link href="/upload" className="upload-link">
                Upload Notes
              </Link>
            </div>
          ) : (
            <div className="notes-grid">
              {notes.map((note, index) => {
                const noteKey = getNoteKey(note, index);

                return (
                  <div
                    key={noteKey}
                    className={`card ${
                      deletingKey === noteKey ? "deleting" : ""
                    }`}
                  >
                    <div className="file-icon">📄</div>

                    <div className="card-title">{note.filename}</div>

                    <div className="card-date">{note.uploadedAt}</div>

                    <div className="card-preview">
                      {note.preview?.slice(0, 350)}
                      {note.preview?.length > 350 && " ..."}
                    </div>

                    <div className="card-actions">
                      <button
                        onClick={() => openNotes(note, index)}
                        className={`load-btn ${
                          loadedKey === noteKey ? "loaded" : ""
                        }`}
                      >
                        {loadedKey === noteKey
                          ? "✓ Loaded"
                          : "→ Load into Chat"}
                      </button>

                      <button
                        onClick={() => deleteNote(index)}
                        className="delete-btn"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}