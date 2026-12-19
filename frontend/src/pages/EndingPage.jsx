import { useState, useRef, useEffect } from "react";
import api from "../utils/api";
import "./EndingPage.css";

// ── Paste your video URL here ─────────────────────────────────
const VIDEO_URL = "https://res.cloudinary.com/dglmkbwr3/video/upload/v1780815249/ending_vid_mko6in.mp4";

const FINAL_PARAGRAPHS = [
  "Vanshika.",
  "I made you promises. I meant every single one of them when I said them. I still do.",
  "But I've come to understand something that took me a long time to accept, some things are not in our hands. No matter how much we love, no matter how hard we try, some doors are simply not ours to open.",
  "And that's okay.",
  "I don't say that with bitterness. I say it because I genuinely want good things for you, not the kind of good that comes from fighting the whole world, but the kind that comes from peace. From a life where you don't have to choose between love and family every single day.",
  "You deserve that kind of peace.",
  "Whoever your future holds, I hope he sees you the way I see you. I hope he notices your eyes first. I hope your voice does to him what it did to me. I hope he builds things for you, not websites necessarily, but a life that makes you feel like you matter, because you do.",
  "I hope your parents are proud. I hope your home is warm. I hope your kids have your smile and your stubbornness and that particular laugh you have when something is genuinely funny.",
  "I hope you are happy, Vanshika. Not performing happiness, actually, quietly, deeply happy.",
  "This website was everything I knew how to give you. Every page, every message, every feature, all of it was just me trying to say: you are worth this much effort. You always were.",
  "That doesn't go away because we do.",
  "Thank you for September. Thank you for the Wednesday workshops and the WhatsApp trick and the first call and every hour after that. Thank you for saying my name at 2:30 in the morning like it meant something. Thank you for coming to meet me , Thank u for everything u did for me",
  "It meant everything.",
  "Go live your life, babu. All of it. Fully.",
  "I'll be okay. And so will you.",
  "— Ahtsham 🤍",
];

