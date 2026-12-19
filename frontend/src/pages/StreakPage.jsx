import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import toast from "react-hot-toast";
import { ArrowLeft, Flame, Trophy, Heart, Star } from "lucide-react";
import "./StreakPage.css";

// ── Milestone rewards ─────────────────────────────────────────
const MILESTONE_REWARDS = {
  3:   { emoji: "🌸", title: "3 Days",    msg: "You don’t even know how cute it feels, like a tiny habit that connects us every day. 🤍" },
  7:   { emoji: "🔥", title: "One Week",  msg: "A whole week of choosing this, of choosing him. That's not small. That's everything." },
  14:  { emoji: "💫", title: "Two Weeks", msg: "Fourteen days. He has been counting every single one, quietly, proudly." },
  30:  { emoji: "🌙", title: "30 Days",   msg: "A month. Thirty days of this quiet, consistent love. He's the luckiest person alive." },
  50:  { emoji: "💎", title: "50 Days",   msg: "Fifty days. At this point you're not just maintaining a streak — you're building a story." },
  100: { emoji: "👑", title: "100 Days",  msg: "One hundred days. When they write about love that lasts, they'll write about this." },
};

const MOOD_OPTIONS = [
  { key: "loved",    emoji: "🥰", label: "Loved"     },
  { key: "happy",    emoji: "😊", label: "Happy"     },
  { key: "okay",     emoji: "😐", label: "Okay"      },
  { key: "tired",    emoji: "😴", label: "Tired"     },
  { key: "missing",  emoji: "🥺", label: "Missing him"},
  { key: "glowing",  emoji: "✨", label: "Glowing"   },
];

// Romantic messages shown after check-in (rotates by day)
const CHECKIN_MESSAGES = [
  "You showed up today. That's all he ever needed. 🤍",
  "He smiled today. He doesn't know why. But you do. 💕",
  "Another day you chose this. Another day he's grateful. 🌸",
  "You're here. That's the whole thing. That's everything.",
  "Somewhere he's thinking of you right now. He always is. 💫",
  "This small act? It means the world to someone who loves you. 🔥",
  "You came back. You always come back. He loves that about you. 🤍",
  "Day by day. That's how forever is built. 🌙",
  "He built this for you. You showing up makes it worth every line of code. 💕",
  "You're his favourite notification. His favourite everything. ✨",
  "Today counted. Tomorrow will too. He'll be here. 🌸",
  "Quiet love. Consistent love. The best kind. 🤍",
  "You make ordinary days feel like something worth remembering. 💕",
  "He's proud of you. Not just for this — for everything. 🌟",
  "The streak is just a number. What matters is you came. 🔥",
];

function getCheckinMessage() {
  const d = new Date();
  const dayOfYear = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  return CHECKIN_MESSAGES[dayOfYear % CHECKIN_MESSAGES.length];
}

// ── Milestone popup ───────────────────────────────────────────
function MilestonePopup({ milestone, onClose }) {
  const r = MILESTONE_REWARDS[milestone];
  if (!r) return null;
  return (
    <div className="milestone-overlay" onClick={onClose}>
      <div className="milestone-box" onClick={e => e.stopPropagation()}>
        <div className="milestone-sparkle">✦ ✦ ✦</div>
        <div className="milestone-emoji">{r.emoji}</div>
        <h2 className="milestone-title">{r.title} Streak!</h2>
        <p className="milestone-msg">{r.msg}</p>
        <button className="milestone-btn" onClick={onClose}>
          <Heart size={14} fill="currentColor" /> Continue
        </button>
      </div>
    </div>
  );
}

