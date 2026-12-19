import { useState, useEffect, useRef } from "react";
import "./LoveAnimationPage.css";

// ── Song URLs ─────────────────────────────────────────────────
const SONGS = [
  {
    url: "https://res.cloudinary.com/dglmkbwr3/video/upload/v1775815846/I_have_got_my_eyes_on_you_ljieag.mp3",
    title: "I've Got My Eyes On You",
  },
  {
    url: "https://res.cloudinary.com/dglmkbwr3/video/upload/v1775815659/I_Wanna_Be_Yours_Arctic_Monkeys_Slowed_Reverb_lyrics_edit_lyricvideo_songedits_teJpCLP5ewA_cpl6hd.mp3",
    title: "I Wanna Be Yours",
  },
  {
    url: "https://res.cloudinary.com/dglmkbwr3/video/upload/v1775815657/yung_kai_-_blue_Lyrics_4adZ7AguVcw_zq5y7x.mp3",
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
      { text: "Vanshika.", delay: 1500, size: "xxl", color: "glow" },
      { text: "Parvini.", delay: 4000, size: "xl", color: "rose" },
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
      { text: "September 6th.", delay: 3000, size: "lg", color: "rose" },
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
      { text: "The first time she called —", delay: 1500, size: "md", color: "soft" },
      { text: "he forgot what he was going to say.", delay: 2800, size: "md", color: "soft" },
      { text: "He still forgets sometimes.", delay: 4200, size: "md", color: "rose" },
      { text: "She thinks it's cute.", delay: 5400, size: "sm", color: "soft" },
    ],
  },
  {
    id: "things_he_hates",
    song: 1,
    duration: 0,
    type: "hate_list",
    intro: "Fun facts about him. Things he genuinely hates.",
    items: [
      {
        hate: "He hates writing.",
        love: "He wrote her a message every single day for months.",
      },
      {
        hate: "He hates overdoing things.",
        love: "He built her an entire website.",
      },
      {
        hate: "He hates feeling like second place.",
        love: "He put her first. Always. Without thinking twice.",
      },
      // {
      //   hate: "He hates saying I love you first. Every time because he believes in mutual efforts",
      //   love: "He says it anyway. Because it's true. Because she deserves to hear it. Because someone has to.",
      // },
      {
        hate: "He hates being told he feels like a friend.",
        love: "Friends dont come -6 inches closer",
      },
      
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
      { text: "He listens to it and thinks of her.", delay: 2000, size: "md", color: "soft" },
      { text: "Every single time.", delay: 3800, size: "md", color: "rose" },
      { text: "He never told her that.", delay: 5200, size: "sm", color: "soft" },
      { text: "He's telling her now.", delay: 6200, size: "md", color: "glow" },
    ],
  },
  {
    id: "world_against",
    song: 2,
    duration: 0,
    type: "world_scene",
    lines_before: [
      "The world has opinions about them.",
      "Her parents have opinions.",
      "Society has opinions.",
      "People who don't know either of them have opinions.",
    ],
    response: "He has one thing to say back to all of them.",
    big_text: "I don't care.",
    after: "Not because he's reckless.\nBecause she's worth every single opinion in the world.",
  },
  {
    id: "admission",
    song: 2,
    duration: 7000,
    type: "typewriter",
    lines: [
      { text: "Things didn't go the way they were supposed to.", delay: 0, size: "md", color: "soft" },
      { text: "The college.", delay: 2000, size: "lg", color: "rose" },
      { text: "The plans.", delay: 3000, size: "lg", color: "rose" },
      { text: "The future that looked a certain way.", delay: 4000, size: "md", color: "soft" },
      { text: "He knows.", delay: 5500, size: "md", color: "soft" },
      { text: "He's not going anywhere.", delay: 6500, size: "lg", color: "glow" },
    ],
  },
  {
    id: "quiz_3",
    song: 2,
    duration: 0,
    type: "quiz",
    question: "Last question. Most important one.",
    subquestion: "When everything fell apart — who was still there?",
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
      "Vanshika.",
      "The world just did something unfair to you. And I know you're sitting somewhere right now carrying it quietly, the way you carry everything, without making a sound, without letting anyone see how heavy it actually is.",
      "I see it.",
      "I want you to know something, and I need you to really hear it:",
      "Your story is not over. It got harder. It got more complicated. It took a turn nobody planned for. But it is not over.",
      "And I am not over it either.",
      // "I know I get jealous sometimes. I know I'm not always perfect. I know there are things I hate and things I say wrong and moments where I fall short. I'm working on it. I promise I'm working on it.",
      "And yeah there are things that you need to know about my past",
      "i haven't told you about my female friends yet so let me tell you today everything about them and the reason why I dont talk about them",
      "i have had a few female friends in my school life where some of them showed interest in me at different times and some situations were not just normal friendship",
      "i am not someone who enjoys or invests in multiple emotional connections outside a relationship at least thats what I believe in.",
      "So I have basically four female friends Drishti, Alisha, Sakshi and Saniya",
      "You know everything about Saniya (remember the girl who tried to kiss me by making me hero 😂)",
      "Drishti and alisha were my classmates. alisha came in class 6th and drishti was my classmate since starting. Drishti liked me from very starting. Now we got seperate but somehow all of us came to class 11th together because of biology where we met sakshi. While saniya was one year junior to me now she is in delhi university one year senior to me 🥲",
      "Alisha and I became friends because she sat next to me because her roll number was 2 and mine one. She had tried to i dont know may be flirt with me so many times and all the time she used to get jealous of me when I talk to some other girls.",
      "some days ago Alisha messaged me on insta to know what i am doing right now and asked me questions like do you have any gf , guess what did I say. I said yes. She replied with cry emoji to my yes msg. and then as soon as she knew that I have a gf she shift her tone to Bhai/Bro 😂, and we talked for a while. Then, after one day she said ki please delete messages from your side. I did obv. And Ik why she wanted me to delete messages because she asked me some weird questions.",
      "Drishti and I were really good friend and we still are. She and I had a great bonding like she was really so supportive.Drishti used to came from a place near jewar,She liked mintos toffee so I used to take her toffees daily because she wanted me to do this. Now is the interesting part, Drishti proposed me in class 10th. Here's the twist Sachin liked drishti and saniya but Drishti and saniya liked me. So Sachin despite of being my friend got so so so so much jealous of me ",
      "We had fights over small-small things. We stopped talking to each other for about a year straight. And chhoti moti ladayia to  hoti rehti thi in which we used to stopped talking for days , weeks or months.",
      "Good thing is we sat one day and made decision like we will not fight over girls. That was the time we both stopped talking to each and every girls. Thats why It became our habit to avoid any girl whether we like them or not. sb se tedhe muh baat krna.",
      "I felt bad for drishti for that time, she was actually a good girl (Good girl - achhi wali), she always shared her lunch with me , always wanted me to be her side ,in her group and even once fight with teacher just so I can be in her group. I dont felt anything with her except she was such a nice girl.",
      "Now saniya was from my hometown jewar same caste same religion. Her father and my father has a great bonding I mean they are still friends. her father has business of furniture. I can say the best furniture in the jewar, no doubt.Btw she once gave me box of chocolates , once gave me watch and ring. I threw that ring on her face. I felt bad now actually.she cried a lot and said I hate you on my face.",
      "I have always been a guy who never wanted to be in a relationship, If i wanted I've been in a realtionship long before ago",
      "You've always wondered ki why i dont have their numbers, first of all they dont have phones from the very starting, we got seperate after class 12th like your mom said friendship should end with end of the school.",
      "plus their parents are so so so strict. I mean yours are nothing compare to theirs",
      
      "Btw I met drishti last week because she had to buy something for her mom for mother's day.",
      "I do have their numbers but",
      "I was and I still am a guy who dont like talking to female friends for hours , I can talk to you for hours or for a day. Whats the point of talking to them for hours if they are friends only.",

      // "Thats why I've always told you that male and female can never be just friends. And by the time you understand it , I hope it would not be late.",
      // "about men's nature ?, they got jealous upto certain time after that they stopped caring about anything. This is true",
      // "Khair",
      "Here is what I will never fall short on:",

      "Being on your side.",
      "The whole world can be against us. Fine. Let it. I've been on your side since September. Since a Wednesday workshop where you smiled at me and told me you were good while I was already completely done for.",
      "I'll be on your side in every September after this one.",
      "Go eat something, babu. Seriously. You never eat properly and it drives me crazy.",
      "I love you. I love your voice. I love your eyes. I love the version of you that you don't show everyone — the one that's a little softer and a little braver than you think you are.",
      "I'll be here.",
      "I always will be.",
      "Ahtsham 💕",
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
      "jaooooooooooooooooooo yaha se ab",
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
          <p className="la-start-sub2">This one's just for you, Parvini. 🤍</p>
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