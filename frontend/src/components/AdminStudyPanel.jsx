import { useState, useEffect } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";
import {
  Plus, Trash2, Edit2, Check, X, ChevronDown, ChevronRight,
  BookOpen, FileText, HelpCircle, Star, Heart, Save,
  GripVertical, Eye, EyeOff
} from "lucide-react";
import "./AdminStudyPanel.css";

// ─── Reusable inline edit input ───────────────────────────────
function InlineEdit({ value, onSave, placeholder, multiline = false }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value || "");

  const save = () => {
    onSave(val);
    setEditing(false);
  };

  if (!editing) {
    return (
      <span
        className="inline-edit-display"
        onClick={() => setEditing(true)}
        title="Click to edit"
      >
        {value || <span className="ie-placeholder">{placeholder}</span>}
        <Edit2 size={11} className="ie-icon" />
      </span>
    );
  }

  return (
    <div className="inline-edit-active">
      {multiline ? (
        <textarea
          value={val}
          onChange={e => setVal(e.target.value)}
          autoFocus
          rows={3}
          className="ie-input ie-textarea"
        />
      ) : (
        <input
          value={val}
          onChange={e => setVal(e.target.value)}
          autoFocus
          className="ie-input"
          onKeyDown={e => { if (e.key === "Enter") save(); if (e.key === "Escape") setEditing(false); }}
        />
      )}
      <div className="ie-actions">
        <button className="ie-btn save" onClick={save}><Check size={13} /></button>
        <button className="ie-btn cancel" onClick={() => setEditing(false)}><X size={13} /></button>
      </div>
    </div>
  );
}

// ─── Question form ────────────────────────────────────────────
function QuestionForm({ topicId, onAdded, onCancel }) {
  const [form, setForm] = useState({
    type: "mcq", question: "", answer: "",
    explanation: "", marks: 2,
    opt0: "", opt1: "", opt2: "", opt3: "",
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.question || !form.answer) return toast.error("Question and answer required");
    setSaving(true);
    try {
      const options = form.type === "mcq"
        ? [form.opt0, form.opt1, form.opt2, form.opt3].filter(Boolean)
        : null;
      const res = await api.post(`/study/topics/${topicId}/questions`, {
        type: form.type,
        question: form.question,
        answer: form.answer,
        explanation: form.explanation,
        marks: form.marks,
        options,
      });
      onAdded(res.data);
      toast.success("Question added ✓");
    } catch { toast.error("Error"); }
    finally { setSaving(false); }
  };

  return (
    <form className="q-form" onSubmit={submit}>
      <div className="q-form-row">
        <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
          <option value="mcq">MCQ</option>
          <option value="long">Long Answer</option>
        </select>
        <input
          type="number" value={form.marks} min={1} max={20}
          onChange={e => setForm(f => ({ ...f, marks: parseInt(e.target.value) }))}
          className="marks-input" placeholder="Marks"
        />
      </div>

      <textarea
        value={form.question}
        onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
        placeholder="Question text…" rows={2} required
      />

      {form.type === "mcq" && (
        <div className="q-options-form">
          {[0, 1, 2, 3].map(i => (
            <input
              key={i}
              value={form[`opt${i}`]}
              onChange={e => setForm(f => ({ ...f, [`opt${i}`]: e.target.value }))}
              placeholder={`Option ${String.fromCharCode(65 + i)}`}
            />
          ))}
        </div>
      )}

      <input
        value={form.answer}
        onChange={e => setForm(f => ({ ...f, answer: e.target.value }))}
        placeholder={form.type === "mcq" ? "Correct answer (e.g. A or the option text)" : "Model answer…"}
        required
      />
      <textarea
        value={form.explanation}
        onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
        placeholder="Explanation (optional)…" rows={2}
      />

      <div className="q-form-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Add Question"}
        </button>
      </div>
    </form>
  );
}

