import { useState, useEffect, useRef } from "react";
import { X, Play, Pause, RotateCcw, Timer, Coffee } from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";
import "./StudyTimer.css";

const POMODORO_PRESETS = [
  { label: "Pomodoro",      study: 25, break: 5,  icon: "🍅" },
  { label: "Long Session",  study: 50, break: 10, icon: "📚" },
  { label: "Quick Review",  study: 15, break: 3,  icon: "⚡" },
];

export default function StudyTimer({ subjects = [], onClose }) {
  const [mode, setMode] = useState("pomodoro"); // "pomodoro" | "custom"
  const [preset, setPreset] = useState(POMODORO_PRESETS[0]);
  const [customMinutes, setCustomMinutes] = useState(30);
  const [phase, setPhase] = useState("study"); // "study" | "break"
  const [secondsLeft, setSecondsLeft] = useState(preset.study * 60);
  const [running, setRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [sessionsToday, setSessionsToday] = useState([]);
  const [totalToday, setTotalToday] = useState(0);
  const intervalRef = useRef(null);
  const startedAt = useRef(null);
  const initialSeconds = useRef(preset.study * 60);

  // Load today's sessions
  useEffect(() => {
    api.get("/study/sessions").then(res => {
      const today = new Date().toDateString();
      const todaySessions = res.data.sessions.filter(
        s => new Date(s.date).toDateString() === today
      );
      setSessionsToday(todaySessions);
      setTotalToday(todaySessions.reduce((sum, s) => sum + s.duration, 0));
    }).catch(() => {});
  }, []);

  // Timer effect
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            handleTimerEnd();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, phase]);

  const handleTimerEnd = async () => {
    setRunning(false);

    if (phase === "study") {
      // Save session
      const duration = mode === "pomodoro" ? preset.study : customMinutes;
      try {
        await api.post("/study/sessions", {
          subjectId: selectedSubject || null,
          duration,
          sessionType: mode,
        });
        setTotalToday(t => t + duration);
        toast.success(`Great job! ${duration} minutes saved 🎉`);
      } catch {}

      if (mode === "pomodoro") {
        // Switch to break
        setPhase("break");
        setSecondsLeft(preset.break * 60);
        initialSeconds.current = preset.break * 60;
        toast(`Break time! Rest for ${preset.break} minutes ☕`, { icon: "☕" });
      }
    } else {
      // Break ended
      setPhase("study");
      const secs = mode === "pomodoro" ? preset.study * 60 : customMinutes * 60;
      setSecondsLeft(secs);
      initialSeconds.current = secs;
      toast("Break over! Ready to study again? 📚", { icon: "📚" });
    }
  };

  const start = () => {
    if (!running) startedAt.current = Date.now();
    setRunning(r => !r);
  };

  const reset = () => {
    setRunning(false);
    setPhase("study");
    const secs = mode === "pomodoro"
      ? preset.study * 60
      : customMinutes * 60;
    setSecondsLeft(secs);
    initialSeconds.current = secs;
  };

  const applyPreset = (p) => {
    setPreset(p);
    setRunning(false);
    setPhase("study");
    setSecondsLeft(p.study * 60);
    initialSeconds.current = p.study * 60;
  };

  const applyCustom = (mins) => {
    setCustomMinutes(mins);
    setRunning(false);
    setPhase("study");
    setSecondsLeft(mins * 60);
    initialSeconds.current = mins * 60;
  };

  const switchMode = (m) => {
    setMode(m);
    setRunning(false);
    setPhase("study");
    if (m === "pomodoro") {
      setSecondsLeft(preset.study * 60);
      initialSeconds.current = preset.study * 60;
    } else {
      setSecondsLeft(customMinutes * 60);
      initialSeconds.current = customMinutes * 60;
    }
  };

  const totalSeconds = initialSeconds.current || 1;
  const percent = Math.max(0, Math.min(100, ((totalSeconds - secondsLeft) / totalSeconds) * 100));
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const totalHours = Math.floor(totalToday / 60);
  const totalMins = totalToday % 60;

  // Ring SVG
  const R = 80;
  const circ = 2 * Math.PI * R;
  const dash = (percent / 100) * circ;
  const phaseColor = phase === "study" ? "#e8647a" : "#22c55e";

  return (
    <div className="timer-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="timer-modal">
        {/* Header */}
        <div className="timer-header">
          <div className="timer-header-left">
            <Timer size={18} />
            <span>Study Timer</span>
          </div>
          <button className="timer-close" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Mode tabs */}
        <div className="timer-mode-tabs">
          <button
            className={`timer-mode-tab ${mode === "pomodoro" ? "active" : ""}`}
            onClick={() => switchMode("pomodoro")}
          >
            🍅 Pomodoro
          </button>
          <button
            className={`timer-mode-tab ${mode === "custom" ? "active" : ""}`}
            onClick={() => switchMode("custom")}
          >
            ⏱️ Custom
          </button>
        </div>

        {/* Presets or custom input */}
        {mode === "pomodoro" ? (
          <div className="timer-presets">
            {POMODORO_PRESETS.map(p => (
              <button
                key={p.label}
                className={`preset-btn ${preset.label === p.label ? "active" : ""}`}
                onClick={() => applyPreset(p)}
              >
                {p.icon} {p.label}
                <span className="preset-time">{p.study}/{p.break}min</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="custom-input-wrap">
            <label>Duration (minutes)</label>
            <div className="custom-input-row">
              {[15, 25, 30, 45, 60, 90].map(m => (
                <button
                  key={m}
                  className={`custom-preset-btn ${customMinutes === m ? "active" : ""}`}
                  onClick={() => applyCustom(m)}
                >
                  {m}m
                </button>
              ))}
              <input
                type="number"
                value={customMinutes}
                min={1} max={180}
                onChange={e => applyCustom(Math.max(1, parseInt(e.target.value) || 1))}
                className="custom-mins-input"
              />
            </div>
          </div>
        )}

        {/* Subject picker */}
        <div className="subject-picker">
          <label>Studying:</label>
          <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
            <option value="">General / No subject</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
            ))}
          </select>
        </div>

        {/* Phase indicator */}
        <div className="phase-badge" style={{ background: phase === "study" ? "#fdeef1" : "#f0fdf4", color: phaseColor }}>
          {phase === "study" ? "📚 Study Time" : "☕ Break Time"}
        </div>

        {/* Ring timer */}
        <div className="timer-ring-wrap">
          <svg width="200" height="200" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r={R} fill="none" stroke="#f1f5f9" strokeWidth="10" />
            <circle
              cx="100" cy="100" r={R}
              fill="none"
              stroke={phaseColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circ}`}
              transform="rotate(-90 100 100)"
              style={{ transition: "stroke-dasharray 0.8s ease" }}
            />
          </svg>
          <div className="timer-display">
            <span className="timer-time">{timeStr}</span>
            <span className="timer-label">
              {running ? (phase === "study" ? "studying" : "resting") : "ready"}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="timer-controls">
          <button className="timer-btn reset-btn" onClick={reset} title="Reset">
            <RotateCcw size={18} />
          </button>
          <button className="timer-btn play-btn" onClick={start} style={{ background: phaseColor }}>
            {running ? <Pause size={22} fill="white" /> : <Play size={22} fill="white" />}
          </button>
          <div style={{ width: 44 }} /> {/* spacer */}
        </div>

        {/* Today's stats */}
        <div className="timer-today">
          <span className="today-label">Today</span>
          <span className="today-total">
            {totalHours > 0 ? `${totalHours}h ` : ""}{totalMins}m studied
          </span>
          {sessionsToday.length > 0 && (
            <div className="today-sessions">
              {sessionsToday.slice(-5).map((s, i) => (
                <div key={i} className="today-session-dot" title={`${s.duration}min`}
                  style={{ width: Math.max(20, Math.min(60, s.duration)), background: phaseColor }} />
              ))}
            </div>
          )}
        </div>

        {/* Romantic nudge */}
        <p className="timer-love-note">
          "He believes in you. Now go study, babu 📚💕"
        </p>
      </div>
    </div>
  );
}
