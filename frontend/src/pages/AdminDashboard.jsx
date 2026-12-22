import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import toast from "react-hot-toast";
import {
  MessageSquare,
  Book,
  BookOpen,
  Music2,
  Camera,
  MessageCircle,
  Plus,
  Trash2,
  Edit2,
  X,
  Palette,
  Settings,
  BarChart2,
  ArrowLeft,
  Save,
  Heart,
  Moon,
  Gift,
  Laugh,
  Lock,
} from "lucide-react";
import "./AdminDashboard.css";
import BooksPage from "./BooksPage";
// import PeriodTrackerPage from "./PeriodTrackerPage";
import { useTheme } from "../contexts/ThemeContext";
import AdminStudyPanel from "../components/AdminStudyPanel";
import StreakWidget from "./StreakWidget.jsx";
import HisLettersPage from "./HisLettersPage.jsx";
import AdminContent from "./AdminContent";

const TABS = [
  { key: "overview", label: "Overview", icon: <BarChart2 size={16} /> },
  { key: "hisdiary", label: "His Diary", icon: <BookOpen size={16} /> },
  { key: "messages", label: "Messages", icon: <MessageSquare size={16} /> },
  { key: "birthday", label: "Birthday", icon: <Gift size={16} /> },
  { key: "songs", label: "Songs", icon: <Music2 size={16} /> },
  { key: "locked", label: "Private", icon: <Lock size={16} /> },
  { key: "memories", label: "Memories", icon: <Camera size={16} /> },
  { key: "chandraat", label: "Chand Raat", icon: <Moon size={16} /> },
  { key: "decision", label: "Decision", icon: <Heart size={16} /> },
  { key: "study", label: "Study Corner", icon: <BookOpen size={16} /> },
  // { key: "restore", label: "Website Status", icon: <Settings size={16} /> },
  { key: "capsules", label: "Time Capsules", icon: <Gift size={16} /> },
  // { key: "memes", label: "Memes & Reels", icon: <Laugh size={16} /> },

  { key: "books", label: "Books", icon: <BookOpen size={16} /> },
  // { key: "period", label: "Period", icon: <Droplets size={16} /> },

  { key: "lovefilm", label: "Love Animation", icon: <Heart size={16} /> },

  { key: "themes", label: "Themes", icon: <Palette size={16} /> },
  { key: "content", label: "Edit site", icon: <Palette size={16} /> },
  { key: "settings", label: "Settings", icon: <Settings size={16} /> },
];

/* ---------- Shared building block: on/off status card ----------
   Used by Decision, Birthday, Love Animation, Chand Raat,
   Website Status and the Site Visibility toggle. Styling lives in
   AdminDashboard.css (.status-card, .status-btn). */

function ToggleCard({
  enabled,
  loading,
  onToggle,
  title,
  text,
  btnLabel,
  danger = false,
}) {
  return (
    <div className={`status-card ${enabled ? "on" : ""}`}>
      <div className="status-card-info">
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      <button
        className={`status-btn ${danger ? "danger" : ""}`}
        onClick={onToggle}
        disabled={loading}
      >
        {loading ? "…" : btnLabel}
      </button>
    </div>
  );
}

