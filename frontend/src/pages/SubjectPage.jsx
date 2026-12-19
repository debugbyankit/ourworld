import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import {
  ArrowLeft, ChevronDown, ChevronUp,
  Star, CheckCircle, BookOpen, RefreshCw,
  Bookmark, FileText, HelpCircle
} from "lucide-react";
import "./SubjectPage.css";

const STATUS_CONFIG = {
  done:    { label: "Done ✓",    color: "#22c55e", bg: "#f0fdf4" },
  revisit: { label: "Revisit ↺", color: "#f59e0b", bg: "#fffbeb" },
  reading: { label: "Reading…",  color: "#3b82f6", bg: "#eff6ff" },
};

function TopicRow({ topic, subjectColor, onProgressChange }) {
  const progress = topic.progresses?.[0];
  const isBookmarked = topic.bookmarks?.length > 0;
  const status = progress?.status;

  return (
    <Link
      to={`/study/topic/${topic.id}`}
      className="topic-row"
      style={{ "--sc": subjectColor }}
    >
      <div className="topic-row-left">
        <div className={`topic-status-dot ${status || "none"}`} />
        <div className="topic-info">
          <div className="topic-title-row">
            <span className="topic-title">{topic.title}</span>
            {topic.isImportant && (
              <span className="important-badge">⭐ Exam</span>
            )}
            {isBookmarked && <Bookmark size={12} className="topic-bm-icon" />}
          </div>
          <div className="topic-meta">
            {topic.contents?.length > 0 && (
              <span><FileText size={11} /> {topic.contents.length} notes</span>
            )}
            {topic.questions?.length > 0 && (
              <span><HelpCircle size={11} /> {topic.questions.length} questions</span>
            )}
          </div>
        </div>
      </div>
      <div className="topic-row-right">
        {status && (
          <span
            className="topic-status-pill"
            style={{ color: STATUS_CONFIG[status]?.color, background: STATUS_CONFIG[status]?.bg }}
          >
            {STATUS_CONFIG[status]?.label}
          </span>
        )}
        <ChevronDown size={14} style={{ transform: "rotate(-90deg)", color: "#94a3b8" }} />
      </div>
    </Link>
  );
}

function ChapterSection({ chapter, subjectColor, onProgressChange }) {
  const [open, setOpen] = useState(true);
  const total = chapter.topics.length;
  const done = chapter.topics.filter(t => t.progresses?.[0]?.status === "done").length;

  return (
    <div className="chapter-section">
      <button className="chapter-header" onClick={() => setOpen(o => !o)}>
        <div className="chapter-header-left">
          <div className="chapter-dot" style={{ background: subjectColor }} />
          <div>
            <h3 className="chapter-title">{chapter.title}</h3>
            {chapter.description && (
              <p className="chapter-desc">{chapter.description}</p>
            )}
          </div>
        </div>
        <div className="chapter-header-right">
          <span className="chapter-progress-text" style={{ color: subjectColor }}>
            {done}/{total}
          </span>
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {open && (
        <div className="chapter-topics">
          {chapter.topics.length === 0 ? (
            <p className="no-topics">No topics added yet</p>
          ) : (
            chapter.topics.map(t => (
              <TopicRow
                key={t.id}
                topic={t}
                subjectColor={subjectColor}
                onProgressChange={onProgressChange}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function SubjectPage() {
  const { id } = useParams();
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/study/subjects/${id}`)
      .then(res => setSubject(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="subject-page">
      <Navbar />
      <div className="subject-loading"><div className="spinner-rose" /><p>Loading…</p></div>
    </div>
  );

  if (!subject) return (
    <div className="subject-page"><Navbar />
      <div className="subject-loading"><p>Subject not found</p></div>
    </div>
  );

  const allTopics = subject.chapters.flatMap(c => c.topics);
  const total = allTopics.length;
  const done = allTopics.filter(t => t.progresses?.[0]?.status === "done").length;
  const important = allTopics.filter(t => t.isImportant).length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="subject-page">
      <Navbar />

      {/* Subject header */}
      <div className="subject-hero" style={{ "--sc": subject.color, "--sb": subject.bgColor }}>
        <div className="subject-hero-inner">
          <Link to="/study" className="back-link">
            <ArrowLeft size={18} /> All Subjects
          </Link>
          <div className="subject-hero-content">
            <div className="subject-hero-icon">{subject.icon || "📚"}</div>
            <div>
              <h1 className="subject-hero-name">{subject.name}</h1>
              {subject.code && <p className="subject-hero-code">{subject.code} • AKTU</p>}
              {subject.description && <p className="subject-hero-desc">{subject.description}</p>}
            </div>
          </div>

          {/* Stats bar */}
          <div className="subject-stats">
            <div className="subject-stat-item">
              <BookOpen size={16} />
              <span>{total} Topics</span>
            </div>
            <div className="subject-stat-item">
              <CheckCircle size={16} />
              <span>{done} Done</span>
            </div>
            <div className="subject-stat-item">
              <Star size={16} />
              <span>{important} Important</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="subject-progress-bar-wrap">
            <div className="subject-progress-bar">
              <div
                className="subject-progress-fill"
                style={{ width: `${progress}%`, background: subject.color }}
              />
            </div>
            <span className="subject-progress-pct">{progress}% complete</span>
          </div>
        </div>
      </div>

      {/* Chapters */}
      <div className="subject-content">
        {subject.chapters.length === 0 ? (
          <div className="study-empty">
            <BookOpen size={40} strokeWidth={1} color="#94a3b8" />
            <h3>No chapters yet</h3>
            <p>Your boyfriend is adding content. Check back soon 💕</p>
          </div>
        ) : (
          subject.chapters.map(ch => (
            <ChapterSection
              key={ch.id}
              chapter={ch}
              subjectColor={subject.color}
              onProgressChange={() => {
                api.get(`/study/subjects/${id}`).then(r => setSubject(r.data));
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