// ─── Content form ─────────────────────────────────────────────
function ContentForm({ topicId, onAdded, onCancel }) {
  const [form, setForm] = useState({ type: "notes", title: "", body: "", fileUrl: "" });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post(`/study/topics/${topicId}/content`, form);
      onAdded(res.data);
      toast.success("Content added ✓");
    } catch { toast.error("Error"); }
    finally { setSaving(false); }
  };

  return (
    <form className="content-form" onSubmit={submit}>
      <div className="content-form-row">
        <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
          <option value="notes">📝 Typed Notes</option>
          <option value="pdf">📄 PDF / File URL</option>
        </select>
        <input
          value={form.title}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
          placeholder="Content title" required
        />
      </div>

      {form.type === "notes" ? (
        <textarea
          value={form.body}
          onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
          placeholder="Paste or type notes here… (supports plain text)"
          rows={8} required
        />
      ) : (
        <>
          <input
            value={form.fileUrl}
            onChange={e => setForm(f => ({ ...f, fileUrl: e.target.value }))}
            placeholder="Paste GitHub raw URL or any direct PDF/file link"
            required
          />
          <p className="content-hint">
            💡 GitHub raw URL format: <code>https://raw.githubusercontent.com/user/repo/main/file.pdf</code>
            <br />Or use media.githubusercontent.com links directly
          </p>
        </>
      )}

      <div className="q-form-footer">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Add Content"}
        </button>
      </div>
    </form>
  );
}