function AdminDiaryPanel() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({
    date: "",
    content: "",
    mood: "",
  });
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const MOOD_OPTIONS = [
    { key: "happy", label: "😊 Happy" },
    { key: "loved", label: "🥰 In love" },
    { key: "sad", label: "😔 Sad" },
    { key: "missing", label: "🥺 Missing her" },
    { key: "hopeful", label: "✨ Hopeful" },
    { key: "peaceful", label: "🌸 Peaceful" },
    { key: "broken", label: "💔 Broken" },
    { key: "okay", label: "😐 Okay" },
  ];

  useEffect(() => {
    api
      .get("/admin-diary")
      .then((r) => setEntries(r.data))
      .catch((error) => {
        console.log(error);
      });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post("/admin-diary", form);
      setEntries((prev) => {
        const exists = prev.find((e) => e.id === res.data.id);
        if (exists)
          return prev.map((e) => (e.id === res.data.id ? res.data : e));
        return [...prev, res.data].sort(
          (a, b) => new Date(a.date) - new Date(b.date),
        );
      });
      setForm({ date: "", content: "", mood: "" });
      setShowForm(false);
      setEditId(null);
      toast.success("Entry saved 🌸");
    } catch {
      toast.error("Error");
    } finally {
      setSaving(false);
    }
  };

  const edit = (entry) => {
    setForm({
      date: new Date(entry.date).toISOString().slice(0, 10),
      content: entry.content,
      mood: entry.mood || "",
    });
    setEditId(entry.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const del = async (id) => {
    if (!confirm("Delete this entry?")) return;
    await api.delete(`/admin-diary/${id}`);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    toast.success("Deleted");
  };

  return (  
    <div className="panel">
      <div className="panel-header">
        <h2>Diary</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setForm({ date: "", content: "", mood: "" });
            setEditId(null);
            setShowForm((s) => !s);
          }}
        >
          <Plus size={15} />
          {showForm ? "Cancel" : "Write Entry"}
        </button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <div>
            <label>Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              min="2026-01-29"
              required
            />
          </div>

          <div>
            <label>How were you feeling?</label>
            <select
              value={form.mood}
              onChange={(e) => setForm((f) => ({ ...f, mood: e.target.value }))}
            >
              <option value="">Select mood (optional)</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Your entry</label>
            <textarea
              value={form.content}
              onChange={(e) =>
                setForm((f) => ({ ...f, content: e.target.value }))
              }
              rows={8}
              placeholder={`Write what you were thinking and feeling on this day...\n\nBe real. Be honest. She will read this.`}
              required
              style={{ lineHeight: 1.8 }}
            />
          </div>

          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setShowForm(false);
                setEditId(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? "Saving…" : editId ? "Update Entry" : "Save Entry"}
            </button>
          </div>
        </form>
      )}

      {/* Entry count */}
      <div className="info-strip">
        <Heart size={14} fill="currentColor" />
        <span>{entries.length} entries written</span>
      </div>

      {/* List of entries */}
      <div className="admin-list">
        {entries.length === 0 && (
          <p className="empty-msg">
            No entries yet. Start writing from January 29 🌸
          </p>
        )}
        {entries.map((entry) => (
          <div key={entry.id} className="admin-item">
            <div className="admin-item-info">
              <span className="admin-item-meta">
                {new Date(entry.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                })}
                {entry.mood && ` · ${entry.mood}`}
              </span>
              <p className="admin-item-preview">
                {entry.content.slice(0, 90)}
                {entry.content.length > 90 ? "…" : ""}
              </p>
            </div>
            <div className="admin-item-actions">
              <button
                className="icon-btn"
                onClick={() => edit(entry)}
                aria-label="Edit entry"
              >
                <Edit2 size={13} />
              </button>
              <button
                className="icon-btn red"
                onClick={() => del(entry.id)}
                aria-label="Delete entry"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CapsulesPanel() {
  const [capsules, setCapsules] = useState([]);
  const [form, setForm] = useState({
    title: "",
    content: "",
    voiceUrl: "",
    imageUrl: "",
    unlockAt: "",
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get("/capsules/admin/all")
      .then((r) => setCapsules(r.data))
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/capsules", form);
      setCapsules((prev) =>
        [...prev, r.data].sort(
          (a, b) => new Date(a.unlockAt) - new Date(b.unlockAt),
        ),
      );
      setForm({
        title: "",
        content: "",
        voiceUrl: "",
        imageUrl: "",
        unlockAt: "",
      });
      setShowForm(false);
      toast.success("Capsule created 🎁");
    } catch {
      toast.error("Error");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete capsule?")) return;
    await api.delete(`/capsules/${id}`);
    setCapsules((prev) => prev.filter((c) => c.id !== id));
    toast.success("Deleted");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Time Capsules</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          <Plus size={16} /> New Capsule
        </button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Capsule title (e.g. 'Midnight ⏰')"
            required
          />
          <textarea
            value={form.content}
            onChange={(e) =>
              setForm((f) => ({ ...f, content: e.target.value }))
            }
            rows={4}
            placeholder="Message text (optional)"
          />
          <input
            value={form.voiceUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, voiceUrl: e.target.value }))
            }
            placeholder="Voice note URL (optional)"
          />
          <input
            value={form.imageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, imageUrl: e.target.value }))
            }
            placeholder="Image URL (optional)"
          />
          <div>
            <label>Unlock date & time</label>
            <input
              type="datetime-local"
              value={form.unlockAt}
              onChange={(e) =>
                setForm((f) => ({ ...f, unlockAt: e.target.value }))
              }
              required
            />
          </div>
          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {capsules.map((c) => (
          <div key={c.id} className="admin-item">
            <div className="admin-item-info">
              <span className="admin-item-meta">
                {new Date(c.unlockAt).toLocaleString("en-IN", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <strong>{c.title}</strong>
            </div>
            <button
              className="icon-btn red"
              onClick={() => del(c.id)}
              aria-label="Delete capsule"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {capsules.length === 0 && (
          <p className="empty-msg">No capsules yet 🎁</p>
        )}
      </div>
    </div>
  );
}

/* ---------- Sub-panels ---------- */

function Overview({ stats }) {
  const cards = [
    { label: "Messages", val: stats.messages, icon: <MessageSquare size={20} /> },
    { label: "Diary Entries", val: stats.diary, icon: <Book size={20} /> },
    { label: "Songs", val: stats.songs, icon: <Music2 size={20} /> },
    { label: "Memories", val: stats.memories, icon: <Camera size={20} /> },
    {
      label: "Chat Messages",
      val: stats.chats,
      icon: <MessageCircle size={20} />,
    },
    { label: "Study Topics", val: stats.topics, icon: <BookOpen size={20} /> },
  ];
  return (
    <div>
      <div className="overview-grid">
        {cards.map((c) => (
          <div key={c.label} className="stat-card">
            <div className="stat-icon">{c.icon}</div>
            <div>
              <div className="stat-val">{c.val ?? "–"}</div>
              <div className="stat-label">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="overview-streak">
        <p className="overview-label">Her Love Streak</p>
        <StreakWidget adminView={true} />
      </div>
    </div>
  );
}

function MessagesPanel() {
  const [msgs, setMsgs] = useState([]);
  const [form, setForm] = useState({
    title: "",
    content: "",
    date: "",
    imageUrl: "",
  });

  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get("/messages")
      .then((r) => setMsgs(r.data))
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        const r = await api.put(`/messages/${editId}`, form);
        setMsgs((prev) => prev.map((m) => (m.id === editId ? r.data : m)));
        toast.success("Updated 💕");
      } else {
        const r = await api.post("/messages", form);
        setMsgs((prev) => [r.data, ...prev]);
        toast.success("Posted 💌");
      }
      setForm({ title: "", content: "", date: "", imageUrl: "" });
      setEditId(null);
      setShowForm(false);
    } catch {
      toast.error("Error saving");
    }
  };

  const startEdit = (m) => {
    setEditId(m.id);
    setForm({
      title: m.title,
      content: m.content,
      date: m.date?.slice(0, 10) || "",
      imageUrl: m.imageUrl || "",
    });
    setShowForm(true);
  };

  const del = async (id) => {
    if (!confirm("Delete this message?")) return;
    await api.delete(`/messages/${id}`);
    setMsgs((prev) => prev.filter((m) => m.id !== id));
    toast.success("Deleted");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Daily Messages</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditId(null);
            setForm({ title: "", content: "", date: "", imageUrl: "" });
            setShowForm((s) => !s);
          }}
        >
          <Plus size={16} /> New Message
        </button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Message title"
            required
          />
          <textarea
            value={form.content}
            onChange={(e) =>
              setForm((f) => ({ ...f, content: e.target.value }))
            }
            rows={6}
            placeholder="Write your message here…"
            required
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <input
            value={form.imageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, imageUrl: e.target.value }))
            }
            placeholder="Image URL (optional) — paste GitHub/Cloudinary link"
          />
          {form.imageUrl && (
            <img
              src={form.imageUrl}
              alt="preview"
              style={{
                maxWidth: "100%",
                borderRadius: 12,
                maxHeight: 200,
                objectFit: "cover",
              }}
              onError={(e) => (e.target.style.display = "none")}
            />
          )}
          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Save size={15} /> {editId ? "Update" : "Post Message"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {msgs.map((m) => (
          <div key={m.id} className="admin-item">
            <div className="admin-item-info">
              <span className="admin-item-meta">
                {new Date(m.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <strong>{m.title}</strong>
              <p className="admin-item-preview">{m.content.slice(0, 80)}…</p>
            </div>
            <div className="admin-item-actions">
              <button
                className="icon-btn"
                onClick={() => startEdit(m)}
                aria-label="Edit message"
              >
                <Edit2 size={14} />
              </button>
              <button
                className="icon-btn red"
                onClick={() => del(m.id)}
                aria-label="Delete message"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {msgs.length === 0 && (
          <p className="empty-msg">No messages yet. Post your first one! 💌</p>
        )}
      </div>
    </div>
  );
}

function DecisionPanel() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/settings").then((r) => setEnabled(r.data.showDecision || false));
  }, []);

  const toggle = async () => {
    setLoading(true);
    try {
      await api.patch("/settings/decision");
      setEnabled((e) => !e);
      toast.success(enabled ? "Decision page hidden" : "Decision page is live");
    } catch {
      toast.error("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Decision Page</h2>
      </div>
      <ToggleCard
        enabled={enabled}
        loading={loading}
        onToggle={toggle}
        danger={enabled}
        title={enabled ? "Live — she will see it now" : "Off"}
        text="Shows your letter and asks her yes or no. Her choice determines what happens next."
        btnLabel={enabled ? "Turn Off" : "Show Her"}
      />
    </div>
  );
}

function BirthdayPanel() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/settings").then((r) => setEnabled(r.data.showBirthday || false));
  }, []);

  const toggle = async () => {
    setLoading(true);
    try {
      await api.patch("/settings/birthday");
      setEnabled((e) => !e);
      toast.success(enabled ? "Birthday mode off" : "Birthday mode ON 🎂");
    } catch {
      toast.error("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Birthday Celebration 🎂</h2>
      </div>

      <ToggleCard
        enabled={enabled}
        loading={loading}
        onToggle={toggle}
        danger={enabled}
        title={enabled ? "🎂 Birthday Mode is Live!" : "⚫ Off"}
        text={
          enabled
            ? "She'll see the full birthday experience when she opens the site."
            : "Toggle on before she opens the site on January 30th."
        }
        btnLabel={enabled ? "Turn Off" : "🎂 Activate"}
      />

      <div className="info-strip info-strip-block">
        <p className="info-strip-title">
          Before January 30th — replace placeholders in BirthdayPage.jsx:
        </p>
        <ul>
          <li>PHOTOS array — your Cloudinary photo URLs + captions</li>
          <li>VIDEOS array — your recorded video URLs</li>
          <li>LETTER_LINES — edit the letter to feel more personal</li>
          <li>LOVE_THINGS — edit with your specific memories</li>
        </ul>
      </div>
    </div>
  );
}

function LoveAnimPanel() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get("/settings")
      .then((r) => setEnabled(r.data.showLoveAnimation || false));
  }, []);

  const toggle = async () => {
    setLoading(true);
    try {
      await api.patch("/settings/love-animation");
      setEnabled((e) => !e);
      toast.success(enabled ? "Animation hidden" : "Animation is now live 💕");
    } catch {
      toast.error("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Love Animation</h2>
      </div>
      <ToggleCard
        enabled={enabled}
        loading={loading}
        onToggle={toggle}
        danger={enabled}
        title={enabled ? "Animation is Live" : "⚫ Animation is Off"}
        // text={
        //   enabled
        //     ? "She will see the full animated story the next time she opens the website."
        //     : "Toggle on to show her the animated love story when she next opens the site."
        // }
        btnLabel={enabled ? "Turn Off" : "Show Her"}
      />
    </div>
  );
}

function SongsPanel() {
  const [songs, setSongs] = useState([]);
  const [form, setForm] = useState({
    title: "",
    artist: "",
    url: "",
    coverUrl: "",
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get("/songs")
      .then((r) => setSongs(r.data))
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/songs", form);
      setSongs((prev) => [r.data, ...prev]);
      setForm({ title: "", artist: "", url: "", coverUrl: "" });
      setShowForm(false);
      toast.success("Song added 🎵");
    } catch {
      toast.error("Error");
    }
  };

  const del = async (id) => {
    if (!confirm("Remove song?")) return;
    await api.delete(`/songs/${id}`);
    setSongs((prev) => prev.filter((s) => s.id !== id));
    toast.success("Removed");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Song Library</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          <Plus size={16} /> Add Song
        </button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <div className="form-row-2">
            <input
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Song title"
              required
            />
            <input
              value={form.artist}
              onChange={(e) =>
                setForm((f) => ({ ...f, artist: e.target.value }))
              }
              placeholder="Artist"
            />
          </div>
          <input
            value={form.url}
            onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            placeholder="Audio URL (.mp3)"
            required
          />
          <input
            value={form.coverUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, coverUrl: e.target.value }))
            }
            placeholder="Cover image URL (optional)"
          />
          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add Song
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {songs.map((s) => (
          <div key={s.id} className="admin-item">
            <div className="admin-item-info">
              <strong>{s.title}</strong>
              <p className="admin-item-preview">
                {s.artist || "Unknown artist"}
              </p>
            </div>
            <button
              className="icon-btn red"
              onClick={() => del(s.id)}
              aria-label="Remove song"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {songs.length === 0 && (
          <p className="empty-msg">No songs yet. Add your favorites! 🎵</p>
        )}
      </div>
    </div>
  );
}

function LockedStatsPanel() {
  const LOCK_PASSWORD = "a2189d4c";
  const [input, setInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [count, setCount] = useState(null);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const unlock = () => {
    if (input === LOCK_PASSWORD) {
      setUnlocked(true);
      setError(false);
      api
        .get("/settings/admin-stats")
        .then((r) => setCount(r.data.adminLoginCount))
        .catch(() => setCount("Error"));
    } else {
      setError(true);
      setShake(true);
      setInput("");
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Locked Stats</h2>
      </div>

      {!unlocked ? (
        <div className="lock-box">
          <div className="lock-emoji">🔒</div>
          <p className="lock-hint">This section is password protected.</p>
          <input
            type="password"
            className={`lock-input ${error ? "error" : ""} ${shake ? "shake" : ""}`}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(false);
            }}
            placeholder="Enter password"
            onKeyDown={(e) => e.key === "Enter" && unlock()}
          />
          {error && <p className="lock-error">Wrong password</p>}
          <button
            className="btn btn-primary"
            onClick={unlock}
            style={{ minWidth: 120, justifyContent: "center" }}
          >
            Unlock
          </button>
        </div>
      ) : (
        <div className="lock-box lock-box-open">
          <div className="lock-emoji">🔓</div>
          <p className="lock-label">Admin Login Count</p>
          <div className="lock-count">{count === null ? "…" : count}</div>
          <p className="lock-sub">times you've logged into admin</p>
          <button
            className="btn btn-ghost"
            onClick={() => {
              setUnlocked(false);
              setInput("");
              setCount(null);
            }}
            style={{ fontSize: "0.78rem", marginTop: 8 }}
          >
            🔒 Lock again
          </button>
        </div>
      )}
    </div>
  );
}

function RestorePanel() {
  const [ended, setEnded] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/settings").then((r) => setEnded(r.data.websiteEnded || false));
  }, []);

  const turnOn = async () => {
    setLoading(true);
    try {
      await api.patch("/settings/end", { ended: true });
      setEnded(true);
      toast.success("Restore page is now live");
    } catch {
      toast.error("Error");
    } finally {
      setLoading(false);
    }
  };

  const turnOff = async () => {
    setLoading(true);
    try {
      await api.patch("/settings/end", { ended: false });
      setEnded(false);
      toast.success("Website restored");
    } catch {
      toast.error("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Website Status</h2>
      </div>
      <ToggleCard
        enabled={ended}
        loading={loading}
        onToggle={ended ? turnOff : turnOn}
        danger={!ended}
        title={ended ? "Restore page is showing" : "Website is live"}
        text={
          ended
            ? "She sees the restore page when she opens the site. She can say yes or no."
            : "Everything is running normally for her."
        }
        btnLabel={ended ? "Restore website" : "Show restore page"}
      />
    </div>
  );
}

function MemesPanel() {
  const [memes, setMemes] = useState([]);
  const [form, setForm] = useState({ type: "image", url: "", caption: "" });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get("/memes/curated")
      .then((r) => setMemes(r.data))
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/memes/curated", form);
      setMemes((prev) => [...prev, r.data]);
      setForm({ type: "image", url: "", caption: "" });
      setShowForm(false);
      toast.success("Added 😄");
    } catch {
      toast.error("Error");
    }
  };

  const del = async (id) => {
    if (!confirm("Remove this?")) return;
    await api.delete(`/memes/curated/${id}`);
    setMemes((prev) => prev.filter((m) => m.id !== id));
    toast.success("Removed");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Memes & Reels — From Him</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <div>
            <label>Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="image">Image / GIF</option>
              <option value="video">Video / Reel</option>
            </select>
          </div>
          <input
            value={form.url}
            onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            placeholder="Cloudinary URL"
            required
          />
          <input
            value={form.caption}
            onChange={(e) =>
              setForm((f) => ({ ...f, caption: e.target.value }))
            }
            placeholder="Caption (optional)"
          />
          {form.url && form.type === "image" && (
            <img
              src={form.url}
              alt="preview"
              style={{
                maxWidth: "100%",
                borderRadius: 10,
                maxHeight: 200,
                objectFit: "contain",
              }}
              onError={(e) => (e.target.style.display = "none")}
            />
          )}
          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {memes.map((m) => (
          <div key={m.id} className="admin-item">
            <div className="admin-item-info">
              <span className="admin-item-meta">{m.type}</span>
              <strong>{m.caption || m.url.slice(0, 40) + "…"}</strong>
            </div>
            <button
              className="icon-btn red"
              onClick={() => del(m.id)}
              aria-label="Remove item"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {memes.length === 0 && (
          <p className="empty-msg">No curated content yet 😄</p>
        )}
      </div>
    </div>
  );
}

function MemoriesPanel() {
  const [mems, setMems] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    date: "",
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get("/memories")
      .then((r) => setMems(r.data))
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/memories", form);
      setMems((prev) => [r.data, ...prev]);
      setForm({ title: "", description: "", imageUrl: "", date: "" });
      setShowForm(false);
      toast.success("Memory added 🌸");
    } catch {
      toast.error("Error");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete memory?")) return;
    await api.delete(`/memories/${id}`);
    setMems((prev) => prev.filter((m) => m.id !== id));
    toast.success("Deleted");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Memories</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          <Plus size={16} /> Add Memory
        </button>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Memory title"
            required
          />
          <textarea
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            rows={3}
            placeholder="Describe this moment…"
          />
          <input
            value={form.imageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, imageUrl: e.target.value }))
            }
            placeholder="Image URL (optional)"
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Memory
            </button>
          </div>
        </form>
      )}

      <div className="admin-list">
        {mems.map((m) => (
          <div key={m.id} className="admin-item">
            <div className="admin-item-info">
              <span className="admin-item-meta">
                {new Date(m.date).toLocaleDateString("en-IN")}
              </span>
              <strong>{m.title}</strong>
              {m.description && (
                <p className="admin-item-preview">
                  {m.description.slice(0, 60)}…
                </p>
              )}
            </div>
            <button
              className="icon-btn red"
              onClick={() => del(m.id)}
              aria-label="Delete memory"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {mems.length === 0 && (
          <p className="empty-msg">No memories yet. Add your first one! 📸</p>
        )}
      </div>
    </div>
  );
}

/* These presets are real colour themes for the public site, so the
   admin preview intentionally keeps their colours. */
const PRESET_THEMES = [
  {
    name: "Rose Romance",
    primaryColor: "#e8647a",
    bgGradient: "135deg, #fdeef1, #fdf0f3",
    accentColor: "#c9a96e",
  },
  {
    name: "Eid Crescent",
    primaryColor: "#2e7d32",
    bgGradient: "135deg, #e8f5e9, #f1f8e9",
    accentColor: "#f9a825",
  },
  {
    name: "Diwali Gold",
    primaryColor: "#e65100",
    bgGradient: "135deg, #fff8e1, #fff3e0",
    accentColor: "#f9a825",
  },
  {
    name: "Winter Blue",
    primaryColor: "#1565c0",
    bgGradient: "135deg, #e3f2fd, #f3e5f5",
    accentColor: "#8e24aa",
  },
  {
    name: "Spring Bloom",
    primaryColor: "#c2185b",
    bgGradient: "135deg, #fce4ec, #f3e5f5",
    accentColor: "#43a047",
  },
  {
    name: "Midnight Purple",
    primaryColor: "#7b1fa2",
    bgGradient: "135deg, #f3e5f5, #ede7f6",
    accentColor: "#e8647a",
  },
];

function ChandRaatPanel() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/settings").then((r) => setEnabled(r.data.showChandRaat || false));
  }, []);

  const toggle = async () => {
    setLoading(true);
    try {
      await api.patch("/settings/chand-raat", { enabled: !enabled });
      setEnabled((e) => !e);
      toast.success(enabled ? "Turned off" : "Chand Raat page is live 🌙");
    } catch {
      toast.error("Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Chand Raat</h2>
      </div>
      <ToggleCard
        enabled={enabled}
        loading={loading}
        onToggle={toggle}
        danger={enabled}
        title={enabled ? "Chand Raat is Live" : "⚫ Off"}
        text={
          enabled
            ? "She'll see the moon page when she opens the site tonight."
            : ""
        }
        btnLabel={enabled ? "Turn Off" : "Show Her"}
      />
    </div>
  );
}

function ThemesPanel() {
  const [themes, setThemes] = useState([]);
  const [form, setForm] = useState({
    name: "",
    primaryColor: "#e8647a",
    bgGradient: "135deg, #fdeef1, #fdf0f3",
    accentColor: "#c9a96e",
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api
      .get("/admin/themes")
      .then((r) => setThemes(r.data))
      .catch(() => {});
  }, []);

  const addPreset = async (preset) => {
    try {
      const r = await api.post("/admin/themes", preset);
      setThemes((prev) => [r.data, ...prev]);
      toast.success(`${preset.name} theme added!`);
    } catch {
      toast.error("Error");
    }
  };

  const activate = async (id) => {
    try {
      await api.patch(`/admin/themes/${id}/activate`);
      setThemes((prev) => prev.map((t) => ({ ...t, isActive: t.id === id })));
      toast.success("Theme activated! 🎨");
    } catch {
      toast.error("Error");
    }
  };

  const del = async (id) => {
    if (!confirm("Delete theme?")) return;
    await api.delete(`/admin/themes/${id}`);
    setThemes((prev) => prev.filter((t) => t.id !== id));
    toast.success("Deleted");
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      const r = await api.post("/admin/themes", form);
      setThemes((prev) => [r.data, ...prev]);
      setShowForm(false);
      toast.success("Custom theme added!");
    } catch {
      toast.error("Error");
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Website Themes</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm((s) => !s)}
        >
          <Plus size={16} /> Custom
        </button>
      </div>

      <div className="preset-grid">
        {PRESET_THEMES.map((p) => (
          <div
            key={p.name}
            className="preset-card"
            style={{ background: `linear-gradient(${p.bgGradient})` }}
          >
            <div
              className="preset-swatch"
              style={{ background: p.primaryColor }}
            />
            <span>{p.name}</span>
            <button
              className="btn btn-ghost"
              style={{ fontSize: "0.78rem", padding: "6px 12px" }}
              onClick={() => addPreset(p)}
            >
              Add
            </button>
          </div>
        ))}
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={save}>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Theme name"
            required
          />
          <div className="form-row-2">
            <div>
              <label>Primary Color</label>
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) =>
                  setForm((f) => ({ ...f, primaryColor: e.target.value }))
                }
                style={{ height: 44 }}
              />
            </div>
            <div>
              <label>Accent Color</label>
              <input
                type="color"
                value={form.accentColor}
                onChange={(e) =>
                  setForm((f) => ({ ...f, accentColor: e.target.value }))
                }
                style={{ height: 44 }}
              />
            </div>
          </div>
          <div className="admin-form-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Theme
            </button>
          </div>
        </form>
      )}

      <div className="admin-list" style={{ marginTop: 20 }}>
        {themes.map((t) => (
          <div
            key={t.id}
            className={`admin-item ${t.isActive ? "active-item" : ""}`}
          >
            <div
              className="admin-item-info"
              style={{ display: "flex", alignItems: "center", gap: 12 }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: t.primaryColor,
                  flexShrink: 0,
                }}
              />
              <div>
                <strong>{t.name}</strong>
                {t.isActive && <span className="active-badge">Active</span>}
              </div>
            </div>
            <div className="admin-item-actions">
              {!t.isActive && (
                <button
                  className="btn btn-ghost"
                  style={{ fontSize: "0.78rem", padding: "6px 12px" }}
                  onClick={() => activate(t.id)}
                >
                  Activate
                </button>
              )}
              <button
                className="icon-btn red"
                onClick={() => del(t.id)}
                aria-label="Delete theme"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {themes.length === 0 && (
          <p className="empty-msg">
            No themes yet. Add a preset or create custom! 🎨
          </p>
        )}
      </div>
    </div>
  );
}

