import { useState, useEffect, useRef } from "react";
import "./LoveAnimationPage.css";

// ── Song URLs ─────────────────────────────────────────────────
const SONGS = [
  {
    url: "/songs/song1.mp3",
    title: "I've Got My Eyes On You",
  },
  {
    url: "/songs/song2.mp3",
    title: "I Wanna Be Yours",
  },
  {
    url: "/songs/song3.mp3",
    title: "Blue",
  },
];

// ── Scenes definition ─────────────────────────────────────────
const SCENES = [
  {
    id: "opening",
    song: 0,
    duration: 5000,
    type: "typewriter",
    lines: [
      { text: "Hey.", delay: 0, size: "xl", color: "rose" },
      { text: "Yeah, you.", delay: 1200, size: "lg", color: "soft" },
      { text: "Don't close this.", delay: 2400, size: "md", color: "soft" },
      { text: "We need to talk.", delay: 3600, size: "lg", color: "rose" },
    ],
  },
  {
    id: "her_name",
    song: 0,
    duration: 5000,
    type: "name_reveal",
    lines: [
      { text: "About a girl.", delay: 1000, size: "md", color: "soft" },
      { text: "Dumboo.", delay: 1500, size: "xxl", color: "glow" },
    ],
  },
  {
    id: "quiz_1",
    song: 0,
    duration: 0,
    type: "quiz",
    question: "Quick question before we begin —",
    subquestion: "Right now, in this exact moment, how much are you missing him?",
    options: [
      { label: "A little 🥱", response: "Liar. 🙂" },
      { label: "A lot 🥺", response: "Yeah. He knows." },
      { label: "Embarrassingly much 😭", response: "Good. Same. 💕" },
      { label: "I'm not telling you 😤", response: "Your eyes already did. 🤍" },
    ],
    afterResponse: "He feels it too. Every second of every day.",
  },
  {
    id: "eyes",
    song: 0,
    duration: 6000,
    type: "typewriter",
    lines: [
      { text: "Can we talk about her eyes for a second.", delay: 0, size: "md", color: "soft" },
      { text: "He noticed them first.", delay: 1800, size: "md", color: "soft" },
      { text: "Just one look.", delay: 3000, size: "lg", color: "rose" },
      { text: "He hasn't stopped noticing since.", delay: 4500, size: "md", color: "soft" },
    ],
  },
  {
    id: "voice",
    song: 0,
    duration: 6000,
    type: "typewriter",
    lines: [
      { text: "And her voice.", delay: 0, size: "lg", color: "rose" },
      { text: "One hello from her —", delay: 1500, size: "md", color: "soft" },
      { text: "and his whole day gets better.", delay: 2800, size: "md", color: "soft" },
      { text: "It still does.", delay: 4200, size: "md", color: "rose" },
    ],
  },
  {
    id: "things_he_hates",
    song: 1,
    duration: 0,
    type: "hate_list",
    intro: "Fun facts about him. Things he genuinely hates.",
    items: [
      { hate: "He hates cringe talks.", love: "But with her, he loves every one of them." },
      { hate: "He hates jealousy.", love: "Yet he gets jealous even of her female friends. Only for her." },
      { hate: "He hates waiting.", love: "But for her reply, he would wait all night." },
      { hate: "He hates saying sorry.", love: "But he would say it first, just to see Dumboo smile." },
    ],
  },
  {
    id: "quiz_2",
    song: 1,
    duration: 0,
    type: "quiz",
    question: "Okay real talk —",
    subquestion: "When something good happens, who do you want to tell first?",
    options: [
      { label: "My best friend 👯", response: "Sure. And after that? 😏" },
      { label: "My family 👨‍👩‍👧", response: "Obviously. And then? 🙃" },
      { label: "Him. Always him. 🤍", response: "Yeah. He knows that too. 💕" },
      { label: "Nobody 🤐", response: "You literally just told him by being here. 🌸" },
    ],
    afterResponse: "He wants to be that person. For every good thing. For every hard thing.",
  },
  {
    id: "song_moment",
    song: 1,
    duration: 7000,
    type: "song_visual",
    songTitle: "I Wanna Be Yours",
    lines: [
      { text: "This song.", delay: 0, size: "lg", color: "soft" },
      { text: "It reminds him of her.", delay: 2000, size: "md", color: "soft" },
      { text: "Every single time.", delay: 3800, size: "md", color: "rose" },
      { text: "Now you know.", delay: 5600, size: "md", color: "glow" },
    ],
  },
  {
    id: "world_against",
    song: 2,
    duration: 0,
    type: "world_scene",
    lines_before: [
      "Life gets busy.",
      "Days get long.",
      "Not everything goes to plan.",
      "Some moments feel heavy.",
    ],
    response: "He has one thing to say about all of it.",
    big_text: "Still you.",
    after: "On the easy days and the hard ones.\nAlways you.",
  },
  {
    id: "admission",
    song: 2,
    duration: 7000,
    type: "typewriter",
    lines: [
      { text: "He can't promise every day will be perfect.", delay: 0, size: "md", color: "soft" },
      { text: "But he can promise", delay: 2000, size: "md", color: "soft" },
      { text: "his time.", delay: 3000, size: "lg", color: "rose" },
      { text: "His care.", delay: 4000, size: "lg", color: "rose" },
      { text: "And his whole heart.", delay: 5500, size: "md", color: "soft" },
      { text: "He's not going anywhere.", delay: 6500, size: "lg", color: "glow" },
    ],
  },
  {
    id: "quiz_3",
    song: 2,
    duration: 0,
    type: "quiz",
    question: "Last question. Most important one.",
    subquestion: "On a hard day, who do you want beside you?",
    options: [
      { label: "Everyone 🌍", response: "Really? Everyone? 😌" },
      { label: "Some people 🤷", response: "Some. Not all. He noticed." },
      { label: "Barely anyone 😔", response: "He knows. He was watching. He stayed." },
      { label: "Him. Just him. 🤍", response: "Yes. And that's never changing. 💕" },
    ],
    afterResponse: "Whatever comes next — he will be in that list. Always.",
  },
  {
    id: "final_letter",
    song: 2,
    duration: 0,
    type: "final_letter",
    paragraphs: [
      "Dumboo.",
      "I am not always good with words, so let me keep this simple and true.",
      "You are my favourite part of every day. Your smile fixes my mood, and your voice feels like home.",
      "I love the big moments with you, and the small silly ones even more.",
      "Yes, I get jealous. It is only because you matter so much to me.",
      "Whatever comes next, I want to face it with you, and be on your side through it.",
      "Go eat something, babu. And take care of yourself for me.",
      "I love you, Acchu.",
      "Aditya 💕",
    ],
  },
  {
    id: "closer",
    song: 2,
    duration: 0,
    type: "closer",
    lines: [
      "Okay.",
      "Emotional part is officially over.",
      "Go drink some water.",
      "Eat something real.",
      "And know that somewhere right now",
      "he's thinking of you.",
      "He always is.",
      "Now smile. 💕",
    ],
  },
];

