import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import {
  Heart, Calendar, Settings, Plus, ChevronLeft,
  ChevronRight, Droplets, Smile, Zap, Save, X
} from "lucide-react";
import "./PeriodPage.css";

// ── Constants ─────────────────────────────────────────────────
const FLOW_OPTIONS = [
  { key: "spotting", label: "Spotting", color: "#fecdd3", dot: "#fda4af" },
  { key: "light", label: "Light", color: "#fda4af", dot: "#f43f5e" },
  { key: "medium", label: "Medium", color: "#f43f5e", dot: "#e11d48" },
  { key: "heavy", label: "Heavy", color: "#be123c", dot: "#9f1239" },
];

const MOOD_OPTIONS = [
  { key: "happy", emoji: "😊", label: "Happy" },
  { key: "loved", emoji: "🥰", label: "Loved" },
  { key: "okay", emoji: "😐", label: "Okay" },
  { key: "tired", emoji: "😴", label: "Tired" },
  { key: "irritated", emoji: "😤", label: "Irritated" },
  { key: "anxious", emoji: "😟", label: "Anxious" },
  { key: "sad", emoji: "😢", label: "Sad" },
];

const SYMPTOM_OPTIONS = [
  "Cramps", "Headache", "Bloating", "Back pain",
  "Breast tenderness", "Fatigue", "Nausea", "Acne", "Cravings",
];

const PHASE_COLORS = {
  menstrual: { bg: "#fff0f3", ring: "#f43f5e", text: "#9f1239" },
  follicular: { bg: "#fdf8ee", ring: "#f59e0b", text: "#92400e" },
  ovulation: { bg: "#f0fdf4", ring: "#22c55e", text: "#166534" },
  luteal: { bg: "#fdf4ff", ring: "#a855f7", text: "#7e22ce" },
  unknown: { bg: "var(--rose-pale)", ring: "var(--rose)", text: "var(--rose-dark)" },
};

// Romantic messages per phase — from him
const PHASE_MESSAGES = {
  menstrual: "These days might feel heavy, Dumboo. I wish I could sit beside you, make you tea, and just hold you. You don't have to be okay today. I've got you always 🤍",
  follicular: "You're glowing and you don't even know it. This is you coming back to yourself — and honestly? You were always the most beautiful thing in any room 🌸",
  ovulation: "You're at your absolute best this week, my love. Not that you ever need a reason to shine — you just do, always, effortlessly 🌟",
  luteal: "Your body is working so hard right now. Be gentle with yourself the way you're gentle with everyone else. You deserve that same softness, babu 🌙",
  unknown: "However you're feeling today — I'm thinking of you. Always 💕",
};

// ── Calendar helpers ──────────────────────────────────────────
function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function toDateStr(date) {
  return new Date(date).toISOString().slice(0, 10);
}

