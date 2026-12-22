import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";
import { loadContent } from "../hooks/useContent";

const uid = () => Math.random().toString(36).slice(2, 9);

// To make something else editable, add a section here AND its key to
// LIST_KEYS / OBJECT_KEYS in backend/src/routes/content.js.
const SECTIONS = [
  {
    key: "siteConfig",
    title: "Site text and look",
    help: "Wording on the login page and how the wallpaper behaves.",
    object: true,
    fields: [
      { name: "herName", label: "Her name (used in greetings)", placeholder: "Mina" },
      { name: "loginTitle", label: "Login headline", placeholder: "Hey, you." },
      { name: "loginSubtitle", label: "Login sub-line", placeholder: "Answer these, and the door opens." },
      { name: "buttonText", label: "Login button", placeholder: "Come in" },
      { name: "wallpaperMode", label: "Wallpaper", type: "select", options: ["random", "first"] },
      { name: "overlay", label: "Darkness over the wallpaper (0 to 0.85)", type: "number", step: 0.05, min: 0, max: 0.85, placeholder: "0.35" },
    ],
  },
  {
    key: "loginQuestions",
    title: "Login questions",
    help: "She has to answer every question correctly. Capital letters and extra spaces are ignored. For a date, use type “date”: slashes and dashes are ignored, so 13/11/2023 and 13112023 both work. If you delete them all, the old name and date from the server settings are used.",
    blank: () => ({ id: uid(), question: "", answer: "", type: "text" }),
    fields: [
      { name: "question", label: "Question", placeholder: "What did I call you the first day?" },
      { name: "answer", label: "Answer", placeholder: "Her answer" },
      { name: "type", label: "Type", type: "select", options: ["text", "date"] },
    ],
  },
  {
    key: "wallpapers",
    title: "Wallpapers",
    help: "Paste direct image links (Cloudinary, imgbb…). One is picked each visit. With none added, built-in gradient scenes are used.",
    blank: () => ({ label: "", url: "" }),
    fields: [
      { name: "label", label: "Name", placeholder: "Sunset at the beach" },
      { name: "url", label: "Image link", placeholder: "https://…" },
    ],
    preview: "url",
  },
  {
    key: "funFacts",
    title: "Fun facts",
    help: "Short lines shown on her home page.",
    blank: () => ({ text: "" }),
    fields: [{ name: "text", label: "Fact", type: "textarea" }],
  },
  {
    key: "moodMessages",
    title: "Mood messages",
    help: "What she reads after tapping a mood (Happy, Sad, Stressed, Missing you…).",
    blank: () => ({ mood: "", text: "" }),
    fields: [
      { name: "mood", label: "Mood", placeholder: "Happy" },
      { name: "text", label: "Message", type: "textarea" },
    ],
  },
  {
    key: "openWhen",
    title: "Open when… letters",
    help: "The “Open when…” buttons and the letter behind each.",
    blank: () => ({ title: "", text: "" }),
    fields: [
      { name: "title", label: "Button title", placeholder: "Open when you can't sleep" },
      { name: "text", label: "Letter", type: "textarea" },
    ],
  },
];

const CSS = `
.ac{max-width:820px;margin:0 auto;padding:24px 16px 80px;color:var(--ink)}
.ac-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
.ac h1{font-size:1.6rem}
.ac-sec{margin-top:32px;padding-top:24px;border-top:1px solid var(--border)}
.ac-sec h2{font-size:1.2rem;margin-bottom:6px}
.ac-help{color:var(--ink-soft);font-size:.9rem;margin-bottom:16px;max-width:64ch}
.ac-row{display:grid;gap:12px;padding:14px;margin-bottom:12px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
.ac-row label{text-transform:none;letter-spacing:0;font-size:.82rem;margin-bottom:4px}
.ac-tools{display:flex;gap:8px;flex-wrap:wrap}
.ac-tools button,.ac-add,.ac-save{font:inherit;font-size:.88rem;padding:8px 14px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface-2);color:var(--ink);cursor:pointer}
.ac-save{background:var(--ink);color:var(--bg);border-color:var(--ink);font-weight:600}
.ac-save:disabled{opacity:.5;cursor:wait}
.ac-actions{display:flex;gap:10px;margin-top:6px}
.ac-prev{height:90px;width:100%;object-fit:cover;border-radius:8px}
.ac-empty{color:var(--ink-muted);font-size:.9rem;margin-bottom:12px}
`;

