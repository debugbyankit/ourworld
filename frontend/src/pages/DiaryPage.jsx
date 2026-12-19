import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { Plus, Trash2, Edit2, Check, X, BookOpen } from "lucide-react";
import "./DiaryPage.css";

const MOODS = [
  { key: "happy", emoji: "😊", label: "Happy" },
  { key: "loved", emoji: "🥰", label: "Loved" },
  { key: "grateful", emoji: "🙏", label: "Grateful" },
  { key: "anxious", emoji: "😟", label: "Anxious" },
  { key: "sad", emoji: "🥺", label: "Sad" },
  { key: "peaceful", emoji: "☮️", label: "Peaceful" },
];

function DiaryEntryCard({ entry, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(entry.content);
  const [title, setTitle] = useState(entry.title || "");
  const mood = MOODS.find(m => m.key === entry.mood);
  const date = new Date(entry.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  const save = async () => {
    try {
      await api.put(`/diary/${entry.id}`, { title, content });
      onUpdate({ ...entry, title, content });
      setEditing(false);
      toast.success("Entry updated 💕");
    } catch {
      toast.error("Could not save");
    }
  };

  return (
    <div className="diary-card">
      <div className="diary-card-top">
        <div className="diary-meta">
          {mood && <span className="mood-badge">{mood.emoji} {mood.label}</span>}
          <span className="diary-date">{date}</span>
        </div>
        <div className="diary-actions">
          {editing ? (
            <>
              <button className="icon-btn green" onClick={save}><Check size={15} /></button>
              <button className="icon-btn" onClick={() => setEditing(false)}><X size={15} /></button>
            </>
          ) : (
            <>
              <button className="icon-btn" onClick={() => setEditing(true)}><Edit2 size={15} /></button>
              <button className="icon-btn red" onClick={() => onDelete(entry.id)}><Trash2 size={15} /></button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <div className="diary-edit">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title (optional)" />
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={6} placeholder="Your thoughts..." />
        </div>
      ) : (
        <>
          {entry.title && <h3 className="diary-title">{entry.title}</h3>}
          <p className="diary-body">{entry.content}</p>
        </>
      )}
    </div>
  );
}

export default function DiaryPage() {
  const [entries, setEntries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", mood: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/diary").then(res => setEntries(res.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) return toast.error("Write something first 💕");
    setLoading(true);
    try {
      const res = await api.post("/diary", form);
      setEntries(prev => [res.data, ...prev]);
      setForm({ title: "", content: "", mood: "" });
      setShowForm(false);
      toast.success("Entry saved 🌸");
    } catch {
      toast.error("Could not save");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this entry?")) return;
    try {
      await api.delete(`/diary/${id}`);
      setEntries(prev => prev.filter(e => e.id !== id));
      toast.success("Deleted");
    } catch { toast.error("Could not delete"); }
  };

  const handleUpdate = (updated) => {
    setEntries(prev => prev.map(e => e.id === updated.id ? updated : e));
  };

  return (
    <div className="diary-page">
      <Navbar />
      <div className="diary-inner">
        <div className="page-header">
          <div>
            <div className="section-tag">📔 My Diary</div>
            <h1 className="page-title">Your Safe Space</h1>
            <p className="page-subtitle">Write your heart out. This is just for you 🤍</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
            <Plus size={18} /> New Entry
          </button>
        </div>

        {showForm && (
          <form className="diary-form glass" onSubmit={submit}>
            <h3>What's on your mind today?</h3>

            <div className="mood-picker">
              {MOODS.map(m => (
                <button
                  key={m.key}
                  type="button"
                  className={`mood-btn ${form.mood === m.key ? "selected" : ""}`}
                  onClick={() => setForm(f => ({ ...f, mood: m.key }))}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>

            <input
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Title (optional)"
            />
            <textarea
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              rows={6}
              placeholder="Pour your heart out here... 💕"
              required
            />
            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Saving..." : "Save Entry 💕"}
              </button>
            </div>
          </form>
        )}

        {entries.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} strokeWidth={1} color="var(--rose-light)" />
            <p>Your diary is empty…<br />Start writing your first entry 🌸</p>
          </div>
        ) : (
          <div className="diary-list">
            {entries.map(e => (
              <DiaryEntryCard key={e.id} entry={e} onDelete={handleDelete} onUpdate={handleUpdate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
