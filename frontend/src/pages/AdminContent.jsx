import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";
import { loadContent } from "../hooks/useContent";

const uid = () => Math.random().toString(36).slice(2, 9);

const ICONS = ["Heart", "MessageCircle", "NotebookPen", "Music2", "Camera", "Gift", "Activity", "Book", "Star", "Sparkles", "BookHeart", "Flame", "Laugh", "Feather", "GraduationCap", "Moon", "Sun", "Mail"];
const YES_NO = ["yes", "no"];

// To make something else editable: add a section here, its key to SCHEMA in
// backend/src/routes/content.js, and use useContent("<key>") where it is shown.
const SECTIONS = [
  {
    key: "navLinks",
    title: "Menu bar buttons",
    help: "Every button in the top bar and in the “More” list. Link can be a page on this site (/diary, /music, /p/our-story…) or a full https:// link, which opens in a new tab. Pages that exist: /, /chat, /diary, /music, /memories, /capsules, /period, /books, /his-diary, /letters, /memes, /bucket, /wishlist, /streak, /daily. Use “Move up/down” to change the order.",
    blank: () => ({ label: "", to: "", icon: "Heart", area: "main", show: "yes" }),
    fields: [
      { name: "label", label: "Button name", placeholder: "Our story" },
      { name: "to", label: "Link", placeholder: "/p/our-story or https://…" },
      { name: "icon", label: "Icon", type: "select", options: ICONS },
      { name: "area", label: "Where", type: "select", options: ["main", "more"] },
      { name: "show", label: "Show it", type: "select", options: YES_NO },
    ],
  },
  {
    key: "dailyTasks",
    title: "Daily tasks",
    help: "The checklist on the Daily page. It starts fresh every midnight, and each of you ticks your own. Add whatever you like: Breakfast, Drink water, Call me, Study 1 hour… “When” decides the group it appears in. Use the note for details, like what to eat or how much.",
    blank: () => ({ id: uid(), title: "", time: "Morning", note: "" }),
    fields: [
      { name: "title", label: "Task", placeholder: "Breakfast 🍳" },
      { name: "time", label: "When", type: "select", options: ["Morning", "Afternoon", "Evening", "Night", "Anytime"] },
      { name: "note", label: "Details (optional)", type: "textarea" },
    ],
  },
  {
    key: "heroLines",
    title: "Home headline lines",
    help: "The big line at the top of her home page. They change every few seconds, in this order.",
    blank: () => ({ text: "" }),
    fields: [{ name: "text", label: "Line", placeholder: "Ab hoga comeback. 🔥" }],
  },
  {
    key: "moodMessages",
    title: "Mood buttons",
    help: "The “How are you feeling?” buttons and the message shown after she taps one. Put an emoji in the mood name if you like.",
    blank: () => ({ mood: "", text: "" }),
    fields: [
      { name: "mood", label: "Button", placeholder: "😊 Happy" },
      { name: "text", label: "Message", type: "textarea" },
    ],
  },
  {
    key: "openWhen",
    title: "Open when… letters",
    help: "Each row is a button and the letter behind it.",
    blank: () => ({ title: "", text: "" }),
    fields: [
      { name: "title", label: "Button", placeholder: "Open when you can't sleep" },
      { name: "text", label: "Letter", type: "textarea" },
    ],
  },
  {
    key: "spinPlans",
    title: "Spin the wheel: plans",
    help: "One plan is picked at random when she presses Spin.",
    blank: () => ({ text: "" }),
    fields: [{ name: "text", label: "Plan", placeholder: "Snap call 📸" }],
  },
  {
    key: "scratchPrizes",
    title: "Scratch card prizes",
    help: "One prize is hidden under the scratch card each time she opens the page.",
    blank: () => ({ text: "" }),
    fields: [{ name: "text", label: "Prize", placeholder: "You won a surprise snap from me 📸" }],
  },
  {
    key: "siteConfig",
    title: "Names, wording and switches",
    help: "Small texts used across the site, and on/off switches for the blocks on her home page. A block with no rows in its list above is hidden anyway. Photo streak rule: “either” means a photo from either of you keeps it going, “both” means you both must upload that day, “her” means only her photo counts.",
    object: true,
    fields: [
      { group: "Names" },
      { name: "herName", label: "Her name (greetings)", placeholder: "Mina" },
      { name: "hisName", label: "Your name (shown to her)", placeholder: "Ankit" },
      { name: "logoText", label: "Site name in the top bar", placeholder: "OURCHITCHAT" },
      { name: "birthday", label: "Her birthday, month-day (MM-DD)", placeholder: "01-30" },
      { group: "Login page" },
      { name: "loginTitle", label: "Headline", placeholder: "Hey, you." },
      { name: "loginSubtitle", label: "Sub-line", placeholder: "Answer these, and the door opens." },
      { name: "buttonText", label: "Button", placeholder: "Come in" },
      { group: "Daily page" },
      { name: "streakRule", label: "What keeps the photo streak going", type: "select", options: ["either", "both", "her"] },
      { name: "showDailyTasks", label: "Show the daily task list", type: "select", options: YES_NO },
      { group: "Wallpaper" },
      { name: "wallpaperMode", label: "Which wallpaper", type: "select", options: ["random", "first"] },
      { name: "overlay", label: "Darkness over the wallpaper (0 to 0.85)", type: "number", step: 0.05, min: 0, max: 0.85, placeholder: "0.35" },
      { group: "Home page: greeting card" },
      { name: "greetingMorning", label: "Before noon", placeholder: "Good morning ☀️" },
      { name: "greetingAfternoon", label: "Noon to 6 pm", placeholder: "Good afternoon 🌸" },
      { name: "greetingEvening", label: "After 6 pm", placeholder: "Good evening 🌙" },
      { group: "Home page: blocks" },
      { name: "moodTitle", label: "Mood block title" },
      { name: "showMood", label: "Show the mood block", type: "select", options: YES_NO },
      { name: "openWhenTitle", label: "Open-when block title" },
      { name: "showOpenWhen", label: "Show the open-when block", type: "select", options: YES_NO },
      { name: "spinTitle", label: "Spin block title" },
      { name: "showSpin", label: "Show the spin block", type: "select", options: YES_NO },
      { name: "scratchTitle", label: "Scratch card title" },
      { name: "scratchNote", label: "Line under the scratch card" },
      { name: "showScratch", label: "Show the scratch card", type: "select", options: YES_NO },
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
    help: "Paste direct image links (Cloudinary, imgbb…). One is picked each visit, on the login page and the home page. With none added, built-in gradient scenes are used.",
    blank: () => ({ label: "", url: "" }),
    fields: [
      { name: "label", label: "Name", placeholder: "Sunset at the beach" },
      { name: "url", label: "Image link", placeholder: "https://…" },
    ],
    preview: "url",
  },
  {
    key: "customPages",
    title: "Your own pages",
    help: "Write a new page here, then add a menu button above that links to /p/ followed by the page address (for example /p/our-story).",
    blank: () => ({ slug: "", title: "", body: "", image: "" }),
    fields: [
      { name: "slug", label: "Page address (letters, numbers, dashes)", placeholder: "our-story" },
      { name: "title", label: "Title", placeholder: "Our story" },
      { name: "body", label: "Text", type: "textarea" },
      { name: "image", label: "Picture link (optional)", placeholder: "https://…" },
    ],
    preview: "image",
  },
];

const CSS = `
.ac{max-width:820px;margin:0 auto;padding:24px 16px 80px;color:var(--ink)}
.ac-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
.ac h1{font-size:1.6rem}
.ac-jump{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
.ac-jump a{font-size:.85rem;padding:6px 12px;border:1px solid var(--border-strong);border-radius:999px;color:var(--ink-soft)}
.ac-sec{margin-top:32px;padding-top:24px;border-top:1px solid var(--border)}
.ac-sec h2{font-size:1.2rem;margin-bottom:6px}
.ac-sec h3{font-size:.95rem;margin:14px 0 2px;color:var(--ink-soft)}
.ac-help{color:var(--ink-soft);font-size:.9rem;margin-bottom:16px;max-width:68ch}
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

// <AdminContent embedded /> is used as a tab inside the admin dashboard.
export default function AdminContent({ embedded = false }) {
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
      // show what the server actually kept (blank rows are removed)
      const fresh = await api.get("/content/admin");
      setData(fresh.data);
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
    <div className="ac" style={embedded ? { padding: 0, maxWidth: "none" } : undefined}>
      <style>{CSS}</style>
      <div className="ac-top">
        <h1>Edit the site</h1>
        {!embedded && <Link to="/admin">← Back to admin</Link>}
      </div>
      <p className="ac-help">Change something, then press Save under that section. It goes live straight away. Each section saves on its own.</p>
      <nav className="ac-jump">
        {SECTIONS.map((s) => <a key={s.key} href={`#sec-${s.key}`}>{s.title}</a>)}
      </nav>

      {SECTIONS.map((s) => (
        <section className="ac-sec" key={s.key} id={`sec-${s.key}`}>
          <h2>{s.title}</h2>
          <p className="ac-help">{s.help}</p>

          {s.object ? (
            <div className="ac-row">
              {s.fields.map((f, i) =>
                f.group ? (
                  <h3 key={f.group + i}>{f.group}</h3>
                ) : (
                  <div key={f.name}>
                    <label>{f.label}</label>
                    <Field f={f} value={(data[s.key] || {})[f.name]} onChange={(v) => set(s.key, { ...(data[s.key] || {}), [f.name]: v })} />
                  </div>
                )
              )}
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