// ── Floating particles ────────────────────────────────────────
function Particles() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left:     `${Math.random() * 100}%`,
    delay:    `${Math.random() * 8}s`,
    duration: `${6 + Math.random() * 6}s`,
    symbol:   ["💕","✨","🌸","💗","🤍","💫"][Math.floor(Math.random() * 6)],
    size:     `${10 + Math.random() * 10}px`,
  }));

  return (
    <div className="la-particles">
      {particles.map(p => (
        <div
          key={p.id}
          className="la-particle"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            fontSize: p.size,
          }}
        >
          {p.symbol}
        </div>
      ))}
    </div>
  );
}

// ── Typewriter text ───────────────────────────────────────────
function TypewriterLine({ text, size, color, delay, onDone }) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted]     = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        onDone?.();
      }
    }, 35);
    return () => clearInterval(interval);
  }, [started, text]);

  return (
    <div
      className={`la-line la-size-${size} la-color-${color}`}
      style={{ opacity: started ? 1 : 0, transition: "opacity 0.4s" }}
    >
      {displayed}
      {started && displayed.length < text.length && (
        <span className="la-cursor">|</span>
      )}
    </div>
  );
}

// ── Scene: Typewriter ─────────────────────────────────────────
function SceneTypewriter({ scene, onNext }) {
  const [doneCount, setDoneCount] = useState(0);
  const allDone = doneCount >= scene.lines.length;

  useEffect(() => {
    if (!allDone) return;
    const t = setTimeout(onNext, 1800);
    return () => clearTimeout(t);
  }, [allDone]);

  return (
    <div className="la-scene la-scene-typewriter">
      <div className="la-lines">
        {scene.lines.map((line, i) => (
          <TypewriterLine
            key={i}
            text={line.text}
            size={line.size}
            color={line.color}
            delay={line.delay}
            onDone={() => setDoneCount(c => c + 1)}
          />
        ))}
      </div>
      {allDone && (
        <button className="la-next-btn" onClick={onNext}>
          Continue →
        </button>
      )}
    </div>
  );
}

