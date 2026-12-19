import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import {
  ArrowLeft, Bookmark, BookmarkCheck, Star,
  CheckCircle, RefreshCw, BookOpen, ChevronDown,
  ChevronUp, Eye, EyeOff, FileText, HelpCircle,
  Heart, Highlighter, Trash2
} from "lucide-react";
import "./TopicPage.css";

const HIGHLIGHT_COLORS = [
  { name: "yellow", value: "#fde68a" },
  { name: "pink",   value: "#fbcfe8" },
  { name: "green",  value: "#bbf7d0" },
  { name: "blue",   value: "#bfdbfe" },
];

// ─── PDF Viewer ───────────────────────────────────────────────
function PDFViewer({ url, title }) {
  return (
    <div className="pdf-viewer">
      <div className="pdf-header">
        <FileText size={16} />
        <span>{title}</span>
        <a href={url} target="_blank" rel="noopener" className="pdf-open-btn">
          Open in new tab ↗
        </a>
      </div>
      <iframe
        src={url}
        title={title}
        className="pdf-frame"
        allow="fullscreen"
      />
    </div>
  );
}

// ─── Notes viewer with highlight support ─────────────────────
function NotesViewer({ content, highlights, onAddHighlight, onDeleteHighlight }) {
  const bodyRef = useRef(null);
  const [selectedColor, setSelectedColor] = useState("#fde68a");

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;
    const selectedText = selection.toString().trim();
    if (selectedText.length < 2) return;
    onAddHighlight(content.id, selectedText, selectedColor);
    selection.removeAllRanges();
  };

  // Apply highlights to text
  const applyHighlights = (text) => {
    if (!highlights || highlights.length === 0) return text;
    let result = text;
    highlights.forEach(h => {
      const escaped = h.selectedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(
        new RegExp(escaped, 'g'),
        `<mark style="background:${h.color};border-radius:3px;padding:1px 2px" data-hid="${h.id}">${h.selectedText}</mark>`
      );
    });
    return result;
  };

  return (
    <div className="notes-viewer">
      <div className="notes-header">
        <div className="notes-title-row">
          <FileText size={15} />
          <span>{content.title}</span>
        </div>
        <div className="highlight-toolbar">
          <Highlighter size={13} />
          {HIGHLIGHT_COLORS.map(c => (
            <button
              key={c.name}
              className={`hl-color-btn ${selectedColor === c.value ? "active" : ""}`}
              style={{ background: c.value }}
              onClick={() => setSelectedColor(c.value)}
              title={`Highlight ${c.name}`}
            />
          ))}
          <span className="hl-hint">Select text to highlight</span>
        </div>
      </div>

      <div
        ref={bodyRef}
        className="notes-body"
        onMouseUp={handleMouseUp}
        dangerouslySetInnerHTML={{ __html: applyHighlights(content.body || "") }}
      />

      {highlights.length > 0 && (
        <div className="highlights-list">
          <p className="hl-list-title">Your highlights</p>
          {highlights.map(h => (
            <div key={h.id} className="hl-chip" style={{ borderLeft: `3px solid ${h.color}` }}>
              <span>"{h.selectedText}"</span>
              <button onClick={() => onDeleteHighlight(h.id)} className="hl-del">
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Practice Questions ───────────────────────────────────────
function QuestionCard({ q, index }) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [selected, setSelected] = useState(null);
  const options = q.options ? JSON.parse(q.options) : null;

  return (
    <div className={`question-card ${q.type}`}>
      <div className="q-header">
        <span className="q-number">Q{index + 1}</span>
        <span className={`q-type-badge ${q.type}`}>
          {q.type === "mcq" ? "MCQ" : "Long Answer"}
        </span>
        {q.marks && <span className="q-marks">{q.marks} marks</span>}
      </div>

      <p className="q-text">{q.question}</p>

      {/* MCQ options */}
      {options && (
        <div className="q-options">
          {options.map((opt, i) => {
            const letter = String.fromCharCode(65 + i);
            const isCorrect = showAnswer && (opt === q.answer || letter === q.answer);
            const isWrong = showAnswer && selected === i && !isCorrect;
            return (
              <button
                key={i}
                className={`q-option ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""} ${selected === i ? "selected" : ""}`}
                onClick={() => setSelected(i)}
              >
                <span className="q-opt-letter">{letter}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Show/hide answer */}
      <button
        className="q-toggle-ans"
        onClick={() => setShowAnswer(s => !s)}
      >
        {showAnswer ? <EyeOff size={14} /> : <Eye size={14} />}
        {showAnswer ? "Hide Answer" : "Show Answer"}
      </button>

      {showAnswer && (
        <div className="q-answer">
          <p className="q-ans-label">Answer:</p>
          <p className="q-ans-text">{q.answer}</p>
          {q.explanation && (
            <>
              <p className="q-ans-label" style={{ marginTop: 10 }}>Explanation:</p>
              <p className="q-ans-text">{q.explanation}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Romantic note reveal ─────────────────────────────────────
function RomanticNote({ note }) {
  const [revealed, setRevealed] = useState(false);

  if (!note) return null;

  return (
    <div className="romantic-note-wrap">
      {!revealed ? (
        <button className="romantic-note-seal" onClick={() => setRevealed(true)}>
          <Heart size={22} fill="currentColor" />
          <span>He left something for you here 💕</span>
          <span className="rn-tap">Tap to read</span>
        </button>
      ) : (
        <div className="romantic-note-open">
          <div className="rn-header">
            <Heart size={16} fill="currentColor" />
            <span>A note from him</span>
          </div>
          <p className="rn-text">{note}</p>
          <span className="rn-sig">— Always yours 💕</span>
        </div>
      )}
    </div>
  );
}

// ─── Main Topic Page ──────────────────────────────────────────
export default function TopicPage() {
  const { id } = useParams();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [highlights, setHighlights] = useState([]);
  const [activeTab, setActiveTab] = useState("content"); // content | questions
  const [showQs, setShowQs] = useState(false);

  useEffect(() => {
    api.get(`/study/topics/${id}`)
      .then(res => {
        setTopic(res.data);
        setHighlights(res.data.highlights || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const progress = topic?.progresses?.[0];
  const isBookmarked = topic?.bookmarks?.length > 0;
  const subjectColor = topic?.chapter?.subject?.color || "var(--rose)";

  const toggleBookmark = async () => {
    const res = await api.post(`/study/topics/${id}/bookmark`);
    setTopic(t => ({
      ...t,
      bookmarks: res.data.bookmarked ? [{ id: "bm" }] : [],
    }));
  };

  const setProgress = async (status) => {
    if (progress?.status === status) {
      await api.delete(`/study/topics/${id}/progress`);
      setTopic(t => ({ ...t, progresses: [] }));
    } else {
      const res = await api.post(`/study/topics/${id}/progress`, { status });
      setTopic(t => ({ ...t, progresses: [res.data] }));
    }
  };

  const addHighlight = async (contentId, selectedText, color) => {
    try {
      const res = await api.post("/study/highlights", { contentId, topicId: id, selectedText, color });
      setHighlights(prev => [...prev, res.data]);
    } catch {}
  };

  const deleteHighlight = async (hlId) => {
    await api.delete(`/study/highlights/${hlId}`);
    setHighlights(prev => prev.filter(h => h.id !== hlId));
  };

  if (loading) return (
    <div className="topic-page"><Navbar />
      <div className="topic-loading"><div className="spinner-rose" /></div>
    </div>
  );

  if (!topic) return (
    <div className="topic-page"><Navbar />
      <div className="topic-loading"><p>Topic not found</p></div>
    </div>
  );

  const subject = topic.chapter?.subject;

  return (
    <div className="topic-page">
      <Navbar />

      {/* Top bar */}
      <div className="topic-topbar" style={{ "--sc": subjectColor, "--sb": subject?.bgColor || "#fdeef1" }}>
        <div className="topic-topbar-inner">
          <Link to={`/study/subject/${subject?.id}`} className="back-link">
            <ArrowLeft size={16} /> {subject?.name}
          </Link>

          <div className="topic-topbar-content">
            <div className="topic-topbar-left">
              <div className="topic-breadcrumb">
                {subject?.icon} {topic.chapter?.title}
              </div>
              <h1 className="topic-title-main">{topic.title}</h1>
              {topic.isImportant && (
                <span className="important-badge-lg">⭐ Important for Exam</span>
              )}
            </div>

            <div className="topic-topbar-actions">
              {/* Bookmark */}
              <button
                className={`topic-action-btn ${isBookmarked ? "active" : ""}`}
                onClick={toggleBookmark}
                title={isBookmarked ? "Remove bookmark" : "Bookmark"}
                style={{ "--ab": subjectColor }}
              >
                {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
              </button>
            </div>
          </div>

          {/* Progress buttons */}
          <div className="progress-row">
            <span className="progress-label">Mark as:</span>
            <button
              className={`prog-btn ${progress?.status === "reading" ? "active reading" : ""}`}
              onClick={() => setProgress("reading")}
            >
              <BookOpen size={13} /> Reading
            </button>
            <button
              className={`prog-btn ${progress?.status === "revisit" ? "active revisit" : ""}`}
              onClick={() => setProgress("revisit")}
            >
              <RefreshCw size={13} /> Revisit
            </button>
            <button
              className={`prog-btn ${progress?.status === "done" ? "active done" : ""}`}
              onClick={() => setProgress("done")}
            >
              <CheckCircle size={13} /> Done ✓
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="topic-tabs">
        <button
          className={`topic-tab ${activeTab === "content" ? "active" : ""}`}
          onClick={() => setActiveTab("content")}
          style={{ "--sc": subjectColor }}
        >
          <FileText size={15} /> Study Material
          <span className="tab-count">{topic.contents?.length || 0}</span>
        </button>
        <button
          className={`topic-tab ${activeTab === "questions" ? "active" : ""}`}
          onClick={() => setActiveTab("questions")}
          style={{ "--sc": subjectColor }}
        >
          <HelpCircle size={15} /> Practice Questions
          <span className="tab-count">{topic.questions?.length || 0}</span>
        </button>
      </div>

      {/* Content */}
      <div className="topic-body">

        {activeTab === "content" && (
          <div className="topic-content-tab">
            {topic.contents?.length === 0 ? (
              <div className="topic-empty">
                <FileText size={40} strokeWidth={1} color="#94a3b8" />
                <p>Study material coming soon 💕</p>
              </div>
            ) : (
              topic.contents.map(c => (
                <div key={c.id} className="content-block">
                  {c.type === "pdf" ? (
                    <PDFViewer url={c.fileUrl} title={c.title} />
                  ) : (
                    <NotesViewer
                      content={c}
                      highlights={highlights.filter(h => h.contentId === c.id)}
                      onAddHighlight={addHighlight}
                      onDeleteHighlight={deleteHighlight}
                    />
                  )}
                </div>
              ))
            )}

            {/* Romantic note — shows after content */}
            {topic.romanticNote && progress?.status === "done" && (
              <RomanticNote note={topic.romanticNote} />
            )}

            {/* Nudge if not done yet */}
            {topic.romanticNote && progress?.status !== "done" && (
              <div className="note-nudge">
                <Heart size={14} /> Mark this topic as Done to unlock a note from him 💕
              </div>
            )}
          </div>
        )}

        {activeTab === "questions" && (
          <div className="topic-questions-tab">
            {topic.questions?.length === 0 ? (
              <div className="topic-empty">
                <HelpCircle size={40} strokeWidth={1} color="#94a3b8" />
                <p>Practice questions coming soon 💕</p>
              </div>
            ) : (
              <>
                <div className="q-summary">
                  <span>{topic.questions.filter(q => q.type === "mcq").length} MCQ</span>
                  <span>•</span>
                  <span>{topic.questions.filter(q => q.type === "long").length} Long Answer</span>
                  <span>•</span>
                  <span>{topic.questions.reduce((s, q) => s + (q.marks || 2), 0)} total marks</span>
                </div>
                <div className="questions-list">
                  {topic.questions.map((q, i) => (
                    <QuestionCard key={q.id} q={q} index={i} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
