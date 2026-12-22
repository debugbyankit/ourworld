import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { useTheme } from "../contexts/ThemeContext";
import api from "../utils/api";
import { Heart, ChevronDown, ChevronUp } from "lucide-react";
import "./GirlfriendHome.css";
// import StreakWidget from "./StreakWidget.jsx";
import { EndingTrigger } from "./EndingPage";
import FunCorner from "../components/FunCorner";
import Wallpaper from "../components/Wallpaper";
import { useContent } from "../hooks/useContent";
import "./HomeTheme.css";
import { startMusic } from "../utils/music";

function useCounter(startDate) {
  const [time, setTime] = useState({});
  useEffect(() => {
    const calc = () => {
      const diff = Date.now() - new Date(startDate).getTime();
      if (diff < 0) return setTime({});
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setTime({ days, hours, mins, secs });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [startDate]);
  return time;
}

function MessageCard({ msg }) {
  const [open, setOpen] = useState(false);
  const date = new Date(msg.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className={`msg-card ${open ? "open" : ""}`}
      onClick={() => setOpen((o) => !o)}
    >
      <div className="msg-card-header">
        <div>
          <span className="msg-date">{date}</span>
          <h3 className="msg-title">{msg.title}</h3>
        </div>
        <span className="msg-toggle">
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </div>
      {open && (
        <div className="msg-content fade-in">
          {msg.imageUrl && (
            <img src={msg.imageUrl} alt="" className="msg-card-image" />
          )}
          <p>{msg.content}</p>
        </div>
      )}
    </div>
  );
}

const Counter = () => {
  const [lastCounter, setLastCounter] = useState(3 * 24 * 60 * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setLastCounter((prev) => {
        // console.log(prev)
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const days = Math.floor(lastCounter / (24 * 60 * 60));
  const hours = Math.floor((lastCounter % (24 * 60 * 60)) / 3600);
  const minutes = Math.floor((lastCounter % 3600) / 60);
  const seconds = lastCounter % 60;

  return (
    <div
      style={{ padding: "40px" }}
      className="flex flex-col items-center justify-center border-none p-6 gap-4 bg-[#f5ecf1] w-fit rounded-md shadow-xl cursor-pointer "
    >
      <h1 className="text-2xl font-bold">Site will be closed in</h1>

      <div className=" text-[#50002c] flex gap-4 text-center">
        <div>
          <p className="text-4xl font-bold">{days}</p>
          <span>Days</span>
        </div>

        <div>
          <p className="text-4xl font-bold">{String(hours).padStart(2, "0")}</p>
          <span>Hours</span>
        </div>

        <div>
          <p className="text-4xl font-bold">
            {String(minutes).padStart(2, "0")}
          </p>
          <span>Minutes</span>
        </div>

        <div>
          <p className="text-4xl font-bold">
            {String(seconds).padStart(2, "0")}
          </p>
          <span>Seconds</span>
        </div>
      </div>

      {lastCounter === 0 && <p className="text-lg font-semibold">Time's up!</p>}
    </div>
  );
};

// Lines that change on the home page every few seconds
const HERO_LINES = [
  "Ab hoga comeback. 🔥",
  "Shubh uthengeee, saath mein. ☀️",
  "Ab tyariii ho gayi hai. 💪",
  "Mina, tu hai toh sab set hai. ❤️",
  "Thoda ladenge, phir bhi saath rahenge. 🫶",
  "Har din tera, har comeback hamara. ✨",
];

export default function GirlfriendHome() {
  const [lineIndex, setLineIndex] = useState(0);
  const savedLines = useContent("heroLines", null);
  const editedLines = Array.isArray(savedLines) ? savedLines.map((l) => l && l.text).filter(Boolean) : [];
  const HERO = editedLines.length ? editedLines : HERO_LINES;
  // Coming from NotesHub there is no login tap, so start on her first touch
  useEffect(() => {
    const go = () => startMusic().catch(() => {});
    startMusic().catch(() => window.addEventListener("pointerdown", go, { once: true }));
    return () => window.removeEventListener("pointerdown", go);
  }, []);
  useEffect(() => {
    const id = setInterval(
      () => setLineIndex((i) => i + 1),
      4000,
    );
    return () => clearInterval(id);
  }, []);
  const { settings } = useTheme();
  const counterOn = true;
  const [messages, setMessages] = useState([]);
  const [todayMsg, setTodayMsg] = useState(null);
  const startDate = settings?.startDate || "2026-01-29";
  const counter = useCounter(startDate);

  useEffect(() => {
    api
      .get("/messages")
      .then((res) => {
        const msgs = res.data;
        setMessages(msgs);

        // Find today's message
        const today = new Date().toDateString();
        const found = msgs.find(
          (m) => new Date(m.date).toDateString() === today,
        );
        // setTodayMsg(found || msgs[0] || null);
        setTodayMsg(found || null);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="home-page">
      <Wallpaper petals={false} layer={-1} />
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          {/* <div className="hero-avatar"> */}
            {/* <span>💕</span> */}
            {/* <span>
              <img className="home-logo" src="/images/logo.png" alt="" />
            </span> */}
          {/* </div> */}
          <h1 key={lineIndex} className="hero-greeting fade-in">
            {HERO[lineIndex % HERO.length]}
          </h1>
          <p className="hero-tagline">
            {/* {settings?.heroMessage || "Every moment with you is a treasure."} */}
          </p>

          {settings?.showTimer !== false && counter.days !== undefined && (
            <div className="counter-row">
              {[
                { val: counter.days, label: "Days" },
                { val: counter.hours, label: "Hours" },
                { val: counter.mins, label: "Minutes" },
                { val: counter.secs, label: "Seconds" },
              ].map(({ val, label }) => (
                <div key={label} className="counter-box">
                  <span className="counter-val">
                    {String(val).padStart(2, "0")}
                  </span>
                  <span className="counter-label">{label}</span>
                </div>
              ))}
            </div>
          )}

          <p className="together-label">
            {/* <Heart size={14} fill="currentColor" /> together and counting */}
          </p>
          {/* <StreakWidget /> */}
        </div>
      </section>

      {/* <EndingTrigger /> */}

      <FunCorner />

      {/* {counterOn && (
        <div className=" flex justify-center relative bottom-25">
          <Counter />
        </div>
      )} */}

      {/* Today's message */}
      {todayMsg && (
        <section className="today-section">
          <div className="section-inner">
            <div className="section-tag">💌 Today's Message</div>
            <div className="today-card glass">
              <div className="today-card-header">
                <div
                  className={`today-card glass ${todayMsg.authorRole === "girlfriend" ? "today-card-hers" : ""}`}
                >
                  {todayMsg.authorRole === "girlfriend" && (
                    <p className="message-author-badge">Written by you 🌸</p>
                  )}
                  <div className="today-card-header">
                    <h2>{todayMsg.title}</h2>
                    {/* <span>
                      {new Date(todayMsg.date).toLocaleDateString("en-IN", {
                        day: "numeric", month: "long",
                      })}
                    </span> */}
                  </div>
                  {todayMsg.imageUrl && (
                    <img
                      src={todayMsg.imageUrl}
                      alt=""
                      className="today-card-image"
                    />
                  )}
                  <p className="today-card-body">{todayMsg.content}</p>
                </div>
                {/* <h2>{todayMsg.title}</h2> */}
                <span>
                  {new Date(todayMsg.date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                  })}
                </span>
              </div>
              {/* <p className="today-card-body">{todayMsg.content}</p> */}
            </div>
          </div>
        </section>
      )}

      {/* All messages */}
      {messages.length > 1 && (
        <section className="messages-section">
          <div className="section-inner">
            <div className="section-tag">All Messages</div>
            <div className="messages-grid">
              {messages.map((m) => (
                <MessageCard key={m.id} msg={m} />
              ))}
            </div>
          </div>
        </section>
      )}

      {messages.length === 0 && (
        <div className="empty-state">
          {/* <span>💌</span> */}
          <p>Please wait !</p>
        </div>
      )}
    </div>
  );
}
