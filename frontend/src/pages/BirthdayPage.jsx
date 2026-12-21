import { useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { gsap } from "gsap";
import { Play, Pause, SkipForward, Volume2, VolumeX, Heart } from "lucide-react";
import "./BirthdayPage.css";

// ─────────────────────────────────────────────────────────────
// REPLACE THESE WITH YOUR REAL CONTENT LATER
// ─────────────────────────────────────────────────────────────
const PHOTOS = [
  { url: "https://res.cloudinary.com/dglmkbwr3/image/upload/v1783361414/suyjqrm8f76911k6h5pc.jpg", caption: "The day everything changed 🌸" },
  { url: "https://res.cloudinary.com/dglmkbwr3/image/upload/v1783361413/stswjcjsrfuqxrabcls6.jpg", caption: "You make ordinary days feel like magic ✨" },
  { url: "https://res.cloudinary.com/dglmkbwr3/image/upload/v1783360527/txjjinxfyyk6zto1frxz.png", caption: "I'd choose this, every single time 💕" },
  { url: "https://res.cloudinary.com/dglmkbwr3/image/upload/v1783361513/nq8uhdrzfbhyhtnpi26p.jpg", caption: "Distance is just a number when you feel this close 🤍" },
  { url: "https://res.cloudinary.com/dglmkbwr3/image/upload/v1783360596/wapfhyew7rhimusc8uml.jpg", caption: "You're my favourite thought 🌙" },
];

const VIDEOS = [
  
  {
    url: "#", // Replace with your Cloudinary URL
    label: "What I really want to say 🤍",
    from: "Ahtsham",
  },
];

const LOVE_THINGS = [
  { emoji: "👁️", text: "Your eyes — the first thing I noticed and the last thing I forget" },
  { emoji: "🎙️", text: "Your voice — it does something to me I still can't explain" },
  { emoji: "😂", text: "The way you laugh when something is genuinely funny" },
  { emoji: "🧠", text: "How smart you are, even when you don't realize it" },
  { emoji: "💪", text: "Your strength — carrying so much while still showing up" },
  { emoji: "🥺", text: "The way you get emotional over small things" },
  { emoji: "📱", text: "How you'd show me everything — your room, your earrings, your world" },
  { emoji: "🌙", text: "That you said my name at 2:30am like it meant something" },
  { emoji: "✨", text: "The version of you that only I get to see" },
  { emoji: "🤍", text: "That you exist at all — that's the whole thing" },
];

const SONGS = [
  "https://res.cloudinary.com/dglmkbwr3/video/upload/v1775815846/I_have_got_my_eyes_on_you_ljieag.mp3",
  "https://res.cloudinary.com/dglmkbwr3/video/upload/v1775815659/I_Wanna_Be_Yours_Arctic_Monkeys_Slowed_Reverb_lyrics_edit_lyricvideo_songedits_teJpCLP5ewA_cpl6hd.mp3",
  "https://res.cloudinary.com/dglmkbwr3/video/upload/v1775815657/yung_kai_-_blue_Lyrics_4adZ7AguVcw_zq5y7x.mp3",
];

const LETTER_LINES = [
  "Hey",
  "Happy Birthday, babu.",
  "I wish I was there. I genuinely wish I was there, to see your face, to hear your voice, to be the first person you see today.",
  "But since I can't be, I built this.",
  "You've had a hard year. You've carried things no one your age should have to carry. And you did it bravely and I really am proud of u",
  
  "Whatever this year brings I'll be here.",
  "Always.",
  "Happy Birthday, Parvini. 🌸",
  "— Ahtsham 💕",
];

// ─────────────────────────────────────────────────────────────
// ACT 1 — ARRIVAL
// ─────────────────────────────────────────────────────────────
function ActArrival({ onNext }) {
  const titleRef = useRef(null);
  const subRef   = useRef(null);
  const btnRef   = useRef(null);

  useEffect(() => {
    // Confetti burst
    const burst = () => {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 },
        colors: ["#f9a8d4", "#e8647a", "#c9a55a", "#a78bfa", "#ffffff"],
      });
    };

    setTimeout(burst, 800);
    setTimeout(burst, 1600);
    setTimeout(burst, 2400);

    // GSAP title animation
    if (titleRef.current) {
      gsap.fromTo(titleRef.current,
        { opacity: 0, y: 60, scale: 0.8 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "back.out(1.7)", delay: 0.3 }
      );
    }
    if (subRef.current) {
      gsap.fromTo(subRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: "power2.out", delay: 1.2 }
      );
    }
    if (btnRef.current) {
      gsap.fromTo(btnRef.current,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2)", delay: 2.2 }
      );
    }
  }, []);

  return (
    <div className="bd-act bd-act-arrival">
      <FloatingBalloons />
      <Stars />
      <div className="bd-arrival-content">
        <div className="bd-cake">🎂</div>
        <h1 ref={titleRef} className="bd-main-title">
          Happy Birthday<br />
          <span className="bd-name-glow">Dumboo</span>
        </h1>
        <p ref={subRef} className="bd-arrival-sub">
          January 30th. The day you actually arrived in the world.<br />
          glad you did. 💕 <br />
        </p>
        <button ref={btnRef} className="bd-start-btn" onClick={onNext}>
          <Heart size={18} fill="currentColor" />
          Begin 🌸
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ACT 2 — MEMORY LANE (photos)
// ─────────────────────────────────────────────────────────────
function ActMemories({ onNext }) {
  const [current, setCurrent] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current) {
      gsap.fromTo(imgRef.current,
        { opacity: 0, scale: 1.05 },
        { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" }
      );
    }
  }, [current]);

  const next = () => {
    if (transitioning) return;
    setTransitioning(true);
    if (imgRef.current) {
      gsap.to(imgRef.current, {
        opacity: 0, x: -40, duration: 0.4, ease: "power2.in",
        onComplete: () => {
          if (current >= PHOTOS.length - 1) { onNext(); return; }
          setCurrent(c => c + 1);
          setTransitioning(false);
          gsap.set(imgRef.current, { x: 40 });
        }
      });
    }
  };

  const photo = PHOTOS[current];

  return (
    <div className="bd-act bd-act-memories">
      <div className="bd-memories-header">
        <p className="bd-act-label">📸 A few of my favourite things</p>
        <span className="bd-photo-count">{current + 1} / {PHOTOS.length}</span>
      </div>

      <div className="bd-photo-frame" ref={imgRef}>
        <img src={photo.url} alt="" className="bd-photo" />
        <div className="bd-photo-caption">{photo.caption}</div>
      </div>

      <div className="bd-photo-dots">
        {PHOTOS.map((_, i) => (
          <div key={i} className={`bd-dot ${i === current ? "active" : ""}`} />
        ))}
      </div>

      <button className="bd-next-btn" onClick={next}>
        {current < PHOTOS.length - 1 ? "Next Memory →" : "Continue →"}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ACT 3 — VIDEO MESSAGES
// ─────────────────────────────────────────────────────────────
function ActVideos({ onNext }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded]     = useState(false);
  const videoRef = useRef(null);
  const video = VIDEOS[current];

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) { videoRef.current.pause(); setPlaying(false); }
    else { videoRef.current.play(); setPlaying(true); }
  };

  const handleEnded = () => { setPlaying(false); setEnded(true); };

  const nextVideo = () => {
    if (current < VIDEOS.length - 1) {
      setCurrent(c => c + 1);
      setPlaying(false);
      setEnded(false);
    } else {
      onNext();
    }
  };

  return (
    <div className="bd-act bd-act-videos">
      <p className="bd-act-label">🎬 He recorded something for you</p>

      <div className="bd-video-card">
        <div className="bd-video-from">
          <div className="bd-video-avatar">A</div>
          <div>
            <p className="bd-video-name">{video.from}</p>
            <p className="bd-video-label">{video.label}</p>
          </div>
        </div>

        <div className="bd-video-wrap" onClick={togglePlay}>
          <video
            ref={videoRef}
            src={video.url}
            className="bd-video"
            playsInline
            onEnded={handleEnded}
          />
          {!playing && (
            <div className="bd-video-overlay">
              <div className="bd-play-circle">
                <Play size={28} fill="white" />
              </div>
            </div>
          )}
        </div>

        <div className="bd-video-controls">
          <button className="bd-ctrl-btn" onClick={togglePlay}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          {ended && (
            <button className="bd-next-btn" onClick={nextVideo}>
              {current < VIDEOS.length - 1 ? "Next Video →" : "Continue →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ACT 4 — THINGS I LOVE ABOUT YOU
// ─────────────────────────────────────────────────────────────
function ActLoveThings({ onNext }) {
  const [revealed, setRevealed] = useState(0);
  const cardRefs = useRef([]);

  const reveal = () => {
    if (revealed >= LOVE_THINGS.length) { onNext(); return; }
    const i = revealed;
    setRevealed(r => r + 1);
    setTimeout(() => {
      if (cardRefs.current[i]) {
        gsap.fromTo(cardRefs.current[i],
          { opacity: 0, y: 30, rotateY: -15 },
          { opacity: 1, y: 0, rotateY: 0, duration: 0.6, ease: "back.out(1.5)" }
        );
      }
    }, 50);
  };

  return (
    <div className="bd-act bd-act-love">
      <p className="bd-act-label">🤍 Things he loves about you</p>
      <p className="bd-act-sub">Tap to reveal each one</p>

      <div className="bd-love-grid">
        {LOVE_THINGS.slice(0, revealed).map((item, i) => (
          <div
            key={i}
            ref={el => cardRefs.current[i] = el}
            className="bd-love-card"
          >
            <span className="bd-love-emoji">{item.emoji}</span>
            <p className="bd-love-text">{item.text}</p>
          </div>
        ))}
      </div>

      <button className="bd-next-btn" onClick={reveal} style={{ marginTop: 24 }}>
        {revealed === 0
          ? "Start revealing 💕"
          : revealed < LOVE_THINGS.length
            ? `Reveal next (${revealed}/${LOVE_THINGS.length})`
            : "Continue →"
        }
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ACT 5 — BIRTHDAY LETTER
// ─────────────────────────────────────────────────────────────
function ActLetter({ onNext }) {
  const [lines, setLines] = useState(0);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (lines < LETTER_LINES.length) {
      const t = setTimeout(() => setLines(l => l + 1), 1400);
      return () => clearTimeout(t);
    }
  }, [lines]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  return (
    <div className="bd-act bd-act-letter">
      <p className="bd-act-label">💌 A letter for you</p>

      <div className="bd-letter-paper">
        <div className="bd-letter-rose">🌹</div>
        <div className="bd-letter-lines">
          {LETTER_LINES.slice(0, lines).map((line, i) => (
            <p
              key={i}
              className={`bd-letter-line ${i === 0 ? "bd-letter-name" : ""} ${i === LETTER_LINES.length - 1 ? "bd-letter-sig" : ""}`}
            >
              {line}
            </p>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {lines >= LETTER_LINES.length && (
        <button className="bd-next-btn" onClick={onNext} style={{ marginTop: 20 }}>
          One more thing… →
        </button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ACT 6 — GRAND FINALE
// ─────────────────────────────────────────────────────────────
function ActFinale({ onDone }) {
  const titleRef = useRef(null);

  useEffect(() => {
    // Fireworks
    const fire = (particleRatio, opts) => confetti({
      ...opts,
      origin: { y: 0.7 },
      particleCount: Math.floor(200 * particleRatio),
      colors: ["#f9a8d4", "#e8647a", "#c9a55a", "#a78bfa", "#60a5fa", "#34d399"],
    });

    const fireworks = () => {
      fire(0.25, { spread: 26, startVelocity: 55 });
      fire(0.20, { spread: 60 });
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
      fire(0.10, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
      fire(0.10, { spread: 120, startVelocity: 45 });
    };

    fireworks();
    const id1 = setTimeout(fireworks, 1200);
    const id2 = setTimeout(fireworks, 2400);

    if (titleRef.current) {
      gsap.fromTo(titleRef.current,
        { opacity: 0, scale: 0.5, y: 40 },
        { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: "elastic.out(1, 0.5)", delay: 0.3 }
      );
    }

    return () => { clearTimeout(id1); clearTimeout(id2); };
  }, []);

  return (
    <div className="bd-act bd-act-finale">
      <Stars />
      <FloatingBalloons />

      <div ref={titleRef} className="bd-finale-content">
        <div className="bd-finale-cake">🎂✨🎂</div>
        <h1 className="bd-finale-title">
          Happy Birthday,<br />
          <span className="bd-name-glow">Dumboo 💕</span>
        </h1>
        <p className="bd-finale-sub">
          From Greater Noida, with everything he has.
        </p>
        <p className="bd-finale-sig">— Ahtsham 🤍</p>

        <button className="bd-done-btn" onClick={onDone}>
          <Heart size={16} fill="currentColor" />
          Go to our world
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DECORATIONS
// ─────────────────────────────────────────────────────────────
function Stars() {
  const stars = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    top:  `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: `${1 + Math.random() * 2}px`,
    delay: `${Math.random() * 4}s`,
    dur:   `${2 + Math.random() * 3}s`,
  }));

  return (
    <div className="bd-stars">
      {stars.map(s => (
        <div key={s.id} className="bd-star"
          style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay, animationDuration: s.dur }}
        />
      ))}
    </div>
  );
}

function FloatingBalloons() {
  const balloons = ["🎈","🎀","🎊","🎉","💕","✨","🌸","💗"];
  return (
    <div className="bd-balloons">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="bd-balloon"
          style={{
            left: `${5 + i * 8}%`,
            animationDelay: `${i * 0.4}s`,
            animationDuration: `${6 + Math.random() * 4}s`,
            fontSize: `${1.2 + Math.random() * 1}rem`,
          }}
        >
          {balloons[i % balloons.length]}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MUSIC PLAYER (background, minimal UI)
// ─────────────────────────────────────────────────────────────
function BgMusic({ act }) {
  const audioRef = useRef(null);
  const [muted, setMuted]       = useState(false);
  const [started, setStarted]   = useState(false);
  const songIdx = Math.min(act, SONGS.length - 1);

  useEffect(() => {
    if (!started || !audioRef.current) return;
    audioRef.current.src = SONGS[songIdx];
    audioRef.current.volume = 0.3;
    audioRef.current.play().catch(() => {});
  }, [songIdx, started]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted]);

  const start = () => {
    setStarted(true);
    if (audioRef.current) {
      audioRef.current.src = SONGS[0];
      audioRef.current.volume = 0.3;
      audioRef.current.loop = true;
      audioRef.current.play().catch(() => {});
    }
  };

  return (
    <>
      <audio ref={audioRef} loop />
      {!started && (
        <button className="bd-music-start" onClick={start}>
          🎵 Play music
        </button>
      )}
      {started && (
        <button className="bd-mute-btn" onClick={() => setMuted(m => !m)}>
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// PROGRESS BAR
// ─────────────────────────────────────────────────────────────
function ProgressBar({ act, total }) {
  const pct = ((act) / total) * 100;
  return (
    <div className="bd-progress-bar">
      <div className="bd-progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN BIRTHDAY PAGE
// ─────────────────────────────────────────────────────────────
const ACTS = ["arrival", "memories", "videos", "love", "letter", "finale"];

export default function BirthdayPage({ onDone }) {
  const [act, setAct] = useState(0);

  const next = () => setAct(a => Math.min(a + 1, ACTS.length - 1));

  return (
    <div className="bd-page">
      <ProgressBar act={act} total={ACTS.length} />
      <BgMusic act={Math.floor(act / 2)} />

      <div className="bd-acts-wrap">
        {act === 0 && <ActArrival  onNext={next} />}
        {act === 1 && <ActMemories onNext={next} />}
        {act === 2 && <ActVideos   onNext={next} />}
        {act === 3 && <ActLoveThings onNext={next} />}
        {act === 4 && <ActLetter   onNext={next} />}
        {act === 5 && <ActFinale   onDone={onDone} />}
      </div>
    </div>
  );
}