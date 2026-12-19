import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { Plus, Gift, ExternalLink, Trash2, Heart } from "lucide-react";
import "./WishlistPage.css";

export default function WishlistPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", imageUrl: "", price: "", url: "" });

  useEffect(() => { api.get("/extras/wishlist").then(r => setItems(r.data)).catch(() => {}); }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/extras/wishlist", form);
      setItems(p => [r.data, ...p]);
      setForm({ title: "", description: "", imageUrl: "", price: "", url: "" });
      setShowForm(false);
      toast.success("Added to wishlist! 🎁");
    } catch { toast.error("Error"); }
  };

  const markGifted = async (id) => {
    const r = await api.patch(`/extras/wishlist/${id}/gift`);
    setItems(p => p.map(i => i.id === id ? r.data : i));
    toast.success("Marked as gifted 🎁💕");
  };

  const del = async (id) => {
    await api.delete(`/extras/wishlist/${id}`);
    setItems(p => p.filter(i => i.id !== id));
    toast.success("Removed");
  };

  return (
    <div className="wishlist-page">
      <Navbar />
      <div className="wishlist-inner">
        <div className="page-header">
          <div>
            <div className="section-tag">🎁 Wishlist</div>
            <h1 className="page-title">Things She Loves</h1>
            <p className="page-subtitle">Her wishlist — so you never forget 💝</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
            <Plus size={18} /> Add Item
          </button>
        </div>

        {showForm && (
          <form className="wish-form glass" onSubmit={add}>
            <h3>Add a wish 🎀</h3>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="What do you wish for?" required />
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Describe it a bit…" />
            <div className="form-row-2">
              <input value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="Price (₹ optional)" />
              <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="Link to buy" />
            </div>
            <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="Image URL (optional)" />
            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add to Wishlist 🎁</button>
            </div>
          </form>
        )}

        <div className="wishlist-grid">
          {items.map(item => (
            <div key={item.id} className={`wish-card ${item.gifted ? "gifted" : ""}`}>
              {item.imageUrl && (
                <div className="wish-img-wrap">
                  <img src={item.imageUrl} alt={item.title} onError={e => e.target.style.display = "none"} />
                  {item.gifted && <div className="gifted-overlay"><Gift size={28} /><span>Gifted!</span></div>}
                </div>
              )}
              {!item.imageUrl && item.gifted && (
                <div className="gift-badge-top"><Gift size={16} /> Gifted!</div>
              )}
              <div className="wish-body">
                <h3 className="wish-title">{item.title}</h3>
                {item.description && <p className="wish-desc">{item.description}</p>}
                <div className="wish-footer">
                  {item.price && <span className="wish-price">{item.price}</span>}
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener" className="wish-link">
                      <ExternalLink size={13} /> View
                    </a>
                  )}
                </div>
                <div className="wish-actions">
                  {!item.gifted && user?.role === "admin" && (
                    <button className="btn btn-primary wish-gift-btn" onClick={() => markGifted(item.id)}>
                      <Gift size={14} /> Mark as Gifted
                    </button>
                  )}
                  <button className="icon-btn red" onClick={() => del(item.id)}><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="empty-state">
              <Heart size={48} strokeWidth={1} color="var(--rose-light)" />
              <p>Start adding things you love 🎀<br />So your love knows what to gift you!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