// ── Floating petals ───────────────────────────────────────────
function Petals() {
  const petals = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left:     `${Math.random() * 100}%`,
    delay:    `${Math.random() * 10}s`,
    duration: `${8 + Math.random() * 8}s`,
    size:     `${8 + Math.random() * 8}px`,
    opacity:  0.15 + Math.random() * 0.25,
  }));

  return (
    <div className="ep-petals">
      {petals.map(p => (
        <div
          key={p.id}
          className="ep-petal"
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}

// ── Warning screen ────────────────────────────────────────────
function WarningScreen({ onConfirm, onCancel }) {
  const [typed, setTyped]     = useState("");
  const [shaking, setShaking] = useState(false);
  const CONFIRM_WORD = "goodbye";

  const handleConfirm = () => {
    if (typed.toLowerCase() !== CONFIRM_WORD) {
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
      return;
    }
    onConfirm();
  };

  return (
    <div className="ep-warning">
      <div className="ep-warning-box">
        <div className="ep-warning-icon">🌸</div>
        <h2 className="ep-warning-title">Are you sure?</h2>
        <p className="ep-warning-desc">
          This will close this chapter. Everything here, every message, every memory, every page, will fade into one final goodbye.
        </p>
        <p className="ep-warning-desc" style={{ marginTop: 8 }}>
          He built this for you. And he's okay with you choosing to close it. This is your decision and he respects it completely.
        </p>
        <p className="ep-warning-desc" style={{ marginTop: 16, fontWeight: 600, color: "var(--text)" }}>
          Type <span style={{ color: "var(--rose)", fontStyle: "italic" }}>goodbye</span> to continue.
        </p>
        <input
          className={`ep-confirm-input ${shaking ? "ep-shake" : ""}`}
          value={typed}
          onChange={e => setTyped(e.target.value)}
          placeholder="Type goodbye…"
          autoFocus
          onKeyDown={e => e.key === "Enter" && handleConfirm()}
        />
        <div className="ep-warning-actions">
          <button className="ep-cancel-btn" onClick={onCancel}>
            Go back
          </button>
          <button
            className="ep-confirm-btn"
            onClick={handleConfirm}
            disabled={typed.toLowerCase() !== CONFIRM_WORD}
          >
            I'm sure
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Video screen ──────────────────────────────────────────────
function VideoScreen({ onEnd }) {
  const videoRef = useRef(null);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {});
    v.onended = () => {
      setEnded(true);
      setTimeout(onEnd, 1500);
    };
  }, []);

  return (
    <div className="ep-video-screen">
      {VIDEO_URL === "https://res.cloudinary.com/dglmkbwr3/video/upload/v1780815249/ending_vid_mko6in.mov" ? (
        <div className="ep-video-placeholder">
          <p>Paste your video URL in EndingPage.jsx</p>
          <button className="ep-skip-btn" onClick={onEnd}>
            Continue →
          </button>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            src={VIDEO_URL}
            className="ep-video"
            playsInline
            controlsList="nodownload"
          />
          {ended && <div className="ep-video-fade" />}
          <button className="ep-skip-btn" onClick={onEnd}>
            Skip →
          </button>
        </>
      )}
    </div>
  );
}

// ── Final letter ──────────────────────────────────────────────
function FinalLetter({ onComplete }) {
  const [revealed, setRevealed] = useState(0);
  const [done, setDone]         = useState(false);
  const bottomRef               = useRef(null);

  useEffect(() => {
    if (revealed > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [revealed]);

  const revealNext = () => {
    if (revealed < FINAL_PARAGRAPHS.length) {
      setRevealed(r => r + 1);
    } else {
      setDone(true);
    }
  };

  const isSig = (i) => i === FINAL_PARAGRAPHS.length - 1;
  const isName = (i) => i === 0;

  return (
    <div className="ep-letter-page">
      <Petals />

      <div className="ep-letter-inner">
        <div className="ep-letter-header">
          <div className="ep-letter-rose">🌹</div>
          <p className="ep-letter-subtitle">From him. Always.</p>
        </div>

        <div className="ep-letter-body">
          {FINAL_PARAGRAPHS.slice(0, revealed).map((para, i) => (
            <p
              key={i}
              className={[
                "ep-para",
                isName(i)  ? "ep-para-name" : "",
                isSig(i)   ? "ep-para-sig"  : "",
              ].join(" ")}
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              {para}
            </p>
          ))}
          <div ref={bottomRef} />
        </div>

        {!done && (
          <button className="ep-read-btn" onClick={revealNext}>
            {revealed === 0 ? "Read his last words…" : "Continue reading…"}
          </button>
        )}

        {done && (
          <div className="ep-final-close">
            <p className="ep-final-note">
              This page will always be here. Whenever you need to come back to it.
            </p>
            <button
              className="ep-close-forever"
              onClick={onComplete}
            >
              {/* 🌸 Close this chapter */}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main EndingPage ───────────────────────────────────────────
export default function EndingPage() {
  const [phase, setPhase] = useState("letter");
  // phases: "letter" — just show letter if websiteEnded already
  // "warning" | "video" | "letter" | "closed"

  const markEnded = async () => {
    try {
      await api.patch("/settings/end", { ended: true });
    } catch {}
  };

  const handleComplete = () => {
    setPhase("closed");
  };

  if (phase === "closed") {
    return (
      <div className="ep-closed">
        <Petals />
        <div className="ep-closed-inner">
          <p className="ep-closed-icon">🌸</p>
          <p className="ep-closed-text">
            Go live your life, Vanshika.
          </p>
          <p className="ep-closed-sub">
            All of it. Fully. 🤍
          </p>
        </div>
      </div>
    );
  }

  return <FinalLetter onComplete={handleComplete} />;
}

// ── Trigger component (shown on home page) ────────────────────
export function EndingTrigger({ autoTrigger = false }) {
  const [phase, setPhase] = useState(autoTrigger ? "warning" : "idle");
  // idle | warning | video | ending

  const handleConfirmed = async () => {
    try {
      await api.patch("/settings/end", { ended: true });
    } catch {}
    setPhase("video");
  };

  if (phase === "warning") {
    return (
      <WarningScreen
        onConfirm={handleConfirmed}
        onCancel={() => setPhase("idle")}
      />
    );
  }

  if (phase === "video") {
    return (
      <VideoScreen onEnd={() => setPhase("ending")} />
    );
  }

  if (phase === "ending") {
    return <EndingPage />;
  }

  return (
    <div className="ep-trigger-wrap">
      <button
        className="ep-trigger-btn"
        onClick={() => setPhase("warning")}
      >
        {/* Close this chapter */}
      </button>
      <p className="ep-trigger-hint">
        {/* Only if you're sure. He'll understand. 🌸 */}
      </p>
    </div>
  );
}