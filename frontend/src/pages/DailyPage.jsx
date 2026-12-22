import { useState, useEffect, useCallback } from "react";
import { Flame, Camera, Check, X, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import Wallpaper from "../components/Wallpaper";
import { useAuth } from "../contexts/AuthContext";
import { useSiteContent } from "../hooks/useContent";
import api from "../utils/api";
import "./HomeTheme.css";

const TIME_ORDER = ["Morning", "Afternoon", "Evening", "Night", "Anytime"];

// Shrinks a photo to a JPEG in the browser, so uploads are small and fast.
async function toJpeg(file, maxSide, quality) {
  let img;
  try {
    img = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = URL.createObjectURL(file);
    });
  }
  const w = img.width || img.naturalWidth;
  const h = img.height || img.naturalHeight;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

// Photos are private, so they are fetched with the login and shown from memory.
function AuthImg({ id, v, size = "thumb", alt = "" }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let alive = true;
    let url;
    api
      .get(`/daily/photo/${id}`, { params: { size, v }, responseType: "blob" })
      .then((r) => {
        if (!alive) return;
        url = URL.createObjectURL(r.data);
        setSrc(url);
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, v, size]);
  return src ? <img src={src} alt={alt} /> : <div className="dl-ph" />;
}

const niceDay = (day) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const shiftMonth = (month, delta) => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const CSS = `
.dl{max-width:760px;margin:0 auto;padding:40px 20px 96px;display:grid;gap:28px}
.dl h2{font-size:1.15rem;margin:0 0 12px}
.dl-card{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:22px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.dl-streak{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.dl-num{font-size:clamp(3.4rem,14vw,5.2rem);font-weight:700;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.dl-flame{color:#ffb089}
.dl-streak p{margin:2px 0 0;color:var(--ink-soft)}
.dl-week{display:flex;gap:8px;margin-top:16px}
.dl-dot{width:30px;height:30px;border-radius:50%;border:1px solid var(--border-strong);display:grid;place-items:center;font-size:.7rem;color:var(--ink-muted)}
.dl-dot.on{background:#ffd9c4;border-color:#ffd9c4;color:#3b0f2a}
.dl-today{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.dl-slot{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:var(--surface-2);display:grid;place-items:center;text-align:center;color:var(--ink-muted);font-size:.9rem;padding:10px}
.dl-slot img,.dl-ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dl-ph{background:var(--surface-2)}
.dl-who{position:absolute;left:8px;bottom:8px;z-index:1;background:rgba(18,4,12,.65);color:#fff4ee;border-radius:999px;padding:3px 10px;font-size:.78rem}
.dl-up{display:grid;gap:10px;margin-top:16px}
.dl-up input[type=text]{font-size:1rem}
.dl-pick{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 18px;border-radius:10px;border:1px dashed var(--border-strong);cursor:pointer;color:var(--ink)}
.dl-pick input{display:none}
.dl-btn{font:inherit;font-weight:600;padding:12px 18px;border-radius:10px;border:0;background:#ffe3d6;color:#3b0f2a;cursor:pointer}
.dl-btn:disabled{opacity:.55;cursor:wait}
.dl-btn.quiet{background:transparent;color:var(--ink);border:1px solid var(--border-strong);font-weight:500}
.dl-prev{width:100%;max-height:360px;object-fit:cover;border-radius:12px}
.dl-group{margin:14px 0 4px;font-size:.85rem;color:var(--ink-muted)}
.dl-task{display:flex;align-items:flex-start;gap:12px;width:100%;text-align:left;padding:12px 4px;background:none;border:0;border-bottom:1px solid var(--border);color:inherit;font:inherit;cursor:pointer}
.dl-task:last-child{border-bottom:0}
.dl-box{flex:none;width:26px;height:26px;border-radius:8px;border:1.5px solid var(--border-strong);display:grid;place-items:center;margin-top:1px}
.dl-task.done .dl-box{background:#ffd9c4;border-color:#ffd9c4;color:#3b0f2a}
.dl-task.done .dl-title{opacity:.6;text-decoration:line-through}
.dl-title{font-weight:600}
.dl-note{display:block;color:var(--ink-soft);font-size:.9rem;margin-top:2px;white-space:pre-line}
.dl-theirs{margin-left:auto;flex:none;font-size:.78rem;color:var(--ink-soft);padding-top:4px}
.dl-nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.dl-nav button{background:none;border:1px solid var(--border-strong);color:inherit;border-radius:8px;padding:6px 8px;cursor:pointer;display:grid;place-items:center}
.dl-nav button:disabled{opacity:.35;cursor:default}
.dl-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.dl-cell{position:relative;aspect-ratio:1;border:0;padding:0;border-radius:10px;overflow:hidden;cursor:pointer;background:var(--surface-2)}
.dl-cell .dl-who{font-size:.72rem}
.dl-empty{color:var(--ink-muted)}
.dl-box-bg{position:fixed;inset:0;z-index:300;background:rgba(10,2,7,.9);display:grid;place-items:center;padding:16px}
.dl-lb{max-width:640px;width:100%;display:grid;gap:12px;color:#fff4ee}
.dl-lb img{width:100%;max-height:70vh;object-fit:contain;border-radius:12px}
.dl-lb .dl-img{position:relative;min-height:200px}
.dl-lb-row{display:flex;gap:10px;justify-content:space-between;align-items:center}
@media(max-width:480px){.dl{padding-top:24px}.dl-card{padding:16px}}
`;

