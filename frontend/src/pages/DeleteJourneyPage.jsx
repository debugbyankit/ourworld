import { useState, useEffect } from "react";
import api from "../utils/api";
import FinalMemorialPage from "./FinalMemorialPage";
import "./DeleteJourneyPage.css";

const DELETION_STEPS = [
  { text: "Deleting memories…",                    duration: 3000 },
  { text: "Deleting birthday pages…",              duration: 2500 },
  { text: "Deleting all the messages he wrote for you…", duration: 3500 },
  { text: "Deleting your wishlist…",               duration: 2000 },
  { text: "Deleting your bucket list…",            duration: 2000 },
  { text: "Deleting the letters he wrote for you…",duration: 2500 },
  { text: "Deleting your study corner…",           duration: 2000 },
  { text: "Deleting him from your life…",          duration: 3000 },
  {
    text: "Are you okay?",
    duration: 4000,
    pause: true,
    sub: "He just wants to know that you will be.",
  },
  { text: "He will soon be deleted from your mind too…", duration: 3000 },
  {
    text: "He is sorry.",
    duration: 3500,
    pause: true,
    sub: "Sorry that he made you a different person who can't look back now.",
  },
  {
    text: "He is sorry that he ever made you feel like you had to choose.",
    duration: 4000,
    pause: true,
  },
  {
    text: "He loved you completely.",
    duration: 3500,
    pause: true,
    sub: "That part is not being deleted. That part stays.",
  },
  { text: "Closing everything…",                   duration: 2000 },
  { text: "Done.",                                  duration: 2000 },
];

export default function DeleteJourneyPage({ onComplete }) {
  const [step, setStep]       = useState(0);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    if (step >= DELETION_STEPS.length) {
      // Save to DB then show final page
      setSaving(true);
      api.patch("/settings/delete-forever")
        .catch(() => {})
        .finally(() => {
          setSaving(false);
          setTimeout(() => setFinished(true), 800);
        });
      return;
    }

    const current = DELETION_STEPS[step];
    const dur = current.duration;

    // Animate progress within this step
    const startPct = (step / DELETION_STEPS.length) * 100;
    const endPct   = ((step + 1) / DELETION_STEPS.length) * 100;
    const startTime = Date.now();

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = startPct + (endPct - startPct) * Math.min(elapsed / dur, 1);
      setProgress(pct);
    }, 50);

    const timer = setTimeout(() => {
      clearInterval(progressInterval);
      setStep(s => s + 1);
    }, dur);

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [step]);

  if (finished) return <FinalMemorialPage />;

  const current = DELETION_STEPS[step] || DELETION_STEPS[DELETION_STEPS.length - 1];

  return (
    <div className="dj-page">
      <div className="dj-inner">

        {/* Animated loader */}
        <div className="dj-loader">
          <div className="dj-ring dj-r1" />
          <div className="dj-ring dj-r2" />
          <div className="dj-ring dj-r3" />
          <div className="dj-heart">
            {step >= DELETION_STEPS.length - 2 ? "🔒" : "💔"}
          </div>
        </div>

        {/* Current step text */}
        <div className="dj-text-wrap">
          <p
            key={step}
            className={`dj-text ${current.pause ? "dj-text-pause" : ""}`}
          >
            {current.text}
          </p>
          {current.sub && (
            <p key={`sub-${step}`} className="dj-sub">
              {current.sub}
            </p>
          )}
        </div>

        {/* Progress bar */}
        <div className="dj-progress-wrap">
          <div className="dj-progress-bar">
            <div
              className="dj-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="dj-progress-pct">{Math.round(progress)}%</p>
        </div>

        {/* Fading memories in background */}
        <div className="dj-memories">
          {["💌","📸","🎵","🌸","💕","📖","🎂","🤍","✨","🎁"].map((e, i) => (
            <div
              key={i}
              className="dj-memory-item"
              style={{
                left:              `${8 + i * 9}%`,
                animationDelay:    `${i * 0.3}s`,
                animationDuration: `${3 + Math.random() * 3}s`,
              }}
            >
              {e}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}