import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import { BookOpen, Clock, Bookmark, ChevronRight, Star, Trophy } from "lucide-react";
import StudyTimer from "../components/StudyTimer";
import "./StudyPage.css";

const DEFAULT_SUBJECTS = [
  { name: "Physics", code: "KAS101", icon: "⚛️", color: "#3b82f6", bgColor: "#eff6ff" },
  { name: "Physics Lab", code: "KAS151", icon: "🔬", color: "#0ea5e9", bgColor: "#f0f9ff" },
  { name: "Mathematics II", code: "KAS203", icon: "∑", color: "#8b5cf6", bgColor: "#f5f3ff" },
  { name: "Electrical Engineering", code: "KEE301", icon: "⚡", color: "#f59e0b", bgColor: "#fffbeb" },
  { name: "Electrical Lab", code: "KEE351", icon: "🔌", color: "#d97706", bgColor: "#fef3c7" },
  { name: "PPS (C Language)", code: "KCS101", icon: "💻", color: "#10b981", bgColor: "#ecfdf5" },
  { name: "PPS Lab", code: "KCS151", icon: "🖥️", color: "#059669", bgColor: "#d1fae5" },
  { name: "EVS", code: "KVE101", icon: "🌿", color: "#22c55e", bgColor: "#f0fdf4" },
  { name: "Engineering Graphics Lab", code: "KME151", icon: "📐", color: "#ec4899", bgColor: "#fdf2f8" },
];

function SubjectCard({ subject }) {
  const ring = subject.progress || 0;
  const circumference = 2 * Math.PI * 20;
  const strokeDash = (ring / 100) * circumference;

  return (
    <Link to={`/study/subject/${subject.id}`} className="subject-card" style={{ "--s-color": subject.color, "--s-bg": subject.bgColor }}>
      <div className="subject-card-top">
        <div className="subject-icon-wrap">
          <span className="subject-icon">{subject.icon || "📚"}</span>
        </div>
        <div className="subject-progress-ring">
          <svg width="50" height="50" viewBox="0 0 50 50">
            <circle cx="25" cy="25" r="20" fill="none" stroke="#e5e7eb" strokeWidth="4" />
            <circle
              cx="25" cy="25" r="20"
              fill="none"
              stroke={subject.color}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${strokeDash} ${circumference}`}
              transform="rotate(-90 25 25)"
              style={{ transition: "stroke-dasharray 0.6s ease" }}
            />
          </svg>
          <span className="ring-percent">{ring}%</span>
        </div>
      </div>

      <h3 className="subject-name">{subject.name}</h3>
      {subject.code && <p className="subject-code">{subject.code}</p>}

      <div className="subject-meta">
        <span><BookOpen size={12} /> {subject.totalTopics || 0} topics</span>
        <span><Star size={12} /> {subject.doneTopics || 0} done</span>
      </div>

      <div className="subject-card-footer">
        <span>Continue studying</span>
        <ChevronRight size={14} />
      </div>
    </Link>
  );
}

export default function StudyPage() {
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState({ sessions: [], weekTotal: 0 });
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTimer, setShowTimer] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get("/study/subjects"),
      api.get("/study/sessions"),
      api.get("/study/bookmarks"),
    ]).then(([s, sess, bm]) => {
      setSubjects(s.data);
      setSessions(sess.data);
      setBookmarks(bm.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const weekHours = Math.floor(sessions.weekTotal / 60);
  const weekMins = sessions.weekTotal % 60;

  return (
    <div className="study-page">
      <Navbar />

      {/* Hero */}
      <div className="study-hero">
        <div className="study-hero-inner">
          <div className="study-hero-left">
            <span className="study-tag">📚 Study Corner</span>
            <h1 className="study-hero-title">Your Academic Hub</h1>
            <p className="study-hero-sub">
              Everything you need for AKTU CSE First Year — all in one place 💕
            </p>
            <div className="study-stats-row">
              <div className="study-stat">
                <Clock size={16} />
                <span>
                  {weekHours > 0 ? `${weekHours}h ` : ""}{weekMins}m this week
                </span>
              </div>
              <div className="study-stat">
                <Bookmark size={16} />
                <span>{bookmarks.length} bookmarks</span>
              </div>
              <div className="study-stat">
                <Trophy size={16} />
                <span>{subjects.filter(s => s.progress === 100).length} subjects mastered</span>
              </div>
            </div>
            <button className="btn btn-primary study-timer-btn" onClick={() => setShowTimer(true)}>
              <Clock size={16} /> Start Study Timer
            </button>
          </div>
          <div className="study-hero-right">
            <div className="study-quote-card">
              <span className="sq-icon">🌸</span>
              <p className="sq-text">
                "She studies like she does everything else with her whole heart. And he watches, quietly proud of every page she turns."
              </p>
              <span className="sq-from">— From him, always 💕</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subjects grid */}
      <div className="study-content">
        {loading ? (
          <div className="study-loading">
            <div className="spinner-rose" />
            <p>Loading your subjects…</p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="study-empty">
            <BookOpen size={48} strokeWidth={1} color="var(--rose-light)" />
            <h3>No subjects yet</h3>
            <p>Your boyfriend is adding content for you. Check back soon 💕</p>
          </div>
        ) : (
          <>
            <h2 className="section-label">Your Subjects</h2>
            <div className="subjects-grid">
              {subjects.map(s => <SubjectCard key={s.id} subject={s} />)}
            </div>
          </>
        )}

        {/* Bookmarks */}
        {bookmarks.length > 0 && (
          <div className="bookmarks-section">
            <h2 className="section-label">
              <Bookmark size={18} /> Bookmarked Topics
            </h2>
            <div className="bookmarks-list">
              {bookmarks.slice(0, 6).map(b => (
                <Link key={b.id} to={`/study/topic/${b.topicId}`} className="bookmark-chip"
                  style={{ "--bc": b.topic?.chapter?.subject?.color || "var(--rose)" }}>
                  <span className="bm-subject">{b.topic?.chapter?.subject?.name}</span>
                  <span className="bm-topic">{b.topic?.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recent sessions */}
        {sessions.sessions.length > 0 && (
          <div className="sessions-section">
            <h2 className="section-label"><Clock size={18} /> Recent Study Sessions</h2>
            <div className="sessions-list">
              {sessions.sessions.slice(0, 5).map(s => (
                <div key={s.id} className="session-row">
                  <span className="session-subject" style={{ color: s.subject?.color || "var(--rose)" }}>
                    {s.subject?.name || "General"}
                  </span>
                  <span className="session-duration">{s.duration} min</span>
                  <span className="session-date">
                    {new Date(s.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showTimer && <StudyTimer subjects={subjects} onClose={() => setShowTimer(false)} />}
    </div>
  );
}
