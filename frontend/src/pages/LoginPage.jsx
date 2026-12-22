import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useSiteContent } from "../hooks/useContent";
import Wallpaper from "../components/Wallpaper";
import { startMusic, stopMusic } from "../utils/music";

// Shown only if the questions can't be loaded. The real ones are edited in
// Admin → Content → Login questions.
const FALLBACK_QUESTIONS = [
  { id: "name", question: "Your special name", type: "text" },
  { id: "date", question: "Our date, DDMMYYYY", type: "date" },
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@1,6..96,500;1,6..96,700&family=Figtree:wght@400;600&display=swap');
.gate{position:relative;min-height:100vh;min-height:100svh;box-sizing:border-box;display:flex;align-items:flex-end;padding:clamp(24px,6vw,72px);color:#fff4ee;font-family:Figtree,system-ui,sans-serif}
.gate:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(to top,rgba(18,4,12,.88) 0%,rgba(18,4,12,.5) 38%,transparent 70%)}
.gate-in{position:relative;z-index:2;width:100%;max-width:440px}
.gate h1{font:italic 700 clamp(46px,9vw,96px)/.98 "Bodoni Moda",Georgia,serif;letter-spacing:-.01em;margin:0 0 14px;color:#fff4ee}
.gate-sub{margin:0 0 30px;font-size:17px;line-height:1.5;color:rgba(255,244,238,.82)}
.gate-q{display:block;margin:0 0 22px;text-transform:none;letter-spacing:0;font-size:15px;font-weight:400;color:rgba(255,244,238,.85)}
.gate-q input{display:block;box-sizing:border-box;width:100%;margin-top:6px;padding:10px 0 12px;background:transparent;border:0;border-bottom:1px solid rgba(255,244,238,.5);border-radius:0;box-shadow:none;color:#fff4ee;font:400 20px Figtree,system-ui,sans-serif;letter-spacing:0}
.gate-q input:hover{border-bottom-color:rgba(255,244,238,.8)}
.gate-q input:focus{background:transparent;box-shadow:none;border-bottom-color:#ffc6d3}
.gate-go{width:100%;margin-top:6px;padding:16px;border:0;border-radius:4px;background:#ffe3d6;color:#3b0f2a;font:600 17px Figtree,system-ui,sans-serif;cursor:pointer;transition:background .2s}
.gate-go:hover{background:#fff}
.gate-go:disabled{opacity:.6;cursor:wait}
.gate-go:focus-visible,.gate-admin:focus-visible{outline:2px solid #ffc6d3;outline-offset:3px}
.gate-admin{position:absolute;z-index:2;right:clamp(24px,6vw,72px);bottom:18px;color:rgba(255,244,238,.5);font-size:13px}
@media(max-width:640px){.gate{padding-bottom:64px}}
`;

export default function LoginPage() {
  const { content, loaded } = useSiteContent();
  const cfg = content.siteConfig || {};
  const questions =
    Array.isArray(content.loginQuestions) && content.loginQuestions.length ? content.loginQuestions : FALLBACK_QUESTIONS;

  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(false);
  const { loginGirlfriend } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { stopMusic(); }, []); // quiet on the login screen

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    startMusic().catch(() => {}); // started by her tap, so the browser allows it
    try {
      await loginGirlfriend({ answers: values });
      toast.success(`Hey ${cfg.herName || "Mina"}`);
      navigate("/");
    } catch (err) {
      stopMusic();
      toast.error(err.response?.data?.error || "That doesn't seem right");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="gate">
      <style>{CSS}</style>
      <Wallpaper />
      <section className="gate-in">
        <h1>{cfg.loginTitle || "Hey, you."}</h1>
        <p className="gate-sub">{cfg.loginSubtitle || "Answer these, and the door opens."}</p>

        {loaded && (
          <form onSubmit={handleSubmit}>
            {questions.map((q) => (
              <label className="gate-q" key={q.id}>
                {q.question}
                <input
                  value={values[q.id] || ""}
                  onChange={(e) => setValues({ ...values, [q.id]: e.target.value })}
                  inputMode={q.type === "date" ? "numeric" : "text"}
                  autoComplete="off"
                  required
                />
              </label>
            ))}
            <button className="gate-go" type="submit" disabled={loading}>
              {loading ? "Opening…" : cfg.buttonText || "Come in"}
            </button>
          </form>
        )}
      </section>
      <Link className="gate-admin" to="/admin/login">Admin</Link>
    </main>
  );
}
