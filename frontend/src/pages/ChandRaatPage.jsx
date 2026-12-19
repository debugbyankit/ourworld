import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2 } from "lucide-react";
import "./ChandRaatPage.css";

// ── Replace this with your actual voice note URL ──────────────
// Upload an mp3 to Cloudinary and paste the URL here
// For now it uses a placeholder — replace before tonight
const VOICE_NOTE_URL = "";

const MESSAGES = [
  {
    delay: 0,
    text: "Chand Raat Mubarak, baby 🌙",
    size: "big",
  },
  {
    delay: 1200,
    text: "I know things have been a little quiet between us lately. And I know you know why.",
    size: "normal",
  },
  {
    delay: 2800,
    text: "I'm not going to force anything tonight. No pressure. No expectations.",
    size: "normal",
  },
  {
    delay: 4200,
    text: "I just wanted you to know,on the night of the moon,that whatever distance is between us right now, it doesn't change anything on my side.",
    size: "normal",
  },
  {
    delay: 6000,
    text: "Not even a little.",
    size: "medium",
    italic: true,
  },
  {
    delay: 7200,
    text: "Take your time. I'll be here.",
    size: "medium",
  },
  {
    delay: 8800,
    text: "I left you a voice note. No text, no misunderstanding. Just my actual voice, saying what I actually feel. 🎙️",
    size: "normal",
  },
];

function Stars() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    top:      `${Math.random() * 100}%`,
    left:     `${Math.random() * 100}%`,
    size:     `${1 + Math.random() * 2.5}px`,
    delay:    `${Math.random() * 4}s`,
    duration: `${2 + Math.random() * 3}s`,
  }));

  return (
    <div className="cr-stars">
      {stars.map(s => (
        <div
          key={s.id}
          className="cr-star"
          style={{
            top: s.top, left: s.left,
            width: s.size, height: s.size,
            animationDelay: s.delay,
            animationDuration: s.duration,
          }}
        />
      ))}
    </div>
  );
}

function Moon() {
  return (
    <div className="cr-moon-wrap">
      <div className="cr-moon-glow" />
      <div className="cr-moon">
        <div className="cr-moon-crater c1" />
        <div className="cr-moon-crater c2" />
        <div className="cr-moon-crater c3" />
      </div>
    </div>
  );
}

function VoicePlayer({ url }) {
  const audioRef = useRef(null);
  const [playing, setPlaying]   = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loaded, setLoaded]     = useState(false);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.onloadedmetadata = () => { setDuration(a.duration); setLoaded(true); };
    a.ontimeupdate     = () => setProgress(a.currentTime);
    a.onended          = () => setPlaying(false);
  }, []);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); }
    else { a.play(); setPlaying(true); }
  };

  const seek = (e) => {
    const a = audioRef.current;
    if (!a || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    a.currentTime = (x / rect.width) * duration;
  };

  const fmt = (s) => {
    if (!s || isNaN(s)) return "0:00";
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  };

  const pct = duration ? (progress / duration) * 100 : 0;

  if (url === "YOUR_VOICE_NOTE_URL_HERE") {
    return (
      <div className="cr-voice-placeholder">
        <Volume2 size={18} />
        <p>Voice note coming soon… 🎙️</p>
      </div>
    );
  }

  return (
    <div className="cr-voice-player">
      <audio ref={audioRef} src={url} preload="metadata" />

      <div className="cr-voice-inner">
        <button className="cr-play-btn" onClick={toggle}>
          {playing
            ? <Pause  size={20} fill="white" />
            : <Play   size={20} fill="white" />
          }
        </button>

        <div className="cr-voice-right">
          <p className="cr-voice-label">
            {playing ? "Playing…" : loaded ? "His voice note for you" : "Loading…"} 🎙️
          </p>
          <div className="cr-progress-track" onClick={seek}>
            <div className="cr-progress-fill" style={{ width: `${pct}%` }} />
            <div className="cr-progress-thumb" style={{ left: `${pct}%` }} />
          </div>
          <div className="cr-voice-times">
            <span>{fmt(progress)}</span>
            <span>{fmt(duration)}</span>
          </div>
        </div>
      </div>

      {playing && (
        <div className="cr-wave">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="cr-bar"
              style={{ animationDelay: `${i * 0.05}s` }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ChandRaatPage({ onDone }) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [showVoice, setShowVoice]       = useState(false);
  const [showClose, setShowClose]       = useState(false);

  useEffect(() => {
    MESSAGES.forEach((msg, i) => {
      setTimeout(() => setVisibleCount(c => Math.max(c, i + 1)), msg.delay);
    });
    setTimeout(() => setShowVoice(true),  10000);
    setTimeout(() => setShowClose(true),  12000);
  }, []);

  return (
    <div className="cr-page">
      <Stars />
      <Moon />

      <div className="cr-content">
        <div className="cr-messages">
          {MESSAGES.slice(0, visibleCount).map((msg, i) => (
            <p
              key={i}
              className={[
                "cr-msg",
                `cr-msg-${msg.size}`,
                msg.italic ? "cr-italic" : "",
                "cr-fade-in",
              ].join(" ")}
              style={{ animationDelay: "0s" }}
            >
              {msg.text}
            </p>
          ))}
        </div>

        {showVoice && (
          <div className="cr-voice-wrap cr-fade-in">
            <VoicePlayer url={VOICE_NOTE_URL} />
          </div>
        )}

        {showClose && (
          <div className="cr-footer cr-fade-in">
            <p className="cr-footer-sig">— Ahtsham 🌙</p>
            {onDone && (
              <button className="cr-close-btn" onClick={onDone}>
                🌙 Continue
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}