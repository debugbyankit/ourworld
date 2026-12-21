import { useState } from "react";

// Edit the words inside the quotes any time
const MOODS = {
  "😊 Happy": "Stay like this, Dumboo. Your smile is my favourite thing.",
  "😢 Sad": "Come here. You don't have to be strong with me.",
  "😣 Stressed": "Breathe. One thing at a time. Ab hoga comeback.",
  "🥺 Missing you": "I'm missing you too. Send me a message right now.",
};
const LETTERS = {
  "Open when you can't sleep": "Close your eyes. Think of our next meeting. Shubh ratri, Dumboo.",
  "Open when you're angry at me": "Be angry, that's fine. Just talk to me after. I want us, not to win.",
  "Open when you doubt yourself": "You have handled hard days before. I believe in you.",
};
const WHEEL = ["Movie night 🎬", "Long call 📞", "Ice cream 🍦", "Evening walk 🌆", "Cook together 🍜", "Your choice 👑"];
const COUPONS = ["One long call", "You win the argument", "Ice cream on me", "A song just for you"];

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
  const [coupon, setCoupon] = useState("");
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
      <div style={card}>
        <h3>Love coupons 🎟️</h3>
        {COUPONS.map((c) => (
          <button key={c} style={btn} onClick={() => setCoupon(c)}>{c}</button>
        ))}
        {coupon && <p>Coupon picked: {coupon}. Screenshot this and send it to me 💕</p>}
      </div>
    </section>
  );
}
