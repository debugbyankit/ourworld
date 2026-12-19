import { useEffect, useState } from "react";
import "./BirthdayTheme.css";

const FLOATING_ITEMS = ["🎈", "🎉", "🎊", "🎂", "🕯️", "🎀", "✨", "💕", "🌸", "🎁"];

function FloatingItem({ item, style }) {
  return (
    <div className="bt-float-item" style={style}>
      {item}
    </div>
  );
}

export default function BirthdayTheme() {
  const [items] = useState(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      item: FLOATING_ITEMS[i % FLOATING_ITEMS.length],
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 8}s`,
      duration: `${6 + Math.random() * 6}s`,
      size: `${1.2 + Math.random() * 1.2}rem`,
      opacity: 0.15 + Math.random() * 0.25,
    }))
  );

  return (
    <>
      {/* Floating items */}
      <div className="bt-floats">
        {items.map(item => (
          <FloatingItem
            key={item.id}
            item={item.item}
            style={{
              left: item.left,
              fontSize: item.size,
              opacity: item.opacity,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
          />
        ))}
      </div>

      {/* Top string lights */}
      <div className="bt-lights">
        {Array.from({ length: 16 }).map((_, i) => (
          <div
            key={i}
            className="bt-light"
            style={{
              animationDelay: `${i * 0.18}s`,
              background: ["#f43f5e","#f59e0b","#3b82f6","#22c55e","#a78bfa","#ec4899"][i % 6],
            }}
          />
        ))}
      </div>

      {/* Bottom candle row */}
      <div className="bt-candles">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="bt-candle-wrap" style={{ animationDelay: `${i * 0.3}s` }}>
            <div className="bt-candle-body" style={{
              background: ["#f43f5e","#f59e0b","#a78bfa","#3b82f6","#22c55e","#ec4899","#c9a55a"][i],
            }} />
            <div className="bt-candle-flame">🔥</div>
          </div>
        ))}
      </div>
    </>
  );
}