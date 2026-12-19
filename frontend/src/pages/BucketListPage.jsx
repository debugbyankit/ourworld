import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { Plus, Check, Trash2, Heart, Star } from "lucide-react";
import "./BucketListPage.css";

const EMOJI_SUGGESTIONS = ["✈️","🍕","🎬","🏕️","🎢","🌊","🎵","📸","🌅","💃","🎭","🏔️","🌸","🍜","🎠","🤿","🎪","🌃","🛶","🎡"];

export default function BucketListPage() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", emoji: "✨" });

  useEffect(() => { api.get("/extras/bucket").then(r => setItems(r.data)).catch(() => {}); }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/extras/bucket", form);
      setItems(p => [...p, r.data]);
      setForm({ title: "", description: "", emoji: "✨" });
      setShowForm(false);
      toast.success("Added to bucket list! 🎉");
    } catch { toast.error("Error"); }
  };

  const toggle = async (id) => {
    try {
      const r = await api.patch(`/extras/bucket/${id}/toggle`);
      setItems(p => p.map(i => i.id === id ? r.data : i));
      if (r.data.completed) toast.success("Yay! Another memory made 🎊");
    } catch { toast.error("Error"); }
  };

  const del = async (id) => {
    await api.delete(`/extras/bucket/${id}`);
    setItems(p => p.filter(i => i.id !== id));
    toast.success("Removed");
  };

  const done = items.filter(i => i.completed).length;

  return (
    <div className="bucket-page">
      <Navbar />
      <div className="bucket-inner">
        <div className="page-header">
          <div>
            <div className="section-tag">🪣 Bucket List</div>
            <h1 className="page-title">Things We'll Do Together</h1>
            <p className="page-subtitle">{done}/{items.length} adventures completed 🌟</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
            <Plus size={18} /> Add Dream
          </button>
        </div>

        {items.length > 0 && (
          <div className="progress-bar-wrap">
            <div className="progress-track">
              <div className="progress-fill-bar" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
            </div>
            <span>{Math.round(items.length ? (done / items.length) * 100 : 0)}% of our adventures done</span>
          </div>
        )}

        {showForm && (
          <form className="bucket-form glass" onSubmit={add}>
            <h3>Add a new dream 💫</h3>
            <div className="emoji-grid">
              {EMOJI_SUGGESTIONS.map(e => (
                <button key={e} type="button"
                  className={`emoji-opt ${form.emoji === e ? "selected" : ""}`}
                  onClick={() => setForm(f => ({ ...f, emoji: e }))}>{e}</button>
              ))}
            </div>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="What do you want to do together?" required />
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Tell me more… (optional)" />
            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Dream 💫</button>
            </div>
          </form>
        )}

        <div className="bucket-list">
          {items.filter(i => !i.completed).map(item => (
            <div key={item.id} className="bucket-item pending" onClick={() => toggle(item.id)}>
              <div className="bucket-emoji">{item.emoji || "✨"}</div>
              <div className="bucket-content">
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
                <span className="added-by">Added by {item.addedBy}</span>
              </div>
              <div className="bucket-actions" onClick={e => e.stopPropagation()}>
                <button className="icon-btn green" onClick={() => toggle(item.id)} title="Mark done"><Check size={15} /></button>
                <button className="icon-btn red" onClick={() => del(item.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}

          {items.filter(i => i.completed).length > 0 && (
            <>
              <div className="completed-divider">
                <Heart size={14} fill="currentColor" /> Completed Dreams
              </div>
              {items.filter(i => i.completed).map(item => (
                <div key={item.id} className="bucket-item completed">
                  <div className="bucket-emoji done-emoji">{item.emoji || "✨"}</div>
                  <div className="bucket-content done-content">
                    <h3>{item.title}</h3>
                    {item.description && <p>{item.description}</p>}
                    <span className="added-by">
                      Completed {item.completedAt ? new Date(item.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}
                    </span>
                  </div>
                  <Check size={20} className="done-check" />
                </div>
              ))}
            </>
          )}

          {items.length === 0 && (
            <div className="empty-state">
              <Star size={48} strokeWidth={1} color="var(--rose-light)" />
              <p>Start building your dream list together 🌟</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