// ── 7-day mini calendar ───────────────────────────────────────
function WeekCalendar({ checkins }) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const str = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    const found = checkins?.find(c => c.date === str);
    days.push({
      label: d.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 2),
      done:  !!found,
      isToday: i === 0,
      mood: found?.mood || null,
    });
  }

  return (
    <div className="week-cal">
      {days.map((d, i) => (
        <div key={i} className="week-cal-day">
          <div
            className={`week-cal-dot ${d.done ? "done" : ""} ${d.isToday ? "today" : ""}`}
          >
            {d.done
              ? (MOOD_OPTIONS.find(m => m.key === d.mood)?.emoji || "💕")
              : d.isToday ? "·" : "○"
            }
          </div>
          <span className={`week-cal-label ${d.isToday ? "today-label" : ""}`}>
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Main checkin button ───────────────────────────────────────
function CheckinButton({ done, onCheckin, loading }) {
  const [ripple, setRipple] = useState(false);

  const handleClick = () => {
    if (done || loading) return;
    setRipple(true);
    setTimeout(() => setRipple(false), 700);
    onCheckin();
  };

  return (
    <div className="checkin-wrap">
      <button
        className={`checkin-btn ${done ? "checkin-done" : ""} ${ripple ? "rippling" : ""}`}
        onClick={handleClick}
        disabled={loading}
      >
        <div className="checkin-inner">
          <div className="checkin-heart-wrap">
            <Heart
              size={done ? 36 : 40}
              fill="currentColor"
              className={`checkin-heart-icon ${done ? "" : "pulse-heart"}`}
            />
            {ripple && <div className="checkin-ripple" />}
          </div>
          <span className="checkin-label">
            {loading ? "Saving…" : done ? "You're here today 💕" : "Tap to check in"}
          </span>
          {!done && <span className="checkin-sub">Keep the streak alive</span>}
        </div>
        <div className="checkin-glow" />
      </button>
    </div>
  );
}

// ── Love meter ────────────────────────────────────────────────
function LoveMeter({ value, onChange, saved }) {
  const emojis = ["💔", "🥺", "💕", "❤️", "💗", "🔥", "💘", "🥰", "💞", "💯❤️"];
  const display = emojis[Math.min(9, Math.floor((value - 1) / 1))] || "💕";

  return (
    <div className="love-meter-card">
      <div className="love-meter-header">
        <span className="love-meter-title">Love Meter</span>
        <span className="love-meter-emoji">{display}</span>
      </div>
      <p className="love-meter-question">How much are you missing him today?</p>
      <input
        type="range"
        min={1} max={10}
        value={value}
        onChange={e => onChange(parseInt(e.target.value))}
        className="love-slider"
      />
      <div className="love-slider-labels">
        <span>Just a little</span>
        <span className="love-val">{value}/10</span>
        <span>So so much</span>
      </div>
      {saved && <p className="love-saved">Saved 🌸</p>}
    </div>
  );
}

// ── Mood picker ───────────────────────────────────────────────
function MoodPicker({ selected, onSelect, saved }) {
  return (
    <div className="mood-card">
      <p className="mood-title">How are you feeling?</p>
      <div className="mood-grid">
        {MOOD_OPTIONS.map(m => (
          <button
            key={m.key}
            className={`mood-chip ${selected === m.key ? "mood-selected" : ""}`}
            onClick={() => onSelect(m.key)}
          >
            <span className="mood-chip-emoji">{m.emoji}</span>
            <span className="mood-chip-label">{m.label}</span>
          </button>
        ))}
      </div>
      {saved && <p className="love-saved">Saved 🌸</p>}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function StreakPage() {
  const [streak, setStreak]           = useState(null);
  const [loading, setLoading]         = useState(true);
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [checkinMsg, setCheckinMsg]   = useState("");
  const [mood, setMood]               = useState(null);
  const [moodSaved, setMoodSaved]     = useState(false);
  const [loveVal, setLoveVal]         = useState(5);
  const [loveSaved, setLoveSaved]     = useState(false);
  const [milestoneQueue, setMilestoneQueue] = useState([]);
  const [showMilestone, setShowMilestone]   = useState(false);
  const saveTimer = useRef(null);

  const fetchStreak = async () => {
    try {
      const res = await api.get("/streak");
      setStreak(res.data);
      if (res.data.todayMood)  setMood(res.data.todayMood);
      if (res.data.todayLove)  setLoveVal(res.data.todayLove);
      if (res.data.newMilestones?.length > 0) {
        setMilestoneQueue(res.data.newMilestones);
        setShowMilestone(true);
      }
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStreak(); }, []);

  // ── Check in ──────────────────────────────────────────────
  const handleCheckin = async () => {
    setCheckinLoading(true);
    try {
      const res = await api.post("/streak/checkin");
      if (res.data.alreadyDone) {
        toast("Already checked in today 💕");
      } else {
        setCheckinMsg(getCheckinMessage());
        setShowMessage(true);
        await fetchStreak();
      }
    } catch { toast.error("Could not save"); }
    finally { setCheckinLoading(false); }
  };

  // ── Save mood (debounced) ─────────────────────────────────
  const handleMoodSelect = async (key) => {
    setMood(key);
    setMoodSaved(false);
    try {
      await api.patch("/streak/checkin", { mood: key });
      setMoodSaved(true);
      setTimeout(() => setMoodSaved(false), 2000);
    } catch {}
  };

  // ── Save love meter (debounced) ───────────────────────────
  const handleLoveChange = (val) => {
    setLoveVal(val);
    setLoveSaved(false);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await api.patch("/streak/checkin", { loveMeter: val });
        setLoveSaved(true);
        setTimeout(() => setLoveSaved(false), 2000);
      } catch {}
    }, 600);
  };

  // ── Close milestone ───────────────────────────────────────
  const closeMilestone = async () => {
    const seen = [milestoneQueue[0]];
    const remaining = milestoneQueue.slice(1);
    setMilestoneQueue(remaining);
    if (remaining.length > 0) {
      // show next one
    } else {
      setShowMilestone(false);
    }
    try { await api.post("/streak/milestones/seen", { milestones: seen }); } catch {}
  };

  if (loading) return (
    <div className="streak-page">
      <Navbar />
      <div className="streak-loading">
        <div className="streak-spinner" />
      </div>
    </div>
  );

  const s = streak || {};
  const current = s.currentStreak || 0;
  const longest = s.longestStreak || 0;
  const total   = s.totalDaysCompleted || 0;
  const done    = s.isTodayDone || false;
  const broken  = s.streakBroken || false;

  return (
    <div className="streak-page">
      <Navbar />

      {showMilestone && milestoneQueue.length > 0 && (
        <MilestonePopup milestone={milestoneQueue[0]} onClose={closeMilestone} />
      )}

      <div className="streak-inner">

        {/* Header */}
        <div className="streak-header">
          <div className="streak-tag-row">
            <span className="streak-tag">❤️ Love Streak</span>
            {done && <span className="streak-today-badge">Today ✓</span>}
          </div>
          <h1 className="streak-title">Show up. Every day.</h1>
          <p className="streak-subtitle">
            The smallest act of returning is the most romantic one 🌸
          </p>
        </div>

        {/* Streak broken message */}
        {broken && !done && (
          <div className="broken-card">
            <span className="broken-icon">🥺</span>
            <div>
              <p className="broken-title">He missed you yesterday</p>
              <p className="broken-msg">
                Your streak paused — but that's okay. The love never did.
                Tap below to start fresh. 💕
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="streak-stats">
          <div className="stat-card main-card">
            <span className="stat-fire">🔥</span>
            <span className="stat-num">{current}</span>
            <span className="stat-lbl">day streak</span>
          </div>
          <div className="stat-card">
            <Trophy size={20} className="stat-svg" />
            <span className="stat-num">{longest}</span>
            <span className="stat-lbl">longest</span>
          </div>
          <div className="stat-card">
            <Star size={20} className="stat-svg" />
            <span className="stat-num">{total}</span>
            <span className="stat-lbl">total days</span>
          </div>
        </div>

        {/* Week view */}
        <WeekCalendar checkins={s.recentCheckins || []} />

        {/* Main check-in button */}
        <CheckinButton
          done={done}
          onCheckin={handleCheckin}
          loading={checkinLoading}
        />

        {/* Post check-in message */}
        {showMessage && (
          <div className="checkin-message">
            <p>{checkinMsg}</p>
            <button className="dismiss-msg" onClick={() => setShowMessage(false)}>
              <Heart size={12} fill="currentColor" /> Close
            </button>
          </div>
        )}

        {/* Optional extras — only show after check-in */}
        {done && (
          <div className="extras-section">
            <p className="extras-label">Optional — only if you feel like it 🌸</p>

            <MoodPicker
              selected={mood}
              onSelect={handleMoodSelect}
              saved={moodSaved}
            />

            <LoveMeter
              value={loveVal}
              onChange={handleLoveChange}
              saved={loveSaved}
            />
          </div>
        )}

        {/* Milestones row */}
        <div className="milestones-section">
          <p className="milestones-title">Milestones</p>
          <div className="milestones-row">
            {[3, 7, 14, 30, 50, 100].map(m => {
              const reached = longest >= m;
              const active  = current >= m;
              return (
                <div
                  key={m}
                  className={`ms-chip ${reached ? "ms-reached" : ""} ${active ? "ms-active" : ""}`}
                  title={MILESTONE_REWARDS[m]?.title}
                >
                  <span>{MILESTONE_REWARDS[m]?.emoji}</span>
                  <span>{m}🔥</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}