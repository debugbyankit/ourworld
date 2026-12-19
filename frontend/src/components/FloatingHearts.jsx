import { useEffect, useRef } from "react";

export default function FloatingHearts() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const symbols = ["🤍", "💕", "💗", "🫶", "✨", "💫"];

    const create = () => {
      const el = document.createElement("div");
      el.className = "heart-particle";
      el.innerText = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.left = Math.random() * 100 + "vw";
      el.style.bottom = "-30px";
      el.style.fontSize = 14 + Math.random() * 12 + "px";
      el.style.animationDuration = 7 + Math.random() * 8 + "s";
      el.style.animationDelay = Math.random() * 2 + "s";
      container.appendChild(el);
      setTimeout(() => el.remove(), 16000);
    };

    const interval = setInterval(create, 900);
    return () => clearInterval(interval);
  }, []);

  return <div ref={containerRef} className="hearts-bg" />;
}
