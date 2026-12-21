import { useState } from "react";

// Edit the words inside the quotes any time
const MOODS = {
  "😊 Happy": "Stay like this, Dumboo. Your smile is my favourite thing.",
  "😢 Sad": "Come here. You don't have to be strong with me.",
  "😣 Stressed": "Breathe. One thing at a time. Ab hoga comeback.",
  "🥺 Missing you": "I'm missing you too. Send me a message right now.",
};
const LETTERS = {
  "Open when you can't sleep": "Close your eyes. Just imagine me sleeping with u, my one leg is on you 🤭 Gud nightyy babu 😜",
  "Open when you're angry at me": "Be angry, but just imagine my tommy onces 🥺",
  "Open when you doubt yourself": "I'm with u always, u know it right. Just call me, let's disskiss.",
};
const WHEEL = ["Snap call 📸", "Uno game 🃏", "Online chess ♟️", "Watch a movie together on call 🎬", "Same food, video dinner 🍜", "Sleep call 🌙", "Ludo match 🎲", "Show me your day in 5 photos 📷"];
const PRIZES = [
  "You won one long sleep call 🌙",
  "You won an argument, no fighting back from me 🏆",
  "You won a surprise snap from me 📸",
  "You won a voice note whenever you ask 🎙️",
  "You won one full evening, only for you 💕",
  "You won a song from me on call 🎶",
  "You won a special chess game with Shrii Adi 😁",
  "You won 3 tasks! Tell me and I'll do them without arguing 👑",
  "You won a 1 hour video date 💻",
  "You won a handwritten letter, sent as a photo 💌",
  "You won an Uno rematch, and I'll let you win 🃏",
];

function ScratchCard() {
  const [prize] = useState(() => PRIZES[Math.floor(Math.random() * PRIZES.length)]);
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
      <h3>Scratch your love coupon 🎟️</h3>
      <div style={{ position: "relative", maxWidth: 320, margin: "10px auto", minHeight: 120 }}>
        <p style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>{prize}</p>
        <canvas ref={paint} width={320} height={120} onPointerDown={scratch} onPointerMove={scratch}
          style={{ position: "relative", width: "100%", height: 120, borderRadius: 12, touchAction: "none", cursor: "pointer" }} />
      </div>
      <p>Screenshot your prize and send it to me 💕</p>
    </div>
  );
}

const card = { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 18, padding: 20, textAlign: "center" };
const btn = { margin: 5, padding: "10px 16px", borderRadius: 999, border: "1px solid rgba(255,150,190,0.45)", background: "transparent", color: "inherit", cursor: "pointer" };

function Picker({ title, items }) {
  const [open, setOpen] = useState(null);
  return (
    <div style={card}>
      <h3>{title}</h3>
      {Object.keys(items).map((k) => (
        <button key={k} style={btn} onClick={() => setOpen(k)}>{k}</button>
      ))}
      {open && <p style={{ marginTop: 14 }}>{items[open]}</p>}
    </div>
  );
}

export default function FunCorner() {
  const [spin, setSpin] = useState("");
  const now = new Date();
  const hour = now.getHours();
  const hello = hour < 12 ? "Good morning ☀️" : hour < 18 ? "Good afternoon 🌸" : "Good evening 🌙";
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let bday = new Date(now.getFullYear(), 0, 30);
  if (bday < today) bday = new Date(now.getFullYear() + 1, 0, 30);
  const days = Math.round((bday - today) / 86400000);

  return (
    <section style={{ maxWidth: 720, margin: "0 auto", padding: 16, display: "grid", gap: 16 }}>
      <div style={card}>
        <h2>{hello}, Dumboo</h2>
        <p>{days === 0 ? "Happy birthday! 🎂" : `${days} days to your birthday 🎂`}</p>
      </div>
      <Picker title="How are you feeling?" items={MOODS} />
      <Picker title="Open when… 💌" items={LETTERS} />
      <div style={card}>
        <h3>Spin for our next plan 🎡</h3>
        <button style={btn} onClick={() => setSpin(WHEEL[Math.floor(Math.random() * WHEEL.length)])}>Spin</button>
        {spin && <p>{spin}</p>}
      </div>
      <ScratchCard />
    </section>
  );
}