// ── Scene: Name Reveal ────────────────────────────────────────
function SceneNameReveal({ scene, onNext }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = scene.lines.map((line, i) =>
      setTimeout(() => setStep(i + 1), line.delay + 800)
    );
    const end = setTimeout(onNext, 5500);
    return () => { timers.forEach(clearTimeout); clearTimeout(end); };
  }, []);

  return (
    <div className="la-scene la-scene-name">
      {scene.lines.map((line, i) => (
        <div
          key={i}
          className={`la-line la-size-${line.size} la-color-${line.color} la-fade-in`}
          style={{ opacity: step > i ? 1 : 0, transition: "opacity 0.8s ease, transform 0.8s ease", transform: step > i ? "translateY(0)" : "translateY(20px)" }}
        >
          {line.text}
        </div>
      ))}
    </div>
  );
}

// ── Scene: Quiz ───────────────────────────────────────────────
function SceneQuiz({ scene, onNext }) {
  const [selected, setSelected] = useState(null);
  const [showAfter, setShowAfter] = useState(false);

  const pick = (opt) => {
    setSelected(opt);
    setTimeout(() => setShowAfter(true), 1200);
  };

  return (
    <div className="la-scene la-scene-quiz">
      <p className="la-quiz-intro">{scene.question}</p>
      <p className="la-quiz-question">{scene.subquestion}</p>

      {!selected ? (
        <div className="la-quiz-options">
          {scene.options.map((opt, i) => (
            <button
              key={i}
              className="la-quiz-opt"
              onClick={() => pick(opt)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="la-quiz-response">
          <p className="la-quiz-answer">{selected.response}</p>
          {showAfter && (
            <>
              <p className="la-quiz-after">{scene.afterResponse}</p>
              <button className="la-next-btn" onClick={onNext}>
                Continue →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Scene: Hate list ──────────────────────────────────────────
function SceneHateList({ scene, onNext }) {
  const [revealed, setRevealed] = useState(0);
  const [showNext, setShowNext] = useState(false);

  const revealNext = () => {
    if (revealed < scene.items.length) {
      setRevealed(r => r + 1);
    }
    if (revealed >= scene.items.length - 1) {
      setShowNext(true);
    }
  };

  return (
    <div className="la-scene la-scene-hate">
      <p className="la-hate-intro">{scene.intro}</p>

      <div className="la-hate-list">
        {scene.items.slice(0, revealed).map((item, i) => (
          <div key={i} className="la-hate-item">
            <p className="la-hate-text">❌ {item.hate}</p>
            <p className="la-love-text">💕 {item.love}</p>
          </div>
        ))}
      </div>

      {revealed < scene.items.length && (
        <button className="la-reveal-btn" onClick={revealNext}>
          {revealed === 0 ? "Let's see…" : "And…"}
        </button>
      )}

      {showNext && (
        <button className="la-next-btn" onClick={onNext}>
          Continue →
        </button>
      )}
    </div>
  );
}

// ── Scene: Song visual ────────────────────────────────────────
function SceneSongVisual({ scene, onNext }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    scene.lines.forEach((line, i) => {
      setTimeout(() => setStep(i + 1), line.delay);
    });
    const end = setTimeout(onNext, 8000);
    return () => clearTimeout(end);
  }, []);

  return (
    <div className="la-scene la-scene-song">
      <div className="la-song-visual">
        <div className="la-song-rings">
          <div className="la-ring r1" />
          <div className="la-ring r2" />
          <div className="la-ring r3" />
        </div>
        <p className="la-song-title">{scene.songTitle}</p>
      </div>
      <div className="la-song-lines">
        {scene.lines.map((line, i) => (
          <div
            key={i}
            className={`la-line la-size-${line.size} la-color-${line.color}`}
            style={{
              opacity: step > i ? 1 : 0,
              transform: step > i ? "translateY(0)" : "translateY(16px)",
              transition: "all 0.8s ease",
            }}
          >
            {line.text}
          </div>
        ))}
      </div>
      {step >= scene.lines.length && (
        <button className="la-next-btn" onClick={onNext}>Continue →</button>
      )}
    </div>
  );
}

// ── Scene: World Against ──────────────────────────────────────
function SceneWorldAgainst({ scene, onNext }) {
  const [step, setStep] = useState(0);
  const [showBig, setShowBig] = useState(false);
  const [showAfter, setShowAfter] = useState(false);

  const advance = () => {
    if (step < scene.lines_before.length) {
      setStep(s => s + 1);
    } else if (!showBig) {
      setShowBig(true);
      setTimeout(() => setShowAfter(true), 1800);
    }
  };

  return (
    <div className="la-scene la-scene-world">
      <div className="la-world-lines">
        {scene.lines_before.slice(0, step).map((line, i) => (
          <p key={i} className="la-world-line la-fade-in">{line}</p>
        ))}
      </div>

      {step < scene.lines_before.length && (
        <button className="la-tap-btn" onClick={advance}>Tap to continue</button>
      )}

      {step >= scene.lines_before.length && !showBig && (
        <button className="la-tap-btn" onClick={advance}>{scene.response}</button>
      )}

      {showBig && (
        <div className="la-big-text-wrap">
          <p className="la-big-text">{scene.big_text}</p>
          {showAfter && (
            <>
              <p className="la-world-after">{scene.after}</p>
              <button className="la-next-btn" onClick={onNext}>Continue →</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── Scene: Final Letter ───────────────────────────────────────
function SceneFinalLetter({ scene, onNext }) {
  const [revealed, setRevealed] = useState(1);
  const [allDone, setAllDone]   = useState(false);

  const revealNext = () => {
    if (revealed < scene.paragraphs.length) {
      setRevealed(r => r + 1);
    } else {
      setAllDone(true);
    }
  };

  return (
    <div className="la-scene la-scene-letter">
      <div className="la-letter-paper">
        <div className="la-letter-header">💕</div>
        <div className="la-letter-body">
          {scene.paragraphs.slice(0, revealed).map((para, i) => (
            <p
              key={i}
              className={`la-letter-para ${i === 0 ? "la-letter-name" : ""} ${i === scene.paragraphs.length - 1 ? "la-letter-sig" : ""}`}
              style={{ animation: "fadeInUp 0.6s ease forwards" }}
            >
              {para}
            </p>
          ))}
        </div>

        {!allDone && (
          <button className="la-letter-next" onClick={revealNext}>
            {revealed < scene.paragraphs.length ? "Read on…" : "…"}
          </button>
        )}

        {allDone && (
          <button className="la-next-btn" style={{ marginTop: 24 }} onClick={onNext}>
            <span>💕</span> I read it.
          </button>
        )}
      </div>
    </div>
  );
}

// ── Scene: Closer ─────────────────────────────────────────────
function SceneCloser({ scene, onDone }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    scene.lines.forEach((_, i) => {
      setTimeout(() => setStep(i + 1), i * 1200);
    });
  }, []);

  return (
    <div className="la-scene la-scene-closer">
      {scene.lines.map((line, i) => (
        <p
          key={i}
          className="la-closer-line"
          style={{
            opacity: step > i ? 1 : 0,
            transform: step > i ? "translateY(0)" : "translateY(12px)",
            transition: "all 0.6s ease",
            transitionDelay: `${i * 0.1}s`,
          }}
        >
          {line}
        </p>
      ))}
      {step >= scene.lines.length && (
        <button className="la-done-btn" onClick={onDone}>
          <span>🤍</span> I know he is.
        </button>
      )}
    </div>
  );
}

// ── Progress dots ─────────────────────────────────────────────
function ProgressDots({ total, current }) {
  return (
    <div className="la-progress">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`la-dot ${i < current ? "la-dot-done" : ""} ${i === current ? "la-dot-active" : ""}`}
        />
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────
export default function LoveAnimationPage({ onDone }) {
  const [sceneIdx, setSceneIdx]   = useState(0);
  const [started, setStarted]     = useState(false);
  const [muted, setMuted]         = useState(false);
  const audioRef                  = useRef(null);
  const currentSongRef            = useRef(-1);

  const scene = SCENES[sceneIdx];

  // Handle song transitions
  useEffect(() => {
    if (!started || !scene) return;
    const songIdx = scene.song ?? 0;
    if (songIdx !== currentSongRef.current) {
      currentSongRef.current = songIdx;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = SONGS[songIdx].url;
        audioRef.current.volume = 0.35;
        audioRef.current.loop = true;
        if (!muted) audioRef.current.play().catch(() => {});
      }
    }
  }, [sceneIdx, started, muted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
  }, [muted]);

  const goNext = () => {
    if (sceneIdx < SCENES.length - 1) {
      setSceneIdx(i => i + 1);
    }
  };

  const renderScene = () => {
    switch (scene.type) {
      case "typewriter":   return <SceneTypewriter    scene={scene} onNext={goNext} />;
      case "name_reveal":  return <SceneNameReveal    scene={scene} onNext={goNext} />;
      case "quiz":         return <SceneQuiz          scene={scene} onNext={goNext} />;
      case "hate_list":    return <SceneHateList      scene={scene} onNext={goNext} />;
      case "song_visual":  return <SceneSongVisual    scene={scene} onNext={goNext} />;
      case "world_scene":  return <SceneWorldAgainst  scene={scene} onNext={goNext} />;
      case "final_letter": return <SceneFinalLetter   scene={scene} onNext={goNext} />;
      case "closer":       return <SceneCloser        scene={scene} onDone={onDone} />;
      default:             return null;
    }
  };

  if (!started) {
    return (
      <div className="la-start-screen">
        <Particles />
        <div className="la-start-content">
          <div className="la-start-heart">💕</div>
          <h1 className="la-start-title">He made something for you.</h1>
          <p className="la-start-sub">Put your earphones in. Find a quiet moment.</p>
          <p className="la-start-sub2">This one's just for you, Dumboo. 🤍</p>
          <button
            className="la-start-btn"
            onClick={() => {
              setStarted(true);
              if (audioRef.current) {
                audioRef.current.src = SONGS[0].url;
                audioRef.current.volume = 0.35;
                audioRef.current.loop = true;
                audioRef.current.play().catch(() => {});
              }
            }}
          >
            I'm ready. ✨
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="la-page">
      <audio ref={audioRef} loop />
      <Particles />

      {/* Controls */}
      <div className="la-controls">
        <button className="la-mute-btn" onClick={() => setMuted(m => !m)}>
          {muted ? "🔇" : "🔊"}
        </button>
      </div>

      <ProgressDots total={SCENES.length} current={sceneIdx} />

      <div className="la-scene-wrap">
        {renderScene()}
      </div>
    </div>
  );
}