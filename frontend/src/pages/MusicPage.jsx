import { useState, useEffect, useRef } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { Play, Pause, SkipForward, SkipBack, Music2, Plus, Trash2, Volume2 } from "lucide-react";
import "./MusicPage.css";

export default function MusicPage() {
  const { user } = useAuth();
  const [songs, setSongs] = useState([]);
  const [current, setCurrent] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", artist: "", url: "", coverUrl: "" });
  const audioRef = useRef(null);

  useEffect(() => {
    api.get("/songs").then(res => setSongs(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [playing, current]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const playSong = (song) => {
    if (current?.id === song.id) {
      setPlaying(p => !p);
      return;
    }
    setCurrent(song);
    setPlaying(true);
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setProgress(audio.currentTime);
    setDuration(audio.duration || 0);
  };

  const handleEnded = () => {
    const idx = songs.findIndex(s => s.id === current?.id);
    const next = songs[(idx + 1) % songs.length];
    if (next) { setCurrent(next); setPlaying(true); }
    else setPlaying(false);
  };

  const seek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    audio.currentTime = (x / rect.width) * duration;
  };

  const skip = (dir) => {
    const idx = songs.findIndex(s => s.id === current?.id);
    const next = songs[(idx + dir + songs.length) % songs.length];
    if (next) { setCurrent(next); setPlaying(true); }
  };

  const fmt = (s) => {
    if (!s || isNaN(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this song?")) return;
    try {
      await api.delete(`/songs/${id}`);
      setSongs(prev => prev.filter(s => s.id !== id));
      if (current?.id === id) { setCurrent(null); setPlaying(false); }
      toast.success("Removed");
    } catch { toast.error("Could not remove"); }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title || !form.url) return toast.error("Title and URL required");
    try {
      const res = await api.post("/songs", form);
      setSongs(prev => [res.data, ...prev]);
      setForm({ title: "", artist: "", url: "", coverUrl: "" });
      setShowForm(false);
      toast.success("Song added 🎵");
    } catch { toast.error("Could not add"); }
  };

  return (
    <div className="music-page">
      <Navbar />
      <div className="music-inner">
        <div className="page-header">
          <div>
            <div className="section-tag">🎵 Music</div>
            <h1 className="page-title">Our Playlist</h1>
            <p className="page-subtitle">Songs that feel close to my heart</p>
          </div>
          {user?.role === "admin" && (
            <button className="btn btn-primary" onClick={() => setShowForm(s => !s)}>
              <Plus size={18} /> Add Song
            </button>
          )}
        </div>

        {showForm && user?.role === "admin" && (
          <form className="song-form glass" onSubmit={handleAdd}>
            <h3>Add a Song 🎵</h3>
            <div className="form-row">
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Song title" required />
              <input value={form.artist} onChange={e => setForm(f => ({ ...f, artist: e.target.value }))} placeholder="Artist (optional)" />
            </div>
            <input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="Audio URL (.mp3 or stream URL)" required />
            <input value={form.coverUrl} onChange={e => setForm(f => ({ ...f, coverUrl: e.target.value }))} placeholder="Cover image URL (optional)" />
            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Song 🎵</button>
            </div>
          </form>
        )}

        {/* Player */}
        {current && (
          <div className="player glass">
            <div className="player-cover">
              {current.coverUrl
                ? <img src={current.coverUrl} alt={current.title} />
                : <div className="player-cover-placeholder"><Music2 size={36} /></div>
              }
            </div>
            <div className="player-info">
              <h3 className="player-title">{current.title}</h3>
              <p className="player-artist">{current.artist || "Unknown Artist"}</p>
            </div>
            <div className="player-controls">
              <button className="ctrl-btn" onClick={() => skip(-1)}><SkipBack size={20} /></button>
              <button className="ctrl-btn play-btn" onClick={() => setPlaying(p => !p)}>
                {playing ? <Pause size={22} fill="white" /> : <Play size={22} fill="white" />}
              </button>
              <button className="ctrl-btn" onClick={() => skip(1)}><SkipForward size={20} /></button>
            </div>
            <div className="player-progress" onClick={seek}>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: duration ? `${(progress / duration) * 100}%` : "0%" }} />
              </div>
              <div className="progress-times">
                <span>{fmt(progress)}</span>
                <span>{fmt(duration)}</span>
              </div>
            </div>
            <div className="player-volume">
              <Volume2 size={14} color="var(--text-muted)" />
              <input type="range" min="0" max="1" step="0.01" value={volume}
                onChange={e => setVolume(parseFloat(e.target.value))} className="volume-slider" />
            </div>
          </div>
        )}

        <audio
          ref={audioRef}
          src={current?.url}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          onLoadedMetadata={handleTimeUpdate}
        />

        {songs.length === 0 ? (
          <div className="empty-state">
            <Music2 size={48} strokeWidth={1} color="var(--rose-light)" />
            <p>No songs yet…<br />Add your favourite songs to the playlist 🎵</p>
          </div>
        ) : (
          <div className="song-list">
            {songs.map((s, i) => (
              <div
                key={s.id}
                className={`song-row ${current?.id === s.id ? "active" : ""}`}
                onClick={() => playSong(s)}
              >
                <div className="song-num">
                  {current?.id === s.id && playing ? (
                    <span className="eq-anim">♪</span>
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>
                <div className="song-cover-sm">
                  {s.coverUrl
                    ? <img src={s.coverUrl} alt={s.title} />
                    : <Music2 size={16} />
                  }
                </div>
                <div className="song-info">
                  <span className="song-title">{s.title}</span>
                  <span className="song-artist">{s.artist || "—"}</span>
                </div>
                {user?.role === "admin" && (
                  <button className="icon-btn red song-del" onClick={e => { e.stopPropagation(); handleDelete(s.id); }}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
