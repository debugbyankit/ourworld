import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import { Lock, Unlock, Gift, Play, Pause } from "lucide-react";
import "./TimeCapsulePage.css";

function CountdownText({ unlockAt }) {
  const [text, setText] = useState("");

  useEffect(() => {
    const tick = () => {
      const diff = new Date(unlockAt) - new Date();
      if (diff <= 0) { setText("Unlocking…"); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      if (h > 24) {
        const d = Math.floor(h / 24);
        setText(`${d}d ${h % 24}h left`);
      } else {
        setText(`${h}h ${m}m ${s}s left`);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [unlockAt]);

  return <span className="tc-countdown">{text}</span>;
}

function VoicePlayer({ url }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = { current: null };

  return (
    <audio
      controls
      src={url}
      style={{ width: "100%", marginTop: 12, borderRadius: 10 }}
    />
  );
}

function CapsuleCard({ capsule, onOpen }) {
  const [expanded, setExpanded] = useState(false);

  const open = () => {
    if (!capsule.isUnlocked) return;
    setExpanded(e => !e);
    if (!expanded) onOpen(capsule.id);
  };

  return (
    <div className={`tc-card ${capsule.isUnlocked ? "tc-unlocked" : "tc-locked"} ${expanded ? "tc-expanded" : ""}`}>
      <button className="tc-card-header" onClick={open}>
        <div className="tc-icon">
          {capsule.isUnlocked ? <Gift size={20} /> : <Lock size={18} />}
        </div>
        <div className="tc-info">
          <span className="tc-title">{capsule.title}</span>
          {!capsule.isUnlocked && <CountdownText unlockAt={capsule.unlockAt} />}
          {capsule.isUnlocked && <span className="tc-unlocked-label">Tap to open 🎁</span>}
        </div>
      </button>

      {expanded && capsule.isUnlocked && (
        <div className="tc-content fade-in">
          {capsule.imageUrl && (
            <img src={capsule.imageUrl} alt="" className="tc-image" />
          )}
          {capsule.content && <p className="tc-text">{capsule.content}</p>}
          {capsule.voiceUrl && <VoicePlayer url={capsule.voiceUrl} />}
        </div>
      )}
    </div>
  );
}

export default function TimeCapsulePage() {
  const [capsules, setCapsules] = useState([]);
  const [loading, setLoading]   = useState(true);

  const fetchCapsules = () => {
    api.get("/capsules").then(r => setCapsules(r.data)).catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCapsules();
    const id = setInterval(fetchCapsules, 30000); // refresh every 30s to catch unlocks
    return () => clearInterval(id);
  }, []);

  const markSeen = (id) => {
    api.patch(`/capsules/${id}/seen`).catch(() => {});
  };

  return (
    <div className="tc-page">
      <Navbar />
      <div className="tc-inner">
        <div className="tc-header">
          <span className="tc-tag">🎁 Time Capsules</span>
          <h1 className="tc-title-main">For Your Birthday</h1>
          <p className="tc-subtitle">
            Each one opens at its own time. 💕
          </p>
        </div>

        {loading ? (
          <div className="tc-loading"><div className="tc-spinner" /></div>
        ) : capsules.length === 0 ? (
          <div className="tc-empty">
            <Gift size={40} strokeWidth={1} />
            <p>Nothing here yet. Check back soon 🌸</p>
          </div>
        ) : (
          <div className="tc-list">
            {capsules.map(c => (
              <CapsuleCard key={c.id} capsule={c} onOpen={markSeen} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}