export default function DailyPage() {
  const { user } = useAuth();
  const { content } = useSiteContent();
  const cfg = content.siteConfig || {};
  const herName = cfg.herName || "Mina";
  const hisName = cfg.hisName || "Ankit";
  const role = user?.role;
  const partnerName = role === "admin" ? herName : hisName;
  const nameOf = (r) => (r === role ? "You" : partnerName);

  const [today, setToday] = useState(null);
  const [failed, setFailed] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState("");
  const [sending, setSending] = useState(false);
  const [month, setMonth] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [open, setOpen] = useState(null);

  const loadToday = useCallback(() => {
    api.get("/daily/today").then((r) => { setToday(r.data); setFailed(false); }).catch(() => setFailed(true));
  }, []);
  useEffect(loadToday, [loadToday]);

  const currentMonth = today?.day?.slice(0, 7);
  useEffect(() => { if (currentMonth && !month) setMonth(currentMonth); }, [currentMonth, month]);

  const loadMonth = useCallback(() => {
    if (!month) return;
    api.get("/daily/photos", { params: { month } }).then((r) => setPhotos(r.data.photos)).catch(() => {});
  }, [month]);
  useEffect(loadMonth, [loadMonth]);

  const choose = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      setPreview(await toJpeg(f, 480, 0.7));
      setFile(f);
    } catch {
      toast.error("That photo couldn't be opened. Try another one.");
    }
  };

  const send = async () => {
    if (!file) return;
    setSending(true);
    try {
      const [image, thumb] = [await toJpeg(file, 1280, 0.82), await toJpeg(file, 360, 0.7)];
      await api.post("/daily/photo", { image, thumb, caption });
      toast.success("Today's photo is in");
      setFile(null); setPreview(null); setCaption("");
      loadToday(); loadMonth();
    } catch (err) {
      toast.error(err.response?.data?.error || "Couldn't upload. Try again.");
    } finally {
      setSending(false);
    }
  };

  const tick = async (task) => {
    const done = !task.mine;
    setToday((t) => ({ ...t, tasks: t.tasks.map((x) => (x.id === task.id ? { ...x, mine: done } : x)) }));
    try {
      await api.post("/daily/tick", { taskId: task.id, done });
    } catch {
      toast.error("Couldn't save that. Try again.");
      loadToday();
    }
  };

  const remove = async (p) => {
    if (!window.confirm("Remove this photo?")) return;
    try {
      await api.delete(`/daily/photo/${p.id}`);
      setOpen(null);
      loadToday(); loadMonth();
    } catch (err) {
      toast.error(err.response?.data?.error || "Couldn't remove it");
    }
  };

  if (failed) {
    return (
      <div className="home-page">
        <Wallpaper petals={false} layer={-1} />
        <Navbar />
        <main className="cp"><h1>Daily</h1><p>Couldn't load this page. Check your connection and refresh.</p></main>
      </div>
    );
  }

  const streak = today?.streak;
  const mineToday = today?.photos.find((p) => p.role === role);
  const theirsToday = today?.photos.find((p) => p.role !== role);

  let status = "";
  if (today) {
    if (streak.todayCounted) status = "Today counts. See you tomorrow.";
    else if (today.rule === "both") status = mineToday ? `Waiting for ${partnerName}'s photo to keep the streak.` : "You both need a photo today to keep the streak.";
    else if (today.rule === "her") status = role === "girlfriend" ? "Upload today's photo to keep the streak." : `${herName}'s photo keeps the streak going.`;
    else status = "A photo from either of you keeps the streak going.";
  }

  const groups = TIME_ORDER.map((time) => ({ time, tasks: (today?.tasks || []).filter((t) => t.time === time) })).filter((g) => g.tasks.length);
  const tasksDone = (today?.tasks || []).filter((t) => t.mine).length;
  const canDelete = (p) => role === "admin" || (p.role === role && p.day === today?.day);

  return (
    <div className="home-page">
      <style>{CSS}</style>
      <Wallpaper petals={false} layer={-1} />
      <Navbar />

      <main className="dl">
        {!today ? null : (
          <>
            <section className="dl-card dl-streak">
              <Flame size={46} className="dl-flame" />
              <div>
                <div className="dl-num">{streak.current}</div>
                <p>{streak.current === 1 ? "day in a row" : "days in a row"}. Best: {streak.best}.</p>
                <p>{status}</p>
              </div>
              <div className="dl-week" aria-label="Last 7 days">
                {streak.week.map((d) => (
                  <span key={d.day} className={`dl-dot ${d.counted ? "on" : ""}`} title={niceDay(d.day)}>
                    {d.counted ? <Check size={14} /> : new Date(`${d.day}T00:00:00`).getDate()}
                  </span>
                ))}
              </div>
            </section>

            <section className="dl-card">
              <h2>Today's photo</h2>
              <div className="dl-today">
                {[mineToday, theirsToday].map((p, i) => (
                  <div className="dl-slot" key={i}>
                    {p ? (
                      <>
                        <AuthImg id={p.id} v={new Date(p.updatedAt).getTime()} size="full" />
                        <span className="dl-who">{i === 0 ? "You" : partnerName}</span>
                      </>
                    ) : i === 0 ? "Your photo isn't in yet" : `${partnerName} hasn't sent one yet`}
                  </div>
                ))}
              </div>

              <div className="dl-up">
                {preview && <img className="dl-prev" src={preview} alt="Your photo, before sending" />}
                <label className="dl-pick">
                  <Camera size={18} />
                  {preview ? "Choose a different photo" : mineToday ? "Replace today's photo" : "Take or choose today's photo"}
                  <input type="file" accept="image/*" onChange={choose} />
                </label>
                {preview && (
                  <>
                    <input type="text" value={caption} maxLength={200} onChange={(e) => setCaption(e.target.value)} placeholder="Add a line (optional)" />
                    <div style={{ display: "flex", gap: 10 }}>
                      <button className="dl-btn" onClick={send} disabled={sending}>{sending ? "Sending…" : "Send today's photo"}</button>
                      <button className="dl-btn quiet" onClick={() => { setFile(null); setPreview(null); }} disabled={sending}>Cancel</button>
                    </div>
                  </>
                )}
              </div>
            </section>

            {cfg.showDailyTasks !== "no" && groups.length > 0 && (
              <section className="dl-card">
                <h2>Today's tasks ({tasksDone}/{today.tasks.length})</h2>
                {groups.map((g) => (
                  <div key={g.time}>
                    <p className="dl-group">{g.time}</p>
                    {g.tasks.map((t) => (
                      <button key={t.id} className={`dl-task ${t.mine ? "done" : ""}`} onClick={() => tick(t)} aria-pressed={t.mine}>
                        <span className="dl-box">{t.mine && <Check size={16} />}</span>
                        <span>
                          <span className="dl-title">{t.title}</span>
                          {t.note && <span className="dl-note">{t.note}</span>}
                        </span>
                        {t.theirs && <span className="dl-theirs">{partnerName} ✓</span>}
                      </button>
                    ))}
                  </div>
                ))}
              </section>
            )}

            <section className="dl-card">
              <div className="dl-nav">
                <button onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Previous month"><ChevronLeft size={18} /></button>
                <h2 style={{ margin: 0 }}>
                  {month && new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </h2>
                <button onClick={() => setMonth(shiftMonth(month, 1))} disabled={month === currentMonth} aria-label="Next month"><ChevronRight size={18} /></button>
              </div>
              {photos.length === 0 ? (
                <p className="dl-empty">No photos this month yet.</p>
              ) : (
                <div className="dl-grid">
                  {photos.map((p) => (
                    <button className="dl-cell" key={p.id} onClick={() => setOpen(p)} aria-label={`${nameOf(p.role)}, ${niceDay(p.day)}`}>
                      <AuthImg id={p.id} v={new Date(p.updatedAt).getTime()} />
                      <span className="dl-who">{niceDay(p.day)} · {nameOf(p.role)}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {open && (
        <div className="dl-box-bg" onClick={() => setOpen(null)}>
          <div className="dl-lb" onClick={(e) => e.stopPropagation()}>
            <div className="dl-img"><AuthImg id={open.id} v={new Date(open.updatedAt).getTime()} size="full" /></div>
            <div className="dl-lb-row">
              <div>
                <strong>{nameOf(open.role)}, {niceDay(open.day)}</strong>
                {open.caption && <div>{open.caption}</div>}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {canDelete(open) && <button className="dl-btn quiet" style={{ color: "#fff4ee" }} onClick={() => remove(open)}><Trash2 size={16} /></button>}
                <button className="dl-btn quiet" style={{ color: "#fff4ee" }} onClick={() => setOpen(null)} aria-label="Close"><X size={16} /></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
