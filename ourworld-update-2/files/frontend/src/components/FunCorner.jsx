import { useState } from "react";
import { useSiteContent } from "../hooks/useContent";

// Used only if the server can't be reached. The real texts are edited in Admin → Edit site.
const FALLBACK = {
  cfg: {
    herName: "Mina", birthday: "01-30",
    greetingMorning: "Good morning ☀️", greetingAfternoon: "Good afternoon 🌸", greetingEvening: "Good evening 🌙",
    moodTitle: "How are you feeling?", openWhenTitle: "Open when… 💌", spinTitle: "Spin for our next plan 🎡",
    scratchTitle: "Scratch your love coupon 🎟️", scratchNote: "Screenshot your prize and send it to me 💕",
  },
  moods: [
    { mood: "😊 Happy", text: "Stay like this, Mina. Your smile is my favourite thing." },
    { mood: "😢 Sad", text: "Come here. You don't have to be strong with me." },
    { mood: "😣 Stressed", text: "Breathe. One thing at a time. Ab hoga comeback." },
    { mood: "🥺 Missing you", text: "I'm missing you too. Send me a message right now." },
  ],
  letters: [
    { title: "Open when you can't sleep", text: "Close your eyes. Just imagine me sleeping with u, my one leg is on you 🤭 Gud nightyy babu 😜" },
    { title: "Open when you're angry at me", text: "Be angry, but just imagine my tommy onces 🥺" },
    { title: "Open when you doubt yourself", text: "I'm with u always, u know it right. Just call me, let's disskiss." },
  ],
  wheel: ["Snap call 📸", "Uno game 🃏", "Online chess ♟️", "Watch a movie together on call 🎬", "Same food, video dinner 🍜", "Sleep call 🌙", "Ludo match 🎲", "Show me your day in 5 photos 📷"],
  prizes: ["You won one long sleep call 🌙", "You won a surprise snap from me 📸", "You won one full evening, only for you 💕"],
};

const rows = (saved, fallback) => (Array.isArray(saved) && saved.length ? saved : fallback);

function parseBirthday(v) {
  const m = /^(\d{1,2})-(\d{1,2})$/.exec(String(v || "").trim());
  if (!m) return [1, 30];
  const mm = Number(m[1]), dd = Number(m[2]);
  return mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31 ? [mm, dd] : [1, 30];
}

const card = { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 18, padding: 20, textAlign: "center", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" };
const btn = { margin: 5, padding: "10px 16px", borderRadius: 999, border: "1px solid rgba(255,150,190,0.45)", background: "transparent", color: "inherit", cursor: "pointer" };

function ScratchCard({ prizes, title, note }) {
  const [prize] = useState(() => prizes[Math.floor(Math.random() * prizes.length)]);
  const paint = (el) => {
    if (!el || el.dataset.ready) return;
    el.dataset.ready = "1";
    const c = el.getContext("2d");
    c.fillStyle = "#b86b8c";
    c.fillRect(0, 0, el.width, el.height);
    c.fillStyle = "#fff";
    c.font = "20px sans-serif";
    c.textAlign = "center";
    c.fillText("Scratch here ✨", el.width / 2, el.height / 2 + 7);
  };
  const scratch = (e) => {
    if (e.pointerType === "mouse" && e.buttons !== 1) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const c = el.getContext("2d");
    c.globalCompositeOperation = "destination-out";
    c.beginPath();
    c.arc(((e.clientX - r.left) * el.width) / r.width, ((e.clientY - r.top) * el.height) / r.height, 22, 0, Math.PI * 2);
    c.fill();
  };
  return (
    <div style={card}>
      <h3>{title}</h3>
      <div style={{ position: "relative", maxWidth: 320, margin: "10px auto", minHeight: 120 }}>
        <p style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>{prize}</p>
        <canvas ref={paint} width={320} height={120} onPointerDown={scratch} onPointerMove={scratch}
          style={{ position: "relative", width: "100%", height: 120, borderRadius: 12, touchAction: "none", cursor: "pointer" }} />
      </div>
      {note && <p>{note}</p>}
    </div>
  );
}

function Picker({ title, items }) {
  const [open, setOpen] = useState(null);
  return (
    <div style={card}>
      <h3>{title}</h3>
      {items.map((it, i) => (
        <button key={i} style={btn} onClick={() => setOpen(i)}>{it.label}</button>
      ))}
      {open !== null && items[open] && <p style={{ marginTop: 14, whiteSpace: "pre-line" }}>{items[open].text}</p>}
    </div>
  );
}

export default function FunCorner() {
  const { content, loaded } = useSiteContent();
  const [spin, setSpin] = useState("");
  if (!loaded) return null; // wait for the saved texts so nothing flashes or changes

  const cfg = { ...FALLBACK.cfg, ...(content.siteConfig || {}) };
  const moods = rows(content.moodMessages, FALLBACK.moods).filter((m) => m.mood && m.text).map((m) => ({ label: m.mood, text: m.text }));
  const letters = rows(content.openWhen, FALLBACK.letters).filter((l) => l.title && l.text).map((l) => ({ label: l.title, text: l.text }));
  const wheel = rows(content.spinPlans, FALLBACK.wheel.map((text) => ({ text }))).map((w) => w.text).filter(Boolean);
  const prizes = rows(content.scratchPrizes, FALLBACK.prizes.map((text) => ({ text }))).map((p) => p.text).filter(Boolean);

  const now = new Date();
  const hour = now.getHours();
  const hello = hour < 12 ? cfg.greetingMorning : hour < 18 ? cfg.greetingAfternoon : cfg.greetingEvening;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [bm, bd] = parseBirthday(cfg.birthday);
  let bday = new Date(now.getFullYear(), bm - 1, bd);
  if (bday < today) bday = new Date(now.getFullYear() + 1, bm - 1, bd);
  const days = Math.round((bday - today) / 86400000);

  return (
    <section style={{ maxWidth: 720, margin: "0 auto", padding: 16, display: "grid", gap: 16 }}>
      <div style={card}>
        <h2>{hello}, {cfg.herName}</h2>
        <p>{days === 0 ? "Happy birthday! 🎂" : `${days} days to your birthday 🎂`}</p>
      </div>
      {cfg.showMood !== "no" && moods.length > 0 && <Picker title={cfg.moodTitle} items={moods} />}
      {cfg.showOpenWhen !== "no" && letters.length > 0 && <Picker title={cfg.openWhenTitle} items={letters} />}
      {cfg.showSpin !== "no" && wheel.length > 0 && (
        <div style={card}>
          <h3>{cfg.spinTitle}</h3>
          <button style={btn} onClick={() => setSpin(wheel[Math.floor(Math.random() * wheel.length)])}>Spin</button>
          {spin && <p>{spin}</p>}
        </div>
      )}
      {cfg.showScratch !== "no" && prizes.length > 0 && (
        <ScratchCard prizes={prizes} title={cfg.scratchTitle} note={cfg.scratchNote} />
      )}
    </section>
  );
}
