import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Volume2, VolumeX, ChevronDown, BookOpen, Feather } from "lucide-react";
import "./LettersPage.css";

// ─────────────────────────────────────────────────────────────
// THE LETTERS — written in Ahtsham's voice, dark romantic style
// ─────────────────────────────────────────────────────────────
const LETTERS = [
  {
    number: "I",
    date: "18 April",
    title: "Talking To You",
    quote: "Some people enter a room. You entered my entire world.",
    body: [
      "Vanshika,",
    
      "I don't even know why I'm writing this. I just couldn't sleep and I didn't want to scroll my phone like an idiot so here I am. Talking to you. Even though you're not here.",

      "There's a song playing and it's doing that thing where it makes you feel everything all at once and you can't explain it to anyone so you just sit with it. I hate that. I also kind of like it.",

      "I'm not in a bad mood or anything. I'm just in that 3am place where everything feels a little too real and a little too quiet at the same time. You know that place. We used to be in it together on call. Now I'm in it alone and it's significantly less fun.",

      "I have a bad habit, I can't keep things in me which I want to say, Alright I'll just say it. The jealousy thing is real and I know it's annoying and I know it doesn't make sense half the time and I also cannot always stop it from happening. That's the honest version. No explanation. Just facts. And this jealousy wali thing is taking me away from you slowly slowly. Wish you were a boy to understand this better. But you're not and I have to deal with it. So here I am dealing with it and trying to be honest about it.",

      "Some guy's name comes up and something in me just switches. I go quiet or I say something dumb and then feel terrible about it two minutes later. I know. I KNOW. You don't have to tell me.",

      "It doesn't come from not trusting you neither It come from that you don't love me,  It comes from caring too much probably. Which sounds like an excuse but I genuinely don't have a better word for it at 3am.",

      "Real talk — some days I'm so full of things to say to you I don't know where to start. And some days I just open this and sit there like a fool and close it. Both of those are me. I'm not always at full volume.",

      "I think sometimes you might feel the shift and think something's wrong with me. It's not. I get tired. I get in my head. The energy goes up and down like network signal and I can't always control that.",

      "But low signal is not no signal. I need you to know that difference. Because even on the days I'm quiet, I haven't gone anywhere. I'm just being quiet.",

      "Last thing and I'll keep it short because I've already said everything twice probably.",

      "You once told me you don't believe in love and all that. And then at 2:30am you said I love you Ahaitsham promise you won't break my heart. I think about that a lot. The distance between those two things. That's the whole story right there.",

      "I'm still here. Same person. Still impossibly annoyed when I hear certain names, still bad at pretending I'm fine when I'm not, still the guy who named you Parvini out of three names because one wasn't enough for you.",

      "It's almost 4am. Song just changed. This one's better.",

      "Goodnight",
      "— Ahtsham"
    ]
  }
];


// ─────────────────────────────────────────────────────────────
// Typewriter hook
// ─────────────────────────────────────────────────────────────
function useTypewriter(text, speed = 18, active = false) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const idxRef = useRef(0);

  useEffect(() => {
    if (!active) return;
    setDisplayed("");
    setDone(false);
    idxRef.current = 0;

    const tick = () => {
      idxRef.current++;
      setDisplayed(text.slice(0, idxRef.current));
      if (idxRef.current >= text.length) {
        setDone(true);
        return;
      }
      const delay = text[idxRef.current - 1] === "." || text[idxRef.current - 1] === "," ? speed * 6 : speed;
      timeoutRef.current = setTimeout(tick, delay);
    };

    const timeoutRef = { current: null };
    timeoutRef.current = setTimeout(tick, speed);
    return () => clearTimeout(timeoutRef.current);
  }, [text, active]);

  return { displayed, done };
}

// ─────────────────────────────────────────────────────────────
// Paragraph component — each paragraph types itself out
// ─────────────────────────────────────────────────────────────
function TypedParagraph({ text, onDone, isActive }) {
  const { displayed, done } = useTypewriter(text, 15, isActive);

  useEffect(() => {
    if (done) onDone?.();
  }, [done]);

  if (!isActive && !done) return null;

  return (
    <p className="letter-paragraph">
      {displayed}
      {isActive && !done && <span className="cursor-blink">|</span>}
    </p>
  );
}

// ─────────────────────────────────────────────────────────────
// Single Letter component
// ─────────────────────────────────────────────────────────────
function Letter({ letter, isActive, onReveal }) {
  const [visibleParagraphs, setVisibleParagraphs] = useState(0);
  const [allDone, setAllDone] = useState(false);
  const letterRef = useRef();

  useEffect(() => {
    if (isActive && visibleParagraphs === 0) {
      setVisibleParagraphs(1);
    }
  }, [isActive]);

  const handleParagraphDone = (idx) => {
    if (idx + 1 < letter.body.length) {
      setTimeout(() => setVisibleParagraphs(idx + 2), 200);
    } else {
      setAllDone(true);
    }
  };

  // Skip typing — show all at once
  const skipAll = () => {
    setVisibleParagraphs(letter.body.length);
    setAllDone(true);
  };

  return (
    <article
      className={`letter-envelope ${isActive ? "letter-open" : "letter-sealed"}`}
      ref={letterRef}
    >
      {/* Wax seal / header */}
      <div className="letter-header">
        <div className="letter-roman">{letter.number}</div>
        <div className="letter-date-stamp">{letter.date}</div>
        <h2 className="letter-title">{letter.title}</h2>
        <blockquote className="letter-quote">"{letter.quote}"</blockquote>
        <div className="letter-divider">
          <span>✦</span>
          <div className="divider-line" />
          <span>✦</span>
        </div>
      </div>

      {/* Body */}
      <div className="letter-body">
        {letter.body.map((para, i) => (
          <TypedParagraph
            key={i}
            text={para}
            isActive={isActive && i === visibleParagraphs - 1 && !allDone}
            onDone={() => handleParagraphDone(i)}
          />
        ))}

        {/* Show static paragraphs already done */}
        {allDone && letter.body.map((para, i) => (
          <p key={`static-${i}`} className="letter-paragraph">{para}</p>
        ))}
      </div>

      {/* Skip + Next */}
      {isActive && !allDone && (
        <button className="skip-btn" onClick={skipAll}>
          Skip typing ↓
        </button>
      )}

      {isActive && allDone && (
        <div className="letter-footer">
          <div className="ink-flourish">~ ~ ~</div>
          <button className="next-letter-btn" onClick={onReveal}>
            Turn the page →
          </button>
        </div>
      )}
    </article>
  );
}

