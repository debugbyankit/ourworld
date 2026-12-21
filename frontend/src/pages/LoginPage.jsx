import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

// 8 looks, a different one on every visit. Edit names, lines, colours or songs here.
const LOOKS = [
  { name: "Moonlit night", emoji: "🌙", line: "Even the moon waits for you.", song: "lofi1", bg: "linear-gradient(#0b1026,#2a2f5b)", card: "center" },
  { name: "Rainy window", emoji: "🌧️", line: "Baarish, lofi aur tum.", song: "lofi2", bg: "linear-gradient(160deg,#1f2a36,#4a6274)", card: "left" },
  { name: "Cassette", emoji: "📼", line: "Side A: you. Side B: also you.", song: "lofi3", bg: "linear-gradient(135deg,#3b1f2b,#a4553f)", card: "cassette" },
  { name: "Polaroid", emoji: "📸", line: "Our favourite frame.", song: "lofi4", bg: "linear-gradient(135deg,#6b5b53,#2f2a28)", card: "polaroid" },
  { name: "Love letter", emoji: "💌", line: "Dumboo, this one is for you.", song: "song1", bg: "linear-gradient(135deg,#5a2233,#a8475f)", card: "letter" },
  { name: "Sunset", emoji: "🌇", line: "Ab hoga comeback.", song: "song2", bg: "linear-gradient(#3a1c5c,#d76d77,#ffaf7b)", card: "bottom" },
  { name: "Hearts", emoji: "💗", line: "Ab tyariii ho gayi hai.", song: "lofi1", bg: "radial-gradient(circle,#8e2d62,#24071a)", card: "round" },
  { name: "Retro chat", emoji: "💬", line: "1 new message from Aditya", song: "lofi2", bg: "linear-gradient(135deg,#0f3d3e,#100f0f)", card: "right" },
];

function pickLook() {
  let last = -1;
  try { last = Number(localStorage.getItem("loginLook") ?? -1); } catch {}
  let i = Math.floor(Math.random() * LOOKS.length);
  if (i === last) i = (i + 1) % LOOKS.length;
  try { localStorage.setItem("loginLook", String(i)); } catch {}
  return LOOKS[i];
}

const CSS = `
.lg{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;position:relative;overflow:hidden;color:#fff}
.lg.left{justify-content:flex-start;padding-left:8vw}.lg.right{justify-content:flex-end;padding-right:8vw}.lg.bottom{align-items:flex-end;padding-bottom:8vh}
.lg-card{position:relative;width:100%;max-width:360px;padding:30px;border-radius:22px;text-align:center;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18)}
.lg-card input{box-sizing:border-box;width:100%;margin:7px 0;padding:13px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);color:#fff;font-size:16px;text-align:center}
.lg-card input::placeholder{color:rgba(255,255,255,.65)}
.lg-btn{margin-top:10px;padding:11px 26px;border:0;border-radius:999px;background:#fff;color:#5a1d3a;font-weight:600;cursor:pointer}
.lg-emoji{font-size:44px}.lg-card a{display:block;margin-top:16px;color:#fff;opacity:.6;font-size:13px}
.cassette .lg-card{border:8px solid #e9d8a6;border-radius:14px}.cassette .lg-emoji{display:inline-block;animation:spin 5s linear infinite}
.polaroid .lg-card{background:#fdfaf3;color:#33272a;border-radius:4px;transform:rotate(-2deg);padding-bottom:48px}
.letter .lg-card{background:#fbf0e4;color:#4a1f2c;border-radius:6px;border-top:10px double #a8475f;font-family:Georgia,serif}
.polaroid input,.letter input{color:#33272a;border-color:#c9a9a0;background:#fff}.polaroid input::placeholder,.letter input::placeholder{color:#9a7f7f}
.polaroid .lg-btn,.letter .lg-btn{background:#8e2d52;color:#fff}.polaroid a,.letter a{color:#4a1f2c}
.round .lg-card{border-radius:48px}.right .lg-card{border-radius:12px;border-top:26px solid #2a9d8f;font-family:monospace}
.lg-float{position:absolute;bottom:-40px;font-size:26px;opacity:.6;animation:rise 9s linear infinite;pointer-events:none}
@keyframes rise{to{transform:translateY(-110vh)}}@keyframes spin{to{transform:rotate(360deg)}}
`;

export default function LoginPage() {
  const [look] = useState(pickLook);
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);
  const toggle = () => {
    if (playing) { audio.current.pause(); setPlaying(false); return; }
    audio.current.play().then(() => setPlaying(true)).catch(() => toast.error("Song not found"));
  };
  const [nickname, setNickname] = useState("");
  const [startDate, setStartDate] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginGirlfriend } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginGirlfriend(nickname.trim(), startDate.trim());
      toast.success("Hey Dumboo");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Doesn't seem right");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`lg ${look.card}`} style={{ background: look.bg }}>
      <style>{CSS}</style>
      {[8, 22, 38, 63, 79, 92].map((x, i) => (
        <span key={x} className="lg-float" style={{ left: `${x}%`, animationDelay: `${i * 1.4}s` }}>{look.emoji}</span>
      ))}
      <audio ref={audio} src={`/songs/${look.song}.mp3`} loop preload="none" />
      <div className="lg-card">
        <div className="lg-emoji">{look.emoji}</div>
        <h1>OURCHITCHAT</h1>
        <p>{look.line}</p>
        <button type="button" className="lg-btn" onClick={toggle}>{playing ? "⏸ Pause" : "▶ Play our song"}</button>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            {/* <label>What name did your boyfriend give you?</label> */}
            <input
              type="text"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              placeholder="Your special name..."
              required
              autoComplete="off"
            />
            {/* <span className="form-hint">💌 The name only you know</span> */}
          </div>

          <div className="form-group">
            {/* <label>When did your journey together begin?</label> */}
            <input
              type="text"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              placeholder="DDMMYYYY"
              required
              autoComplete="off"
            />
            {/* <span className="form-hint">📅 The date that changed everything</span> */}
          </div>

        
          <button
            type="submit"
            className="lg-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" /> Unlocking...
              </>
            ) : (
              <>
                 Login
              </>
            )}
          </button>

          
        
        </form>

        <div>
          <Link to="/admin/login" className="admin-link">Admin access →</Link>
        </div>
      </div>
    </div>
  );
}