function SettingsPanel() {
  const [s, setS] = useState({
    coupleNames: "",
    startDate: "",
    heroMessage: "",
    showTimer: true,
  });
  const [loading, setLoading] = useState(false);
  const { siteVisible, toggleVisibility } = useTheme();
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const nowVisible = await toggleVisibility();
      toast.success(
        nowVisible
          ? "Site is now visible 🌸"
          : "Site hidden — shows 404 to visitors",
      );
    } catch {
      toast.error("Could not toggle");
    } finally {
      setToggling(false);
    }
  };

  useEffect(() => {
    api
      .get("/settings")
      .then((r) =>
        setS({
          coupleNames: r.data.coupleNames || "",
          startDate: r.data.startDate?.slice(0, 10) || "",
          heroMessage: r.data.heroMessage || "",
          showTimer: r.data.showTimer !== false,
        }),
      )
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put("/settings", s);
      toast.success("Settings saved 💕");
    } catch {
      toast.error("Error saving");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Site Settings</h2>
      </div>

      {/* Site Visibility Toggle */}
      <div style={{ marginBottom: 24 }}>
        <ToggleCard
          enabled={siteVisible}
          loading={toggling}
          onToggle={handleToggle}
          danger={siteVisible}
          title={siteVisible ? "Site is Live" : "Site is Hidden"}
          text={
            siteVisible
              ? "Everyone can access the website normally"
              : "Visitors see a blank 404 error page. Only you (admin) can still log in."
          }
          btnLabel={siteVisible ? "Hide Site" : "Show Site"}
        />
      </div>

      <form className="admin-form" onSubmit={save}>
        <div>
          <label>Names (shown on site)</label>
          <input
            value={s.coupleNames}
            onChange={(e) =>
              setS((f) => ({ ...f, coupleNames: e.target.value }))
            }
            placeholder="e.g. Me & Mina"
          />
        </div>
        <div>
          <label>Relationship Start Date</label>
          <input
            type="date"
            value={s.startDate}
            onChange={(e) => setS((f) => ({ ...f, startDate: e.target.value }))}
          />
        </div>
        <div>
          <label>Hero tagline</label>
          <input
            value={s.heroMessage}
            onChange={(e) =>
              setS((f) => ({ ...f, heroMessage: e.target.value }))
            }
            placeholder="Every moment with you is a treasure."
          />
        </div>
        <div className="toggle-row">
          <label>Show Love Timer</label>
          <input
            type="checkbox"
            checked={s.showTimer}
            onChange={(e) =>
              setS((f) => ({ ...f, showTimer: e.target.checked }))
            }
            style={{ width: "auto", margin: 0 }}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ alignSelf: "flex-start" }}
        >
          <Save size={15} /> {loading ? "Saving…" : "Save Settings"}
        </button>
      </form>
    </div>
  );
}

