import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import { EndingTrigger } from "./EndingPage";
import "./RestorePage.css";

function RestoreAnimation({ onComplete }) {
    const [step, setStep] = useState(0);

    const STEPS = [
        "Reconnecting…",
        "Restoring your memories…",
        "Loading your messages…",
        "Bringing back your world…",
        "Almost there…",
        "Welcome back 💕",
    ];

    useState(() => {
        STEPS.forEach((_, i) => {
            setTimeout(() => {
                setStep(i);
                if (i === STEPS.length - 1) {
                    setTimeout(onComplete, 1000);
                }
            }, i * 5000);
        });
    }, []);

    const progress = ((step + 1) / STEPS.length) * 100;

    return (
        <div className="restore-anim">
            <div className="restore-rings">
                <div className="restore-ring r1" />
                <div className="restore-ring r2" />
                <div className="restore-ring r3" />
                <div className="restore-heart">🤍</div>
            </div>

            <p className="restore-step-text">{STEPS[step]}</p>

            <div className="restore-bar-wrap">
                <div
                    className="restore-bar-fill"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <p className="restore-pct">{Math.round(progress)}%</p>

            <div className="restore-particles">
                {Array.from({ length: 12 }).map((_, i) => (
                    <div
                        key={i}
                        className="restore-particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${i * 0.25}s`,
                            animationDuration: `${2 + Math.random() * 2}s`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}

export default function RestorePage({ onRestored }) {
    const [choice, setChoice] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleYes = async () => {
        setChoice("yes");
        setLoading(true);
        try {
            await api.patch("/settings/end/restore");
            await new Promise(r => setTimeout(r, 500));
        } catch (err) {
            console.error("Failed:", err);
            setLoading(false);
            setChoice(null);
            return;
        }
    };

    const handleRestoreDone = () => {
        // Force clear any cached settings and do a hard reload
        sessionStorage.clear();
        window.location.href = "/";
    };

    if (choice === "yes" && loading) {
        return <RestoreAnimation onComplete={handleRestoreDone} />;
    }

    if (choice === "no") {
        return (
            <div className="rp-ending-wrap">
                <EndingTrigger autoTrigger />
            </div>
        );
    }

    return (
        <div className="restore-page">
            <div className="rp-inner">
                <div className="rp-icon">🔒</div>
                <h1 className="rp-title">This world is waiting.</h1>
                <p className="rp-sub">
                    Do you want to continue?
                </p>

                <div className="rp-buttons">
                    <button className="rp-btn rp-yes" onClick={handleYes}>
                        Yes, restore 💕
                    </button>
                    <button className="rp-btn rp-no" onClick={() => setChoice("no")}>
                        No.
                    </button>
                </div>
            </div>
        </div>
    );
}