// Exact-match origin check. (The old check used startsWith, so a look-alike address such as
// https://your-app.vercel.app.evil.com would have been allowed.)
export function buildAllowedOrigins(raw = "") {
  return [
    ...String(raw).split(",").map(o => o.trim().replace(/\/+$/, "")).filter(Boolean),
    "http://localhost:5173",
    "http://localhost:3000",
  ];
}

export function corsOrigin(allowed) {
  return (origin, cb) => {
    if (!origin) return cb(null, true); // curl / server-to-server / same-origin
    return allowed.includes(origin.replace(/\/+$/, ""))
      ? cb(null, true)
      : cb(new Error(`CORS blocked: ${origin}`));
  };
}
