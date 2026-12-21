import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import { Moon, CloudRain, Disc, Camera, Mail, Sun, Heart, MessageCircle, Volume2, VolumeX } from "lucide-react";

// A different look on every visit. Edit titles, lines, colours and songs here.
const LOOKS = [
  { id: "moon", Icon: Moon, title: "Under our moon", line: "Even the moon waits with me.", song: "lofi1", bg: "radial-gradient(circle at 78% 18%,#35407a,#0a0d22 60%)", accent: "#f4d98b" },
  { id: "rain", Icon: CloudRain, title: "Baarish aur tum", line: "Stay in. The rain can wait.", song: "lofi2", bg: "linear-gradient(165deg,#17232f,#3f5a6d)", accent: "#a9d6ea" },
  { id: "tape", Icon: Disc, title: "Our mixtape", line: "Side A is you. Side B is also you.", song: "lofi3", bg: "linear-gradient(140deg,#2b1420,#8c4434)", accent: "#f2c078" },
  { id: "photo", Icon: Camera, title: "My favourite frame", line: "31 August, and every day after.", song: "lofi4", bg: "linear-gradient(150deg,#4b3b45,#1f171d)", accent: "#a23e63" },
  { id: "letter", Icon: Mail, title: "For Dumboo", line: "Open slowly. It's from my heart.", song: "song1", bg: "linear-gradient(150deg,#43101f,#99354f)", accent: "#8e2442" },
  { id: "sunset", Icon: Sun, title: "Ab hoga comeback", line: "One more evening, closer to you.", song: "song2", bg: "linear-gradient(#2d1850 0%,#c75b7a 62%,#ffb27a)", accent: "#ffd6a5" },
  { id: "heart", Icon: Heart, title: "Only yours", line: "Ab tyariii ho gayi hai.", song: "lofi1", bg: "radial-gradient(circle,#7d1f50,#21050f 75%)", accent: "#ff8fb3" },
  { id: "chat", Icon: MessageCircle, title: "Aditya is waiting", line: "Come in, I have things to tell you.", song: "lofi2", bg: "linear-gradient(140deg,#102a3a,#33224a)", accent: "#8fe3cf" },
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
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Caveat:wght@600&display=swap');
.lv{min-height:100vh;box-sizing:border-box;display:flex;flex-wrap:wrap;gap:40px 9vw;align-items:center;justify-content:center;padding:32px 24px;position:relative;overflow:hidden;color:#fff8f4;font-family:Fraunces,Georgia,serif}
.lv-hero{max-width:420px;text-align:left;position:relative}
.lv-hero svg{color:var(--a);filter:drop-shadow(0 0 22px var(--a))}
.lv-hero h1{font-size:clamp(40px,6vw,68px);line-height:1.02;font-weight:600;margin:18px 0 10px;color:inherit}
.lv-hero p{font-family:Caveat,cursive;font-size:27px;margin:0;color:var(--a)}
.lv-form{width:100%;max-width:320px;position:relative}
.lv-form input{box-sizing:border-box;width:100%;background:transparent;border:0;border-bottom:1.5px solid rgba(255,255,255,.4);border-radius:0;color:inherit;font:italic 19px Fraunces,serif;padding:14px 2px;margin-bottom:12px}
.lv-form input:focus{outline:0;border-bottom-color:var(--a)}
.lv-form input::placeholder{color:currentColor;opacity:.55}
.lv-go{width:100%;margin-top:14px;padding:15px;border:0;border-radius:999px;background:var(--a);color:#26101a;font:600 17px Fraunces,serif;cursor:pointer}
.lv-form a{display:block;margin-top:18px;text-align:center;color:inherit;opacity:.55;font-size:13px}
.lv-sound{position:fixed;top:16px;right:16px;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;display:grid;place-items:center;cursor:pointer;z-index:5}
.lv.moon:after{content:"";position:absolute;top:8%;right:10%;width:120px;height:120px;border-radius:50%;box-shadow:-28px 16px 0 0 #f4d98b;opacity:.8}
.lv.rain:before{content:"";position:absolute;inset:-100px 0 0;background:repeating-linear-gradient(105deg,transparent 0 38px,rgba(190,225,245,.16) 38px 39px);animation:rain .7s linear infinite}
.lv.tape .lv-hero svg{animation:turn 6s linear infinite;width:120px;height:120px}
.lv.tape .lv-form{border-top:10px solid #f2c078;border-bottom:10px solid #e2725b;padding:14px 0}
.lv.photo .lv-hero{background:#fffaf3;color:#33232b;padding:22px 22px 30px;transform:rotate(-3deg);box-shadow:0 30px 60px rgba(0,0,0,.45);text-align:center}
.lv.photo .lv-hero svg{box-sizing:border-box;width:100%;height:170px;padding:55px;background:linear-gradient(#f3b6a0,#7b4a78);color:#fff;filter:none}
.lv.photo .lv-hero h1{font-size:34px}
.lv.letter{flex-direction:column;align-content:center}
.lv.letter .lv-form,.lv.letter .lv-hero{box-sizing:border-box;width:min(380px,100%);max-width:380px;background:#fdf1e7;color:#47192a;padding:26px 30px;text-align:center}
.lv.letter .lv-hero{margin-bottom:-40px;clip-path:polygon(0 0,100% 0,100% 86%,50% 100%,0 86%);padding-bottom:54px}
.lv.letter .lv-form input{border-color:#c79aa3}.lv.letter .lv-go{color:#fff}
.lv.sunset{flex-direction:column;justify-content:flex-end;align-content:center;text-align:center}.lv.sunset .lv-hero{text-align:center}
.lv.heart{flex-direction:column;align-content:center}.lv.heart .lv-hero{text-align:center}
.lv.heart .lv-hero svg{width:130px;height:130px;fill:var(--a);animation:beat 1.4s ease-in-out infinite}
.lv.chat{flex-direction:row-reverse}.lv.chat .lv-hero h1,.lv.chat .lv-hero p{width:fit-content;background:rgba(255,255,255,.13);border-radius:22px 22px 22px 4px;padding:12px 20px;font-size:30px;color:inherit}.lv.chat .lv-hero p{font-size:23px}
.lv-ask{position:fixed;inset:0;z-index:10;background:rgba(20,4,12,.82);display:grid;place-items:center;text-align:center;padding:24px}
.lv-ask button{display:block;margin:12px auto 0;background:none;border:0;color:#fff;cursor:pointer;font:16px Fraunces,serif}
.lv-ask .lv-go{width:250px;background:#ff8fb3;color:#26101a}
@keyframes rain{to{transform:translate(-10px,39px)}}@keyframes turn{to{transform:rotate(360deg)}}@keyframes beat{50%{transform:scale(1.1)}}
@media(prefers-reduced-motion:reduce){.lv *,.lv:before{animation:none!important}}
`;

export default function LoginPage() {
  const [nickname, setNickname] = useState("");
  const [startDate, setStartDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [look] = useState(pickLook);
  const [playing, setPlaying] = useState(false);
  const [ask, setAsk] = useState(false);
  const audio = useRef(null);
  const { loginGirlfriend } = useAuth();
  const navigate = useNavigate();

  const play = () => audio.current.play();
  // Try to play at once. If the browser blocks it, ask her.
  useEffect(() => {
    play().catch((e) => { if (e.name === "NotAllowedError") setAsk(true); });
  }, []);
  const toggle = () => (playing ? audio.current.pause() : play().catch(() => toast.error("Song not found")));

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
    <div className={`lv ${look.id}`} style={{ background: look.bg, "--a": look.accent }}>
      <style>{CSS}</style>
      <audio ref={audio} src={`/songs/${look.song}.mp3`} loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="lv-sound" onClick={toggle} aria-label={playing ? "Mute music" : "Play music"}>
        {playing ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>

      <div className="lv-hero">
        <look.Icon size={64} strokeWidth={1.3} />
        <h1>{look.title}</h1>
        <p>{look.line}</p>
      </div>

      <form className="lv-form" onSubmit={handleSubmit}>
        <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="Your special name" required autoComplete="off" />
        <input value={startDate} onChange={(e) => setStartDate(e.target.value)} placeholder="Our date, DDMMYYYY" required autoComplete="off" />
        <button className="lv-go" type="submit" disabled={loading}>{loading ? "Opening…" : "Come in"}</button>
        <Link to="/admin/login">Admin access</Link>
      </form>

      {ask && (
        <div className="lv-ask">
          <div>
            <Heart size={46} color="#ff8fb3" fill="#ff8fb3" />
            <p>Can I play our song for you?</p>
            <button className="lv-go" onClick={() => { play().catch(() => {}); setAsk(false); }}>Yes, play it</button>
            <button onClick={() => setAsk(false)}>Not now</button>
          </div>
        </div>
      )}
    </div>
  );
}