// ─────────────────────────────────────────────────────────────
// Music Popup
// ─────────────────────────────────────────────────────────────
function MusicPopup({ onChoice }) {
  return (
    <div className="music-popup-overlay">
      <div className="music-popup-box">
        <div className="popup-candle">🕯️</div>
        <h2 className="popup-title">Letters I Never Sent</h2>
        <p className="popup-subtitle">
          A story written in the dark.<br />
          Soft music plays while you read.<br />
          Would you like to hear it?
        </p>
        <div className="popup-buttons">
          <button className="popup-btn popup-music-on" onClick={() => onChoice(true)}>
            <Volume2 size={18} /> Play Music
          </button>
          <button className="popup-btn popup-music-off" onClick={() => onChoice(false)}>
            <VolumeX size={18} /> Read in Silence
          </button>
        </div>
        <p className="popup-note">You can change this anytime while reading</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────
export default function LettersPage() {
  const [showPopup, setShowPopup] = useState(true);
  const [musicOn, setMusicOn] = useState(false);
  const [activeLetterIdx, setActiveLetterIdx] = useState(0);
  const [revealedCount, setRevealedCount] = useState(1);
  const [started, setStarted] = useState(false);
  const audioRef = useRef(null);
  const lettersEndRef = useRef(null);

  // Gentle piano background — using a free public domain ambient track
  // Replace the src with your own hosted mp3 for custom music
  const MUSIC_URL = "";

  const handleMusicChoice = (choice) => {
    setMusicOn(choice);
    setShowPopup(false);
    setStarted(true);
    if (choice && audioRef.current) {
      audioRef.current.volume = 0.25;
      audioRef.current.play().catch(() => {});
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (musicOn) {
      audioRef.current.pause();
      setMusicOn(false);
    } else {
      audioRef.current.volume = 0.25;
      audioRef.current.play().catch(() => {});
      setMusicOn(true);
    }
  };

  const handleRevealNext = useCallback(() => {
    const next = activeLetterIdx + 1;
    if (next < LETTERS.length) {
      setRevealedCount(r => Math.max(r, next + 1));
      setActiveLetterIdx(next);
      setTimeout(() => {
        lettersEndRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [activeLetterIdx]);

  // Particle candles / fireflies
  const [fireflies] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 8}s`,
      duration: `${6 + Math.random() * 6}s`,
      size: `${4 + Math.random() * 5}px`,
    }))
  );

  return (
    <div className="letters-page">
      {/* Ambient audio */}
      <audio ref={audioRef} src={MUSIC_URL} loop preload="none" />

      {/* Music popup */}
      {showPopup && <MusicPopup onChoice={handleMusicChoice} />}

      {/* Firefly particles */}
      <div className="fireflies" aria-hidden>
        {fireflies.map(f => (
          <div
            key={f.id}
            className="firefly"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              animationDelay: f.delay,
              animationDuration: f.duration,
            }}
          />
        ))}
      </div>

      {/* Top bar */}
      <div className="letters-topbar">
        <Link to="/" className="letters-back">
          <ArrowLeft size={18} />
        </Link>
        <div className="letters-topbar-center">
          <Feather size={16} />
          <span>Letters I Never Sent</span>
        </div>
        <button className="letters-music-btn" onClick={toggleMusic} title={musicOn ? "Mute music" : "Play music"}>
          {musicOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </div>

      {/* Opening */}
      {started && (
        <header className="letters-opening">
          <div className="opening-ornament">✦ ✦ ✦</div>
          <h1 className="opening-title">Letters I Never Sent</h1>
          <p className="opening-byline">Written by Ahtsham, for Parvini</p>
          <p className="opening-epigraph">
            "There are letters you write not because you expect them to arrive,<br />
            but because you need to say the truth somewhere —<br />
            even if it is only to the dark."
          </p>
          <div className="opening-ornament">✦</div>
          <ChevronDown size={20} className="opening-scroll-hint" />
        </header>
      )}

      {/* Letters */}
      {started && (
        <main className="letters-container">
          {LETTERS.slice(0, revealedCount).map((letter, idx) => (
            <div key={idx} ref={idx === revealedCount - 1 ? lettersEndRef : null}>
              <Letter
                letter={letter}
                isActive={idx === activeLetterIdx}
                onReveal={handleRevealNext}
              />
            </div>
          ))}

          {/* End of all letters */}
          {revealedCount >= LETTERS.length && activeLetterIdx >= LETTERS.length - 1 && (
            <div className="letters-epilogue">
              <div className="epilogue-ornament">✦ ✦ ✦</div>
              <p className="epilogue-text">
                "Their story is not finished.<br />
                It is only paused —<br />
                the way a sentence pauses before its most important word."
              </p>
              <div className="epilogue-signature">
                <span>— Written with love, always</span>
              </div>
              <div className="epilogue-ornament">✦</div>
              <Link to="/" className="epilogue-home-btn">
                ← Return home
              </Link>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