function Field({ f, value, onChange }) {
  const common = { value: value ?? "", onChange: (e) => onChange(e.target.value), placeholder: f.placeholder || "" };
  if (f.type === "textarea") return <textarea rows={3} {...common} />;
  if (f.type === "select")
    return (
      <select {...common} value={value || f.options[0]}>
        {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  if (f.type === "number") return <input type="number" step={f.step} min={f.min} max={f.max} {...common} />;
  return <input type="text" {...common} />;
}

export default function AdminContent() {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get("/content/admin").then((r) => setData(r.data)).catch(() => setFailed(true));
  }, []);

  if (failed) return <p style={{ padding: 24 }}>Couldn't load the content. Check that the server is running and you're logged in as admin.</p>;
  if (!data) return <p style={{ padding: 24 }}>Loading…</p>;

  const list = (k) => (Array.isArray(data[k]) ? data[k] : []);
  const set = (k, v) => setData({ ...data, [k]: v });

  const save = async (s) => {
    setSaving(s.key);
    try {
      const value = s.object ? data[s.key] || {} : list(s.key);
      await api.put(`/content/${s.key}`, { value });
      await loadContent(true);
      toast.success(`${s.title} saved`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not save");
    } finally {
      setSaving("");
    }
  };

  const move = (k, i, d) => {
    const next = [...list(k)];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    set(k, next);
  };

  return (
    <div className="ac">
      <style>{CSS}</style>
      <div className="ac-top">
        <h1>Edit the site</h1>
        <Link to="/admin">← Back to admin</Link>
      </div>
      <p className="ac-help">Change something, then press Save under that section. It goes live straight away.</p>

      {SECTIONS.map((s) => (
        <section className="ac-sec" key={s.key}>
          <h2>{s.title}</h2>
          <p className="ac-help">{s.help}</p>

          {s.object ? (
            <div className="ac-row">
              {s.fields.map((f) => (
                <div key={f.name}>
                  <label>{f.label}</label>
                  <Field f={f} value={(data[s.key] || {})[f.name]} onChange={(v) => set(s.key, { ...(data[s.key] || {}), [f.name]: v })} />
                </div>
              ))}
            </div>
          ) : (
            <>
              {list(s.key).length === 0 && <p className="ac-empty">Nothing here yet.</p>}
              {list(s.key).map((row, i) => (
                <div className="ac-row" key={i}>
                  {s.fields.map((f) => (
                    <div key={f.name}>
                      <label>{f.label}</label>
                      <Field
                        f={f}
                        value={row[f.name]}
                        onChange={(v) => {
                          const next = [...list(s.key)];
                          next[i] = { ...row, [f.name]: v };
                          set(s.key, next);
                        }}
                      />
                    </div>
                  ))}
                  {s.preview && row[s.preview] && <img className="ac-prev" src={row[s.preview]} alt="" />}
                  <div className="ac-tools">
                    <button type="button" onClick={() => move(s.key, i, -1)}>Move up</button>
                    <button type="button" onClick={() => move(s.key, i, 1)}>Move down</button>
                    <button type="button" onClick={() => set(s.key, list(s.key).filter((_, x) => x !== i))}>Delete</button>
                  </div>
                </div>
              ))}
              <div className="ac-actions">
                <button type="button" className="ac-add" onClick={() => set(s.key, [...list(s.key), s.blank()])}>Add</button>
              </div>
            </>
          )}

          <div className="ac-actions">
            <button type="button" className="ac-save" disabled={saving === s.key} onClick={() => save(s)}>
              {saving === s.key ? "Saving…" : `Save ${s.title.toLowerCase()}`}
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}
