import { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { BookOpen, Plus, Trash2, Upload, X, BookMarked, ZoomIn, ZoomOut } from "lucide-react";
import "./BooksPage.css";

const GENRES = ["All", "Romance", "Poetry", "Fiction", "Self-Help", "Fantasy", "Other"];

const COVER_EMOJIS = {
  Romance: "💕", Poetry: "🌸", Fiction: "📖", "Self-Help": "✨", Fantasy: "🔮", Other: "📚"
};

function ReaderModal({ book, onClose }) {
  const [fontSize, setFontSize] = useState("md"); // sm | md | lg
  const [scrollPct, setScrollPct] = useState(0);
  const contentRef = useRef(null);

  const handleScroll = (e) => {
    const el = e.target;
    const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
    setScrollPct(Math.min(100, Math.round(pct)));
  };

  // Detect URL type
  const isPdf = book.fileUrl?.toLowerCase().includes(".pdf");
  const isExternal = book.fileUrl?.startsWith("http");

  return (
    <div className="reader-overlay">
      {/* Top Bar */}
      <div className="reader-topbar">
        <div className="reader-topbar-left">
          <button className="reader-close" onClick={onClose}><X size={18} /></button>
          <div>
            <div className="reader-book-title">{book.title}</div>
            <div className="reader-page-info">{book.author && `by ${book.author}`}</div>
          </div>
        </div>
        <div className="reader-topbar-right">
          {!isPdf && !isExternal && (
            <>
              <button className="reader-font-btn" onClick={() => setFontSize("sm")}><ZoomOut size={14} /></button>
              <button className="reader-font-btn" onClick={() => setFontSize("lg")}><ZoomIn size={14} /></button>
            </>
          )}
          <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.4)" }}>{scrollPct}% read</span>
        </div>
      </div>

      {/* Progress */}
      <div className="reader-progress-bar">
        <div className="reader-progress-fill" style={{ width: `${scrollPct}%` }} />
      </div>

      {/* Content */}
      <div className="reader-body">
        {isPdf || isExternal ? (
          <iframe
            className="reader-iframe"
            src={`https://docs.google.com/gview?url=${encodeURIComponent(book.fileUrl)}&embedded=true`}
            title={book.title}
            allowFullScreen
          />
        ) : (
          <div className="reader-pdf-wrap" onScroll={handleScroll} ref={contentRef}>
            <div className={`reader-text-content font-${fontSize}`}>
              <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 300, fontSize: "1.8rem", marginBottom: 8, color: "#6b3a3a" }}>{book.title}</h1>
              {book.author && <p style={{ color: "#b08080", marginBottom: 32, fontSize: "0.85rem" }}>by {book.author}</p>}
              <div style={{ whiteSpace: "pre-wrap" }}>{book.content || "No content available for this book."}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BooksPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [activeGenre, setActiveGenre] = useState("All");
  const [reading, setReading] = useState(null);
  const [form, setForm] = useState({ title: "", author: "", genre: "Romance", coverUrl: "", fileUrl: "", description: "", content: "" });
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get("/books").then(r => setBooks(r.data)).catch(() => { });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title) return toast.error("Title required");
    setLoading(true);
    try {
      const res = await api.post("/books", form);
      setBooks(prev => [res.data, ...prev]);
      setForm({ title: "", author: "", genre: "Romance", coverUrl: "", fileUrl: "", description: "", content: "" });
      setShowForm(false);
      toast.success("Book added! 📚");
    } catch { toast.error("Could not add book"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this book?")) return;
    try {
      await api.delete(`/books/${id}`);
      setBooks(prev => prev.filter(b => b.id !== id));
      toast.success("Removed");
    } catch { toast.error("Could not remove"); }
  };

  const filtered = activeGenre === "All" ? books : books.filter(b => b.genre === activeGenre);

  return (
    <div className="books-page">
      <Navbar />
      {reading && <ReaderModal book={reading} onClose={() => setReading(null)} />}

      <div className="books-inner">
        <div className="page-header">
          <div>
            <div className="section-tag">Library</div>
            <h1 className="page-title">Our Little Library</h1>
            <p className="page-subtitle"></p>
          </div>
          {user?.role === "admin" && (
            <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
              <Plus size={18} /> Add Book
            </button>
          )}
        </div>

        {/* Add Book Form */}
        {showForm && user?.role === "admin" && (
          <form className="book-form glass" onSubmit={submit}>
            <h3>Add a Book 📖</h3>
            <div className="form-row-2">
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Book title" required />
              <input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} placeholder="Author name" />
            </div>
            <div className="form-row-2">
              <select value={form.genre} onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}>
                {GENRES.filter(g => g !== "All").map(g => <option key={g}>{g}</option>)}
              </select>
              <input value={form.coverUrl} onChange={e => setForm(f => ({ ...f, coverUrl: e.target.value }))} placeholder="Cover image URL (optional)" />
            </div>
            <input value={form.fileUrl} onChange={e => setForm(f => ({ ...f, fileUrl: e.target.value }))} placeholder="PDF / Book URL (Google Drive, Archive.org, etc.)" />
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="A little note about this book (optional)" />
            <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={4} placeholder="Or paste book text directly here (for text-only books)" />
            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Adding..." : "Add Book 📚"}</button>
            </div>
          </form>
        )}

        {/* Genre Filter */}
        <div className="genre-tabs">
          {GENRES.map(g => (
            <button key={g} className={`genre-tab ${activeGenre === g ? "active" : ""}`} onClick={() => setActiveGenre(g)}>
              {g}
            </button>
          ))}
        </div>

        {/* Books Grid */}
        <div className="books-grid">
          {filtered.map(book => (
            <div key={book.id} className="book-card" onClick={() => setReading(book)}>
              <div className="book-cover">
                {book.coverUrl
                  ? <img src={book.coverUrl} alt={book.title} onError={e => e.target.style.display = "none"} />
                  : (
                    <div className="book-cover-placeholder">
                      <span className="book-cover-emoji">{COVER_EMOJIS[book.genre] || "📚"}</span>
                      <span>{book.genre}</span>
                    </div>
                  )
                }
                {book.readProgress > 0 && (
                  <div className="read-progress-badge">{book.readProgress}%</div>
                )}
              </div>
              <div className="book-body">
                <span className="book-genre-tag">{book.genre}</span>
                <h3 className="book-title">{book.title}</h3>
                {book.author && <p className="book-author">by {book.author}</p>}
                <div className="book-footer">
                  <button className="btn btn-primary read-btn" onClick={e => { e.stopPropagation(); setReading(book); }}>
                    <BookOpen size={13} /> Read
                  </button>
                  {user?.role === "admin" && (
                    <button className="icon-btn red" onClick={e => { e.stopPropagation(); handleDelete(book.id); }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="empty-state">
              <BookMarked size={48} strokeWidth={1} color="var(--rose-light)" />
              <p>No books here yet<br /></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
