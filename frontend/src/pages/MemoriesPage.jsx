import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { Camera, Plus, Trash2, Heart } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import "./MemoriesPage.css";

export default function MemoriesPage() {
  const { user } = useAuth();
  const [memories, setMemories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", imageUrl: "", date: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/memories").then(res => setMemories(res.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/memories", form);
      setMemories(prev => [res.data, ...prev]);
      setForm({ title: "", description: "", imageUrl: "", date: "" });
      setShowForm(false);
      toast.success("Memory saved 🌸");
    } catch { toast.error("Could not save"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this memory?")) return;
    try {
      await api.delete(`/memories/${id}`);
      setMemories(prev => prev.filter(m => m.id !== id));
      toast.success("Deleted");
    } catch { toast.error("Could not delete"); }
  };

  return (
    <div className="memories-page">
      <Navbar />
      <div className="memories-inner">
        <div className="page-header">
          <div>
            <div className="section-tag">📸 Memories</div>
            <h1 className="page-title">Our Story</h1>
            <p className="page-subtitle">Every moment we've lived together 🤍</p>
          </div>
          {user?.role === "admin" && (
            <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
              <Plus size={18} /> Add Memory
            </button>
          )}
        </div>

        {showForm && user?.role === "admin" && (
          <form className="memory-form glass" onSubmit={submit}>
            <h3>Add a Memory 💕</h3>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Memory title" required />
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="What happened that day?" />
            <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="Image URL (optional)" />
            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : "Save Memory"}</button>
            </div>
          </form>
        )}

        {memories.length === 0 ? (
          <div className="empty-state">
            <Camera size={48} strokeWidth={1} color="var(--rose-light)" />
            <p>No memories yet…<br />Your story is just beginning </p>
          </div>
        ) : (
          <div className="memories-grid">
            {memories.map(m => (
              <div key={m.id} className="memory-card">
                {m.imageUrl && (
                  <div className="memory-img-wrap">
                    <img src={m.imageUrl} alt={m.title} className="memory-img" onError={e => e.target.style.display = "none"} />
                  </div>
                )}
                <div className="memory-body">
                  <span className="memory-date">
                    {new Date(m.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                  </span>
                  <h3 className="memory-title">{m.title}</h3>
                  {m.description && <p className="memory-desc">{m.description}</p>}
                  <div className="memory-footer">
                    <span className="memory-heart"><Heart size={14} fill="currentColor" /> A beautiful moment</span>
                    {user?.role === "admin" && (
                      <button className="icon-btn red" onClick={() => handleDelete(m.id)}><Trash2 size={14} /></button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