// ── Day Log Modal ─────────────────────────────────────────────
function DayLogModal({ date, existing, onSave, onClose }) {
  const [form, setForm] = useState({
    flow: existing?.flow || "",
    mood: existing?.mood || "",
    symptoms: existing?.symptoms ? JSON.parse(existing.symptoms) : [],
    energy: existing?.energy || 3,
    notes: existing?.notes || "",
  });
  const [saving, setSaving] = useState(false);

  const toggleSymptom = (s) => {
    setForm(f => ({
      ...f,
      symptoms: f.symptoms.includes(s)
        ? f.symptoms.filter(x => x !== s)
        : [...f.symptoms, s],
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await onSave(date, form);
      toast.success("Saved 🌸");
      onClose();
    } catch { toast.error("Could not save"); }
    finally { setSaving(false); }
  };

  const dateLabel = new Date(date).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="day-modal">
        <div className="day-modal-header">
          <div>
            <p className="day-modal-subtitle">How are you today?</p>
            <h3 className="day-modal-date">{dateLabel}</h3>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Flow */}
        <div className="modal-section">
          <label className="modal-label"><Droplets size={13} /> Flow</label>
          <div className="flow-options">
            {FLOW_OPTIONS.map(f => (
              <button
                key={f.key}
                className={`flow-btn ${form.flow === f.key ? "active" : ""}`}
                style={form.flow === f.key ? { background: f.color, borderColor: f.dot } : {}}
                onClick={() => setForm(p => ({ ...p, flow: p.flow === f.key ? "" : f.key }))}
              >
                <span className="flow-dot" style={{ background: f.dot }} />
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mood */}
        <div className="modal-section">
          <label className="modal-label"><Smile size={13} /> Mood</label>
          <div className="mood-options">
            {MOOD_OPTIONS.map(m => (
              <button
                key={m.key}
                className={`mood-btn ${form.mood === m.key ? "active" : ""}`}
                onClick={() => setForm(p => ({ ...p, mood: p.mood === m.key ? "" : m.key }))}
              >
                <span>{m.emoji}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Energy */}
        <div className="modal-section">
          <label className="modal-label"><Zap size={13} /> Energy — {form.energy}/5</label>
          <input
            type="range" min={1} max={5} value={form.energy}
            onChange={e => setForm(p => ({ ...p, energy: parseInt(e.target.value) }))}
            className="energy-slider"
          />
          <div className="energy-labels">
            <span>Exhausted</span><span>Full energy</span>
          </div>
        </div>

        {/* Symptoms */}
        <div className="modal-section">
          <label className="modal-label">Symptoms</label>
          <div className="symptom-grid">
            {SYMPTOM_OPTIONS.map(s => (
              <button
                key={s}
                className={`symptom-btn ${form.symptoms.includes(s) ? "active" : ""}`}
                onClick={() => toggleSymptom(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="modal-section">
          <label className="modal-label">Notes</label>
          <textarea
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
            placeholder="How are you really feeling today? 💕"
            rows={3}
            className="notes-input"
          />
        </div>

        <button className="save-day-btn" onClick={save} disabled={saving}>
          <Save size={16} />
          {saving ? "Saving…" : "Save this day"}
        </button>
      </div>
    </div>
  );
}

// ── Settings Modal ────────────────────────────────────────────
function SettingsModal({ settings, onSave, onClose }) {
  const [form, setForm] = useState({
    cycleLength: settings?.cycleLength || 28,
    periodLength: settings?.periodLength || 5,
    lastPeriodStart: settings?.lastPeriodStart
      ? toDateStr(settings.lastPeriodStart)
      : "",
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(form);
      toast.success("Settings saved 🌸");
      onClose();
    } catch { toast.error("Could not save"); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="settings-modal">
        <div className="day-modal-header">
          <h3>Cycle Settings</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-section">
          <label className="modal-label">Average cycle length (days)</label>
          <div className="number-input-row">
            <button onClick={() => setForm(f => ({ ...f, cycleLength: Math.max(21, f.cycleLength - 1) }))}>−</button>
            <span>{form.cycleLength}</span>
            <button onClick={() => setForm(f => ({ ...f, cycleLength: Math.min(35, f.cycleLength + 1) }))}>+</button>
          </div>
          <p className="setting-hint">Most cycles are 21–35 days. Default is 28.</p>
        </div>

        <div className="modal-section">
          <label className="modal-label">Average period length (days)</label>
          <div className="number-input-row">
            <button onClick={() => setForm(f => ({ ...f, periodLength: Math.max(2, f.periodLength - 1) }))}>−</button>
            <span>{form.periodLength}</span>
            <button onClick={() => setForm(f => ({ ...f, periodLength: Math.min(10, f.periodLength + 1) }))}>+</button>
          </div>
        </div>

        <div className="modal-section">
          <label className="modal-label">First day of last period</label>
          <input
            type="date"
            value={form.lastPeriodStart}
            onChange={e => setForm(f => ({ ...f, lastPeriodStart: e.target.value }))}
          />
          <p className="setting-hint">This helps predict your next cycle accurately.</p>
        </div>

        <button className="save-day-btn" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save Settings"}
        </button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function PeriodPage() {
  const { user } = useAuth();
  const [prediction, setPrediction] = useState(null);
  const [settings, setSettings] = useState(null);
  const [days, setDays] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showLogPeriod, setShowLogPeriod] = useState(false);
  const [periodStartDate, setPeriodStartDate] = useState(toDateStr(new Date()));
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      const [predRes, settRes, cycRes] = await Promise.all([
        api.get("/period/predict"),
        api.get("/period/settings"),
        api.get("/period/cycles"),
      ]);
      setPrediction(predRes.data);
      setSettings(settRes.data);
      setCycles(cycRes.data);

      // Fetch days for current month view
      const from = new Date(calYear, calMonth, 1).toISOString();
      const to = new Date(calYear, calMonth + 1, 0).toISOString();
      const dRes = await api.get(`/period/days?from=${from}&to=${to}`);
      setDays(dRes.data);
    } catch { }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [calYear, calMonth]);

  const saveDay = async (date, form) => {
    await api.post("/period/days", { date, ...form });
    const from = new Date(calYear, calMonth, 1).toISOString();
    const to = new Date(calYear, calMonth + 1, 0).toISOString();
    const res = await api.get(`/period/days?from=${from}&to=${to}`);
    setDays(res.data);
  };

  const saveSettings = async (form) => {
    const res = await api.put("/period/settings", form);
    setSettings(res.data);
    const pRes = await api.get("/period/predict");
    setPrediction(pRes.data);
  };

  const logPeriodStart = async () => {
    await api.post("/period/cycles", { startDate: periodStartDate });
    setShowLogPeriod(false);
    fetchAll();
    toast.success("Period logged 🌸");
  };

  // Build calendar data
  const buildCalendar = () => {
    const daysInMonth = getDaysInMonth(calYear, calMonth);
    const firstDay = getFirstDayOfMonth(calYear, calMonth);
    const cycleLen = settings?.cycleLength || 28;
    const periodLen = settings?.periodLength || 5;
    const lastStart = settings?.lastPeriodStart
      ? new Date(settings.lastPeriodStart) : null;

    const cells = [];

    // Empty cells before first day
    for (let i = 0; i < firstDay; i++) cells.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(calYear, calMonth, d);
      const dateStr = toDateStr(date);
      const today = toDateStr(new Date());
      const isToday = dateStr === today;

      // Check if logged
      const log = days.find(day => toDateStr(day.date) === dateStr);

      // Check if in any cycle
      const inCycle = cycles.find(c => {
        const start = new Date(c.startDate);
        const end = c.endDate ? new Date(c.endDate) : null;
        if (end) return date >= start && date <= end;
        // If no end date, assume periodLen days
        const assumed = new Date(start);
        assumed.setDate(assumed.getDate() + periodLen - 1);
        return date >= start && date <= assumed;
      });

      // Predict phase
      let predictedPhase = null;
      if (lastStart) {
        const msSince = date - lastStart;
        const daysSince = Math.floor(msSince / 86400000);
        if (daysSince >= 0) {
          const cycleDay = (daysSince % cycleLen) + 1;

          const ovulationDay = cycleLen - 14;

          if (cycleDay <= periodLen) {
            predictedPhase = "menstrual";
          }
          else if (cycleDay < ovulationDay - 2) {
            predictedPhase = "follicular";
          }
          else if (cycleDay <= ovulationDay + 1) {
            predictedPhase = "ovulation";
          }
          else {
            predictedPhase = "luteal";
          }
        }
      }

      cells.push({
        day: d, dateStr, isToday,
        log, inCycle, predictedPhase,
        flow: log?.flow || (inCycle ? "medium" : null),
      });
    }

    return cells;
  };

  const cells = buildCalendar();
  const monthName = new Date(calYear, calMonth).toLocaleDateString("en-IN", {
    month: "long", year: "numeric",
  });

  const phase = prediction?.phase || "unknown";
  const phaseColors = PHASE_COLORS[phase] || PHASE_COLORS.unknown;
  const selectedDay = selectedDate
    ? days.find(d => toDateStr(d.date) === selectedDate)
    : null;

  if (loading) return (
    <div className="period-page">
      <Navbar />
      <div className="period-loading">
        <div className="period-spinner" />
      </div>
    </div>
  );

  return (
    <div className="period-page">
      <Navbar />

      <div className="period-inner">
        {/* Header */}
        <div className="period-header">
          <div>
            <div className="period-tag">🌸 Cycle Tracker</div>
            <h1 className="period-title">Track your cycle</h1>
            <p className="period-subtitle">
             
            </p>
          </div>
          <div className="period-header-actions">
            <button className="period-settings-btn" onClick={() => setShowSettings(true)}>
              <Settings size={16} /> Settings
            </button>
          </div>
        </div>

        {/* Phase card */}
        {prediction && (
          <div
            className="phase-card"
            style={{ background: phaseColors.bg, borderColor: phaseColors.ring + "40" }}
          >
            <div className="phase-card-left">
              <span className="phase-emoji">{prediction.phaseEmoji}</span>
              <div>
                <p className="phase-label" style={{ color: phaseColors.text }}>
                  {prediction.phaseLabel}
                </p>
                <p className="phase-cycle-day" style={{ color: phaseColors.ring }}>
                  Cycle Day {prediction.cycleDay}
                </p>
              </div>
            </div>
            <div className="phase-card-right">
              {prediction.daysUntilNext > 0 ? (
                <div className="next-period-badge">
                  <span className="npb-num">{prediction.daysUntilNext}</span>
                  <span className="npb-label">days until<br />next cycle</span>
                </div>
              ) : (
                <div className="next-period-badge" style={{ background: "#fff0f3" }}>
                  <span className="npb-num">🌸</span>
                  <span className="npb-label">period<br />expected</span>
                </div>
              )}
            </div>

            {/* Romantic message from him */}
            <div className="phase-love-note">
              <Heart size={12} fill="currentColor" />
              <p>{PHASE_MESSAGES[phase]}</p>
            </div>
          </div>
        )}

        {/* Log period button */}
        {!showLogPeriod ? (
          <button className="log-period-btn" onClick={() => setShowLogPeriod(true)}>
            <Plus size={16} /> Log Period Start
          </button>
        ) : (
          <div className="log-period-form">
            <p>When did your period start?</p>
            <div className="log-period-row">
              <input
                type="date"
                value={periodStartDate}
                onChange={e => setPeriodStartDate(e.target.value)}
              />
              <button className="confirm-period-btn" onClick={logPeriodStart}>
                Confirm 🌸
              </button>
              <button className="cancel-period-btn" onClick={() => setShowLogPeriod(false)}>
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Calendar */}
        <div className="period-calendar">
          <div className="cal-header">
            <button className="cal-nav" onClick={() => {
              if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11); }
              else setCalMonth(m => m - 1);
            }}>
              <ChevronLeft size={18} />
            </button>
            <h2 className="cal-month">{monthName}</h2>
            <button className="cal-nav" onClick={() => {
              if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0); }
              else setCalMonth(m => m + 1);
            }}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="cal-weekdays">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <span key={d} className="cal-weekday">{d}</span>
            ))}
          </div>

          <div className="cal-grid">
            {cells.map((cell, i) => {
              if (!cell) return <div key={`e-${i}`} className="cal-empty" />;

              const phaseColor = cell.predictedPhase
                ? PHASE_COLORS[cell.predictedPhase]
                : null;

              return (
                <button
                  key={cell.dateStr}
                  className={[
                    "cal-day",
                    cell.isToday ? "today" : "",
                    cell.inCycle ? "in-cycle" : "",
                    cell.log ? "has-log" : "",
                    selectedDate === cell.dateStr ? "selected" : "",
                  ].join(" ")}
                  style={phaseColor ? { "--phase-ring": phaseColor.ring } : {}}
                  onClick={() => setSelectedDate(
                    selectedDate === cell.dateStr ? null : cell.dateStr
                  )}
                >
                  <span className="cal-day-num">{cell.day}</span>
                  {cell.flow && (
                    <span
                      className="cal-flow-dot"
                      style={{
                        background: FLOW_OPTIONS.find(f => f.key === cell.flow)?.dot || "#f43f5e"
                      }}
                    />
                  )}
                  {cell.log?.mood && (
                    <span className="cal-mood-emoji">
                      {MOOD_OPTIONS.find(m => m.key === cell.log.mood)?.emoji}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="cal-legend">
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#f43f5e" }} /> Period
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#f59e0b" }} /> Follicular
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#22c55e" }} /> Ovulation
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: "#a855f7" }} /> Luteal
            </span>
          </div>
        </div>

        {/* Log today button */}
        <button
          className="log-today-btn"
          onClick={() => setSelectedDate(toDateStr(new Date()))}
        >
          <Plus size={16} /> Log Today
        </button>

        {/* Recent cycle history */}
        {cycles.length > 0 && (
          <div className="cycles-history">
            <h3 className="cycles-title">Recent Cycles</h3>
            <div className="cycles-list">
              {cycles.slice(0, 6).map(c => {
                const start = new Date(c.startDate);
                const end = c.endDate ? new Date(c.endDate) : null;
                const len = end
                  ? Math.round((end - start) / 86400000) + 1
                  : settings?.periodLength || "?";
                return (
                  <div key={c.id} className="cycle-row">
                    <span className="cycle-dot">🌸</span>
                    <span className="cycle-date">
                      {start.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    <span className="cycle-len">{len} days</span>
                    {c.notes && <span className="cycle-note">{c.notes}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedDate && (
        <DayLogModal
          date={selectedDate}
          existing={selectedDay}
          onSave={saveDay}
          onClose={() => setSelectedDate(null)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={saveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}