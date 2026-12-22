import { useRef } from "react";
import { useContent } from "../hooks/useContent";

// Used when no wallpapers have been added in Admin → Content → Wallpapers.
export const SCENES = [
  { label: "Rose dusk", css: "linear-gradient(180deg,#2b1240 0%,#8e2f6b 48%,#ff9a8b 100%)" },
  { label: "Midnight rose", css: "radial-gradient(circle at 18% 14%,#5b2a86,transparent 46%),radial-gradient(circle at 86% 82%,#c2185b,transparent 52%),#12061f" },
  { label: "Rose gold", css: "linear-gradient(135deg,#3a1c2e 0%,#b76e79 55%,#f4c2b0 100%)" },
  { label: "Lavender night", css: "linear-gradient(160deg,#1b1740 0%,#6a4c93 55%,#f7a8c4 100%)" },
  { label: "Cherry blossom", css: "radial-gradient(circle at 72% 18%,#ffd6e0,transparent 42%),linear-gradient(160deg,#5a1e3d,#d9588a)" },
  { label: "Sea at sunset", css: "linear-gradient(180deg,#14213d 0%,#7b2d8e 50%,#ff7e6b 86%,#ffd29d 100%)" },
];

const PETALS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: -((i * 1.7) % 14),
  dur: 12 + ((i * 5) % 9),
  size: 10 + ((i * 7) % 14),
  glyph: ["♥", "✿", "❀"][i % 3],
}));

const okUrl = (u) => typeof u === "string" && /^(https?:\/\/|\/|data:image\/)/i.test(u.trim());

const CSS = `
.wp{position:fixed;inset:0;overflow:hidden;z-index:0;pointer-events:none}
.wp-img{position:absolute;inset:-4%;animation:wpdrift 40s ease-in-out infinite alternate}
.wp-dim{position:absolute;inset:0;background:#12040c}
.wp-p{position:absolute;top:-6%;color:rgba(255,214,224,.65);animation:wpfall linear infinite}
@keyframes wpdrift{to{transform:scale(1.07) translate(-1.5%,-1%)}}
@keyframes wpfall{to{transform:translate(40px,115vh) rotate(260deg)}}
@media(prefers-reduced-motion:reduce){.wp-img,.wp-p{animation:none}.wp-p{display:none}}
`;

// Full-screen background. Picks one wallpaper per visit (or always the first,
// if the admin chose that). Place it first inside a page and put the page's
// content in an element with position:relative and z-index:1.
export default function Wallpaper({ petals = true, dim, layer = 0 }) {
  const list = useContent("wallpapers", []);
  const cfg = useContent("siteConfig", {});
  const seed = useRef(Math.random());

  const photos = Array.isArray(list) ? list.filter((w) => okUrl(w?.url)) : [];
  const pool = photos.length ? photos : SCENES;
  const pick = cfg?.wallpaperMode === "first" ? pool[0] : pool[Math.floor(seed.current * pool.length)];

  const n = Number(dim ?? cfg?.overlay ?? 0.35);
  const overlay = Math.min(0.85, Math.max(0, Number.isFinite(n) ? n : 0.35));
  const bg = pick.url ? `url(${JSON.stringify(pick.url.trim())}) center / cover no-repeat` : pick.css;

  return (
    <div className="wp" aria-hidden="true" style={{ zIndex: layer }}>
      <style>{CSS}</style>
      <div className="wp-img" style={{ background: bg }} />
      <div className="wp-dim" style={{ opacity: overlay }} />
      {petals &&
        PETALS.map((p, i) => (
          <span
            key={i}
            className="wp-p"
            style={{ left: `${p.left}%`, fontSize: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}
          >
            {p.glyph}
          </span>
        ))}
    </div>
  );
}