// ─── Topic row (expandable) ───────────────────────────────────
function TopicItem({ topic, subjectColor, onDelete, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [contents, setContents] = useState(topic.contents || []);
  const [questions, setQuestions] = useState(topic.questions || []);
  const [showContentForm, setShowContentForm] = useState(false);
  const [showQForm, setShowQForm] = useState(false);

  const updateTopic = async (field, value) => {
    try {
      const res = await api.put(`/study/topics/${topic.id}`, { ...topic, [field]: value });
      onUpdate(res.data);
    } catch { toast.error("Update failed"); }
  };

  const deleteContent = async (id) => {
    if (!confirm("Delete this content?")) return;
    await api.delete(`/study/content/${id}`);
    setContents(prev => prev.filter(c => c.id !== id));
    toast.success("Deleted");
  };

  const deleteQuestion = async (id) => {
    if (!confirm("Delete this question?")) return;
    await api.delete(`/study/questions/${id}`);
    setQuestions(prev => prev.filter(q => q.id !== id));
    toast.success("Deleted");
  };

  return (
    <div className="topic-item">
      <div className="topic-item-header" onClick={() => setOpen(o => !o)}>
        <div className="topic-item-left">
          <div className="topic-color-dot" style={{ background: subjectColor }} />
          <div className="topic-item-info">
            <InlineEdit
              value={topic.title}
              onSave={v => updateTopic("title", v)}
              placeholder="Topic title"
            />
            <div className="topic-item-meta">
              <span>{contents.length} content</span>
              <span>•</span>
              <span>{questions.length} questions</span>
            </div>
          </div>
        </div>
        <div className="topic-item-right" onClick={e => e.stopPropagation()}>
          <button
            className={`icon-flag-btn ${topic.isImportant ? "flagged" : ""}`}
            onClick={() => updateTopic("isImportant", !topic.isImportant)}
            title="Toggle exam important"
          >
            <Star size={14} fill={topic.isImportant ? "currentColor" : "none"} />
          </button>
          <button
            className="icon-del-btn"
            onClick={() => onDelete(topic.id)}
            title="Delete topic"
          >
            <Trash2 size={13} />
          </button>
          {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </div>
      </div>

      {open && (
        <div className="topic-item-body">
          {/* Romantic note */}
          <div className="romantic-note-field">
            <label><Heart size={12} /> Romantic note (unlocks when she marks Done)</label>
            <InlineEdit
              value={topic.romanticNote}
              onSave={v => updateTopic("romanticNote", v)}
              placeholder="Write a sweet note for her… (optional)"
              multiline
            />
          </div>

          {/* Contents */}
          <div className="topic-section">
            <div className="topic-section-header">
              <span><FileText size={13} /> Study Material ({contents.length})</span>
              <button className="add-mini-btn" onClick={() => setShowContentForm(s => !s)}>
                <Plus size={12} /> Add
              </button>
            </div>
            {showContentForm && (
              <ContentForm
                topicId={topic.id}
                onAdded={c => { setContents(prev => [...prev, c]); setShowContentForm(false); }}
                onCancel={() => setShowContentForm(false)}
              />
            )}
            {contents.map(c => (
              <div key={c.id} className="content-row">
                <span className="content-type-badge">{c.type === "pdf" ? "📄" : "📝"}</span>
                <span className="content-title">{c.title}</span>
                {c.fileUrl && (
                  <a href={c.fileUrl} target="_blank" rel="noopener" className="content-preview-link">
                    <Eye size={12} /> Preview
                  </a>
                )}
                <button className="icon-del-btn sm" onClick={() => deleteContent(c.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>

          {/* Questions */}
          <div className="topic-section">
            <div className="topic-section-header">
              <span><HelpCircle size={13} /> Practice Questions ({questions.length})</span>
              <button className="add-mini-btn" onClick={() => setShowQForm(s => !s)}>
                <Plus size={12} /> Add
              </button>
            </div>
            {showQForm && (
              <QuestionForm
                topicId={topic.id}
                onAdded={q => { setQuestions(prev => [...prev, q]); setShowQForm(false); }}
                onCancel={() => setShowQForm(false)}
              />
            )}
            {questions.map((q, i) => (
              <div key={q.id} className="question-row">
                <span className={`q-type-sm ${q.type}`}>{q.type.toUpperCase()}</span>
                <span className="q-text-sm">Q{i + 1}: {q.question.slice(0, 70)}{q.question.length > 70 ? "…" : ""}</span>
                <span className="q-marks-sm">{q.marks}m</span>
                <button className="icon-del-btn sm" onClick={() => deleteQuestion(q.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Chapter section ──────────────────────────────────────────
function ChapterSection({ chapter, subjectColor, onDelete, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [topics, setTopics] = useState(chapter.topics || []);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");

  const addTopic = async () => {
    if (!newTopicTitle.trim()) return;
    try {
      const res = await api.post(`/study/chapters/${chapter.id}/topics`, { title: newTopicTitle });
      setTopics(prev => [...prev, { ...res.data, contents: [], questions: [] }]);
      setNewTopicTitle("");
      setShowTopicForm(false);
      toast.success("Topic added ✓");
    } catch { toast.error("Error"); }
  };

  const deleteTopic = async (id) => {
    if (!confirm("Delete this topic and all its content?")) return;
    await api.delete(`/study/topics/${id}`);
    setTopics(prev => prev.filter(t => t.id !== id));
    toast.success("Deleted");
  };

  const updateTopic = (updated) => {
    setTopics(prev => prev.map(t => t.id === updated.id ? { ...t, ...updated } : t));
  };

  return (
    <div className="chapter-item">
      <div className="chapter-item-header">
        <button className="chapter-toggle" onClick={() => setOpen(o => !o)}>
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <div className="chapter-item-title">
          <InlineEdit
            value={chapter.title}
            onSave={v => { api.put(`/study/chapters/${chapter.id}`, { title: v }); onUpdate({ ...chapter, title: v }); }}
            placeholder="Chapter title"
          />
          <span className="chapter-topic-count">{topics.length} topics</span>
        </div>
        <button
          className="icon-del-btn"
          onClick={() => { if (confirm("Delete chapter and all topics?")) onDelete(chapter.id); }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {open && (
        <div className="chapter-item-body">
          {topics.map(t => (
            <TopicItem
              key={t.id}
              topic={t}
              subjectColor={subjectColor}
              onDelete={deleteTopic}
              onUpdate={updateTopic}
            />
          ))}

          {showTopicForm ? (
            <div className="add-topic-form">
              <input
                value={newTopicTitle}
                onChange={e => setNewTopicTitle(e.target.value)}
                placeholder="Topic title…"
                autoFocus
                onKeyDown={e => { if (e.key === "Enter") addTopic(); if (e.key === "Escape") setShowTopicForm(false); }}
              />
              <button className="btn btn-primary" onClick={addTopic}>Add</button>
              <button className="btn btn-ghost" onClick={() => setShowTopicForm(false)}>Cancel</button>
            </div>
          ) : (
            <button className="add-topic-btn" onClick={() => setShowTopicForm(true)}>
              <Plus size={13} /> Add Topic
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Admin Study Panel ───────────────────────────────────
export default function AdminStudyPanel() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [showChapterForm, setShowChapterForm] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [subjectForm, setSubjectForm] = useState({
    name: "", code: "", description: "", icon: "📚",
    color: "#3b82f6", bgColor: "#eff6ff", order: 0,
  });

  const SUBJECT_COLORS = [
    { color: "#3b82f6", bg: "#eff6ff",  label: "Blue" },
    { color: "#8b5cf6", bg: "#f5f3ff",  label: "Purple" },
    { color: "#f59e0b", bg: "#fffbeb",  label: "Amber" },
    { color: "#10b981", bg: "#ecfdf5",  label: "Green" },
    { color: "#ec4899", bg: "#fdf2f8",  label: "Pink" },
    { color: "#e8647a", bg: "#fdeef1",  label: "Rose" },
    { color: "#0ea5e9", bg: "#f0f9ff",  label: "Sky" },
    { color: "#6366f1", bg: "#eef2ff",  label: "Indigo" },
  ];

  useEffect(() => {
    api.get("/study/subjects").then(r => setSubjects(r.data)).catch(() => {});
  }, []);

  const loadChapters = async (subjectId) => {
    const res = await api.get(`/study/subjects/${subjectId}`);
    setChapters(res.data.chapters || []);
    setSelectedSubject(res.data);
  };

  const addSubject = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/study/subjects", subjectForm);
      setSubjects(prev => [...prev, res.data]);
      setShowSubjectForm(false);
      setSubjectForm({ name: "", code: "", description: "", icon: "📚", color: "#3b82f6", bgColor: "#eff6ff", order: 0 });
      toast.success("Subject added ✓");
    } catch { toast.error("Error"); }
  };

  const deleteSubject = async (id) => {
    if (!confirm("Delete this subject and ALL its content? This cannot be undone.")) return;
    await api.delete(`/study/subjects/${id}`);
    setSubjects(prev => prev.filter(s => s.id !== id));
    if (selectedSubject?.id === id) { setSelectedSubject(null); setChapters([]); }
    toast.success("Subject deleted");
  };

  const addChapter = async () => {
    if (!newChapterTitle.trim() || !selectedSubject) return;
    try {
      const res = await api.post(`/study/subjects/${selectedSubject.id}/chapters`, { title: newChapterTitle });
      setChapters(prev => [...prev, { ...res.data, topics: [] }]);
      setNewChapterTitle("");
      setShowChapterForm(false);
      toast.success("Chapter added ✓");
    } catch { toast.error("Error"); }
  };

  const deleteChapter = async (id) => {
    await api.delete(`/study/chapters/${id}`);
    setChapters(prev => prev.filter(c => c.id !== id));
    toast.success("Chapter deleted");
  };

  return (
    <div className="admin-study-panel">
      {/* Left — subject list */}
      <div className="study-panel-left">
        <div className="study-panel-header">
          <h3>Subjects</h3>
          <button className="add-subject-btn" onClick={() => setShowSubjectForm(s => !s)}>
            <Plus size={15} /> Add
          </button>
        </div>

        {showSubjectForm && (
          <form className="subject-form" onSubmit={addSubject}>
            <div className="sf-row">
              <input
                value={subjectForm.icon}
                onChange={e => setSubjectForm(f => ({ ...f, icon: e.target.value }))}
                placeholder="Icon" className="sf-icon-input"
              />
              <input
                value={subjectForm.name}
                onChange={e => setSubjectForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Subject name *" required className="sf-name-input"
              />
            </div>
            <input
              value={subjectForm.code}
              onChange={e => setSubjectForm(f => ({ ...f, code: e.target.value }))}
              placeholder="Subject code (e.g. KAS101)"
            />
            <textarea
              value={subjectForm.description}
              onChange={e => setSubjectForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Short description (optional)" rows={2}
            />
            <div className="sf-colors">
              <label>Color theme:</label>
              <div className="sf-color-row">
                {SUBJECT_COLORS.map(c => (
                  <button
                    key={c.color}
                    type="button"
                    className={`sf-color-dot ${subjectForm.color === c.color ? "selected" : ""}`}
                    style={{ background: c.color }}
                    onClick={() => setSubjectForm(f => ({ ...f, color: c.color, bgColor: c.bg }))}
                    title={c.label}
                  />
                ))}
              </div>
            </div>
            <input
              type="number"
              value={subjectForm.order}
              onChange={e => setSubjectForm(f => ({ ...f, order: parseInt(e.target.value) }))}
              placeholder="Display order (0, 1, 2…)"
            />
            <div className="sf-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowSubjectForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Subject</button>
            </div>
          </form>
        )}

        <div className="subject-list">
          {subjects.length === 0 && (
            <p className="empty-hint">No subjects yet. Add your first one!</p>
          )}
          {subjects.map(s => (
            <div
              key={s.id}
              className={`subject-list-item ${selectedSubject?.id === s.id ? "active" : ""}`}
              style={{ "--sl-color": s.color }}
              onClick={() => loadChapters(s.id)}
            >
              <span className="sl-icon">{s.icon || "📚"}</span>
              <div className="sl-info">
                <span className="sl-name">{s.name}</span>
                {s.code && <span className="sl-code">{s.code}</span>}
              </div>
              <button
                className="icon-del-btn sm"
                onClick={e => { e.stopPropagation(); deleteSubject(s.id); }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Right — chapters and content */}
      <div className="study-panel-right">
        {!selectedSubject ? (
          <div className="study-panel-empty">
            <BookOpen size={40} strokeWidth={1} color="#cbd5e1" />
            <p>Select a subject to manage its content</p>
          </div>
        ) : (
          <>
            <div className="study-panel-right-header">
              <div className="spr-title-row">
                <span style={{ fontSize: "1.5rem" }}>{selectedSubject.icon}</span>
                <div>
                  <h3>{selectedSubject.name}</h3>
                  {selectedSubject.code && <span className="spr-code">{selectedSubject.code}</span>}
                </div>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setShowChapterForm(s => !s)}
              >
                <Plus size={15} /> Add Chapter
              </button>
            </div>

            {showChapterForm && (
              <div className="add-chapter-form">
                <input
                  value={newChapterTitle}
                  onChange={e => setNewChapterTitle(e.target.value)}
                  placeholder="Chapter title…"
                  autoFocus
                  onKeyDown={e => { if (e.key === "Enter") addChapter(); if (e.key === "Escape") setShowChapterForm(false); }}
                />
                <button className="btn btn-primary" onClick={addChapter}>Add Chapter</button>
                <button className="btn btn-ghost" onClick={() => setShowChapterForm(false)}>Cancel</button>
              </div>
            )}

            <div className="chapters-list">
              {chapters.length === 0 ? (
                <div className="no-chapters">
                  <p>No chapters yet. Click "Add Chapter" to start.</p>
                </div>
              ) : (
                chapters.map(ch => (
                  <ChapterSection
                    key={ch.id}
                    chapter={ch}
                    subjectColor={selectedSubject.color}
                    onDelete={deleteChapter}
                    onUpdate={updated => setChapters(prev => prev.map(c => c.id === updated.id ? { ...c, ...updated } : c))}
                  />
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
