import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import { ChevronLeft, ChevronRight, Heart, BookOpen } from "lucide-react";
import "./HisLettersPage.css";

const MOOD_LABELS = {
  happy:    { emoji: "😊", label: "Happy"     },
  loved:    { emoji: "🥰", label: "In love"   },
  sad:      { emoji: "😔", label: "Sad"       },
  missing:  { emoji: "🥺", label: "Missing her"},
  hopeful:  { emoji: "✨", label: "Hopeful"   },
  peaceful: { emoji: "🌸", label: "Peaceful"  },
  broken:   { emoji: "💔", label: "Broken"    },
  okay:     { emoji: "😐", label: "Okay"      },
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export default function HisLettersPage() {
  const [entries, setEntries] = useState([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin-diary")
      .then(r => {
        setEntries(r.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="hl-page">
      <Navbar />
      <div className="hl-loading">
        <div className="hl-spinner" />
      </div>
    </div>
  );

  if (entries.length === 0) return (
    <div className="hl-page">
      <Navbar />
      <div className="hl-empty">
        <BookOpen size={44} strokeWidth={1} />
        <p>His diary is being written. Check back soon 🌸</p>
      </div>
    </div>
  );

  const entry = entries[current];
  const mood  = MOOD_LABELS[entry.mood] || null;

  return (
    <div className="hl-page">
      <Navbar />
      <div className="hl-inner">

        {/* Header */}
        <div className="hl-header">
          <span className="hl-tag">
            <Heart size={11} fill="currentColor" /> His Diary
          </span>
          <h1 className="hl-title">What he was feeling</h1>
          <p className="hl-sub">
            29 January — 4 September, 2026 🌸
          </p>
        </div>

        {/* Progress */}
        <div className="hl-progress">
          <div
            className="hl-progress-fill"
            style={{ width: `${((current + 1) / entries.length) * 100}%` }}
          />
        </div>
        <p className="hl-count">{current + 1} of {entries.length}</p>

        {/* Entry card */}
        <div className="hl-card" key={entry.id}>
          <div className="hl-card-header">
            <div>
              <p className="hl-date">{formatDate(entry.date)}</p>
              {mood && (
                <p className="hl-mood">
                  {mood.emoji} {mood.label}
                </p>
              )}
            </div>
            <div className="hl-card-icon">
              <Heart size={16} fill="currentColor" />
            </div>
          </div>

          <div className="hl-card-body">
            {entry.content.split("\n").map((line, i) => (
              <p key={i} className={line === "" ? "hl-spacer" : "hl-line"}>
                {line}
              </p>
            ))}
          </div>

          <p className="hl-sig">— Ahtsham</p>
        </div>

        {/* Navigation */}
        <div className="hl-nav">
          <button
            className="hl-nav-btn"
            onClick={() => setCurrent(c => Math.max(0, c - 1))}
            disabled={current === 0}
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <div className="hl-nav-dots">
            {entries.slice(
              Math.max(0, current - 2),
              Math.min(entries.length, current + 3)
            ).map((_, i) => {
              const idx = Math.max(0, current - 2) + i;
              return (
                <div
                  key={idx}
                  className={`hl-dot ${idx === current ? "active" : ""}`}
                  onClick={() => setCurrent(idx)}
                />
              );
            })}
          </div>

          <button
            className="hl-nav-btn"
            onClick={() => setCurrent(c => Math.min(entries.length - 1, c + 1))}
            disabled={current === entries.length - 1}
          >
            Next
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Jump to date */}
        <div className="hl-jump">
          <p className="hl-jump-label">Jump to a date</p>
          <div className="hl-jump-list">
            {entries.map((e, i) => (
              <button
                key={e.id}
                className={`hl-jump-btn ${i === current ? "active" : ""}`}
                onClick={() => setCurrent(i)}
              >
                {new Date(e.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  timeZone: "Asia/Kolkata",
                })}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}