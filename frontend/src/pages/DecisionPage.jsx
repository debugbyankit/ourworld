import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import EndingPage from "./EndingPage";
import "./DecisionPage.css";

const MESSAGE_LINES = [
  "Vanshika,",
  "I know u are reading this. And I know u haven't visited site from yesterday. Its okay. I understand.",
  "I just wanna say one last thing before anything.",
  "I loved u. fully. completely. without thinking twice. I built this whole website for u spending weeks on it, wrote u messages daily, thought about u every single day. Not because u asked me to. Because u were worth it to me.",
  "But I am tired now babu. I am really really tired.",
  "I can't be in a relationship where I am the only one saying love u first. where I am the only one texting first. where I am the only one who is trying. I told u the path, I showed u how things can work out. But if u already decided in ur heart that it won't, then no plan in this world is gonna work. Because its not about the plan. Its about if u want to fight or not.",
  "And I think u don't. And thats okay. I am not angry at u.",
  "I just want u to be honest. With me. And with urself.",
  "So I am asking u one last time. Simply. Directly.",
];

export default function DecisionPage() {
  const [choice, setChoice] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const navigate = useNavigate();

  const handleYes = async () => {
  setChoice("yes");
  try {
    await api.patch("/settings/end", { ended: false });
    // Turn OFF the decision page so it never shows again
    await api.patch("/settings/decision");
  } catch {}
  setTimeout(() => navigate("/"), 2000);
};

  const handleNo = async () => {
  setChoice("no");
  try {
    await api.patch("/settings/end", { ended: true });
    await api.patch("/settings/decision", { enabled: false });
  } catch {}
  // Show ending after 2 seconds so she reads the response first
  setTimeout(() => setConfirmed(true), 2500);
};

  if (confirmed) return <EndingPage />;

  return (
    <div className="decision-page">
      <div className="dp-inner">

        {/* Letter */}
        <div className="dp-letter">
          {MESSAGE_LINES.map((line, i) => (
            <p
              key={i}
              className={`dp-line ${i === 0 ? "dp-name" : ""} ${i === 8 ? "dp-question" : ""}`}
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              {line}
            </p>
          ))}
        </div>

        {/* Question */}
        {!choice && (
          <div className="dp-choice">
            <p className="dp-choice-label">Do you want to be with me?</p>
            <div className="dp-buttons">
              <button className="dp-btn dp-yes" onClick={handleYes}>
                Yes. I do. 💕
              </button>
              <button className="dp-btn dp-no" onClick={handleNo}>
                No.
              </button>
            </div>
          </div>
        )}

        {/* Response after choice */}
        {choice === "yes" && (
          <div className="dp-response dp-response-yes">
            <p>Then I am here. I always was. Let's figure it out together. 🤍</p>
            <p className="dp-response-sub">Taking you back home…</p>
          </div>
        )}

        {choice === "no" && (
          <div className="dp-response dp-response-no">
            <p>Okay. I understand. Thank you for being honest.</p>
            <p className="dp-response-sub">He loved you. Completely. That never changes.</p>
          </div>
        )}

        <p className="dp-sig">— Ahtsham</p>
      </div>
    </div>
  );
}