/* ---------- Main Dashboard ---------- */

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, []);

  // Lock page scroll while the full-screen mobile menu is open
  useEffect(() => {
    document.body.classList.toggle("admin-menu-open", menuOpen);
    return () => document.body.classList.remove("admin-menu-open");
  }, [menuOpen]);

  // Close the menu with Escape, or when the window grows past mobile size
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    const onResize = () => window.innerWidth > 768 && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const pickTab = (key) => {
    setTab(key);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="admin-page">
      {/* Mobile top bar (hidden on desktop by CSS) */}
      <header className="admin-mobile-bar">
        <span className="admin-mobile-brand">Admin Panel</span>
        <button
          className="admin-menu-toggle"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {/* Sidebar on desktop, full-screen panel sliding in from the right on mobile */}
      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="admin-brand">Admin Panel</div>

        {TABS.map((t) => (
          <button
            key={t.key}
            className={`admin-tab ${tab === t.key ? "active" : ""}`}
            onClick={() => pickTab(t.key)}
          >
            {t.icon} {t.label}
          </button>
        ))}

        <Link
          to="/"
          className="admin-tab admin-tab-site"
          onClick={() => setMenuOpen(false)}
        >
          <ArrowLeft size={16} /> View Site
        </Link>

        <button
          className="admin-menu-close"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </aside>

      <main className="admin-content">
        {tab === "overview" && <Overview stats={stats} />}
        {tab === "hisdiary" && <AdminDiaryPanel />}
        {tab === "messages" && <MessagesPanel />}
        {tab === "songs" && <SongsPanel />}
        {tab === "locked" && <LockedStatsPanel />}
        {tab === "memories" && <MemoriesPanel />}

        {tab === "themes" && <ThemesPanel />}
        {tab === "chandraat" && <ChandRaatPanel />}
        {tab === "decision" && <DecisionPanel />}
        {tab === "birthday" && <BirthdayPanel />}
        {/* {tab === "books" && <BooksAdminPanel />} */}
        {tab === "books" && <BooksPage />}
        {/* {tab === "period" && <PeriodAdminPanel />} */}
        {/* {tab === "period" && <PeriodTrackerPage />} */}
        {tab === "settings" && <SettingsPanel />}
        {tab === "content" && <AdminContent embedded />}
        {tab === "restore" && <RestorePanel />}
        {tab === "capsules" && <CapsulesPanel />}
        {tab === "study" && <AdminStudyPanel />}
        {tab === "memes" && <MemesPanel />}
        {tab === "lovefilm" && <LoveAnimPanel />}
        {tab === "his diaries" && <HisLettersPage />}
      </main>
    </div>
  );
}