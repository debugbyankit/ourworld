import { Router } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../utils/prisma.js";
import { loadLoginQuestions, norm } from "../utils/loginQuestions.js";

const router = Router();

// ── Guessing protection (in memory) ─────────────────────────────
const WINDOW = 15 * 60 * 1000;
const tries = new Map();
const lockedFor = (key, max) => {
  const t = tries.get(key);
  if (!t) return 0;
  if (Date.now() - t.first > WINDOW) { tries.delete(key); return 0; }
  return t.n >= max ? t.first + WINDOW - Date.now() : 0;
};
const noteFail = (key) => {
  const now = Date.now();
  let t = tries.get(key);
  if (!t || now - t.first > WINDOW) t = { n: 0, first: now };
  t.n += 1;
  tries.set(key, t);
};
setInterval(() => {
  for (const [k, t] of tries) if (Date.now() - t.first > WINDOW) tries.delete(k);
}, 10 * 60 * 1000).unref();

const tooMany = (res, ms) =>
  res.status(429).json({ error: `Too many tries. Please wait ${Math.max(1, Math.ceil(ms / 60000))} minute(s) 💔` });

const same = (a, b) => {
  const x = Buffer.from(String(a ?? ""));
  const y = Buffer.from(String(b ?? ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

async function userForRole(role) {
  let user = await prisma.user.findFirst({ where: { role } });
  if (!user) user = await prisma.user.create({ data: { role } });
  return user;
}

const sign = (user, role, expiresIn = "30d") =>
  jwt.sign({ userId: user.id, role }, process.env.JWT_SECRET, { expiresIn });

// ── Admin login (password) ──────────────────────────────────────
// The password now comes from the ADMIN_PASSWORD setting. (It used to be written
// into this file as "admin123", which anyone reading the code could use.)
router.post("/admin", async (req, res) => {
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ error: "Password required" });

  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (adminPassword.length < 8 || adminPassword === "admin123") {
    return res.status(503).json({ error: "Password login is switched off. Open this site from NotesHub instead." });
  }

  const key = `admin:${req.ip}`;
  const wait = lockedFor(key, 5);
  if (wait > 0) return tooMany(res, wait);

  if (!same(password, adminPassword)) {
    noteFail(key);
    return res.status(401).json({ error: "Invalid password" });
  }
  tries.delete(key);

  const user = await userForRole("admin");
  await prisma.siteSettings.updateMany({ data: { adminLoginCount: { increment: 1 } } });
  res.json({ token: sign(user, "admin"), role: "admin", userId: user.id });
});

// ── Girlfriend login (questions + answers) ──────────────────────
// The questions and answers are edited in the admin panel (Admin → Content).
// Until some are saved there, GIRLFRIEND_SECRET_NAME and GIRLFRIEND_START_DATE
// from the environment are used, exactly as before.
router.post("/girlfriend", async (req, res) => {
  const key = `gf:${req.ip}`;
  const wait = lockedFor(key, 5);
  if (wait > 0) return tooMany(res, wait);

  const questions = await loadLoginQuestions();
  if (!questions.length) {
    return res.status(503).json({ error: "Login with answers is not set up. Open this site from NotesHub instead." });
  }

  const { answers, nickname, startDate } = req.body || {};
  const legacy = [nickname, startDate]; // old login form: name, then date
  const results = questions.map((q, i) => {
    const given = answers && typeof answers === "object" ? answers[q.id] : legacy[i];
    return same(norm(given, q.type), norm(q.answer, q.type));
  });

  if (!results.every(Boolean)) {
    noteFail(key);
    return res.status(401).json({ error: "Hmm... that doesn't seem right 💔" });
  }
  tries.delete(key);

  const user = await userForRole("girlfriend");
  res.json({ token: sign(user, "girlfriend"), role: "girlfriend", userId: user.id });
});

// ── Sign in with NotesHub ───────────────────────────────────────
// NotesHub signs a short note (60 seconds, one use). If it is genuine we hand
// back this site's normal login. The note is checked against SSO_SECRET, which
// only the two servers know.
const usedNotes = new Map(); // jti -> expiry time
router.post("/sso", async (req, res) => {
  const secret = process.env.SSO_SECRET || "";
  if (secret.length < 24) return res.status(503).json({ error: "Sign in with NotesHub is not set up" });

  const key = `sso:${req.ip}`;
  const wait = lockedFor(key, 10);
  if (wait > 0) return tooMany(res, wait);

  try {
    const p = jwt.verify(String(req.body?.token || ""), secret, {
      algorithms: ["HS256"], audience: "love-site", issuer: "noteshub",
    });
    if (!p.jti || (p.role !== "admin" && p.role !== "girlfriend")) throw new Error("bad note");

    const now = Date.now();
    for (const [id, exp] of usedNotes) if (exp < now) usedNotes.delete(id);
    if (usedNotes.has(p.jti)) throw new Error("already used");
    usedNotes.set(p.jti, now + 5 * 60 * 1000);

    const user = await userForRole(p.role);
    if (p.role === "admin") {
      await prisma.siteSettings.updateMany({ data: { adminLoginCount: { increment: 1 } } });
    }
    res.json({ token: sign(user, p.role, "14d"), role: p.role, userId: user.id });
  } catch {
    noteFail(key);
    res.status(401).json({ error: "This sign-in link has expired. Open it again from NotesHub." });
  }
});

// ── Verify token ────────────────────────────────────────────────
router.get("/me", async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  try {
    const decoded = jwt.verify(auth.slice(7), process.env.JWT_SECRET);
    res.json({ userId: decoded.userId, role: decoded.role });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
