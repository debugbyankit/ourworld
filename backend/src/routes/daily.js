import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate } from "../middleware/auth.js";
import { DEFAULTS } from "../utils/contentDefaults.js";
import { streaks } from "../utils/dailyStreak.js";

const router = Router();
router.use(authenticate);
router.use((req, res, next) =>
  req.user?.role === "admin" || req.user?.role === "girlfriend" ? next() : res.status(403).json({ error: "Not allowed" }));

// "Today" is decided here, in your time zone, so midnight is your midnight.
// Set SITE_TIMEZONE on the server to change it (default India).
let TZ = process.env.SITE_TIMEZONE || "Asia/Kolkata";
try { new Intl.DateTimeFormat("en-CA", { timeZone: TZ }); } catch { TZ = "UTC"; }
const dayKey = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

async function saved(key) {
  try { return (await prisma.siteContent.findUnique({ where: { key } }))?.value; } catch { return undefined; }
}
async function loadTasks() {
  const v = await saved("dailyTasks");
  const rows = Array.isArray(v) && v.length ? v : DEFAULTS.dailyTasks;
  return rows.filter((t) => t?.id && t?.title);
}
async function loadRule() {
  const r = (await saved("siteConfig"))?.streakRule;
  return ["either", "both", "her"].includes(r) ? r : DEFAULTS.siteConfig.streakRule;
}

// Photos arrive already shrunk to JPEG by the browser. Anything that isn't a real JPEG is refused.
function decodeJpeg(dataUrl, maxBytes) {
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
  if (!m) return null;
  const buf = Buffer.from(m[1], "base64");
  if (buf.length < 100 || buf.length > maxBytes) return null;
  if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) return null;
  return buf;
}

const META = { id: true, day: true, role: true, caption: true, updatedAt: true };

// Everything the Daily page needs for today
router.get("/today", async (req, res) => {
  const { role } = req.user;
  const day = dayKey();
  const [tasks, rule, all, photos, ticks] = await Promise.all([
    loadTasks(),
    loadRule(),
    prisma.dailyPhoto.findMany({ select: { day: true, role: true } }),
    prisma.dailyPhoto.findMany({ where: { day }, select: META }),
    prisma.dailyTick.findMany({ where: { day } }),
  ]);
  const mine = new Set(ticks.filter((t) => t.role === role).map((t) => t.taskId));
  const theirs = new Set(ticks.filter((t) => t.role !== role).map((t) => t.taskId));
  res.set("Cache-Control", "no-store");
  res.json({
    day, role, rule,
    streak: streaks(all, rule, day),
    photos,
    tasks: tasks.map((t) => ({ id: t.id, title: t.title, time: t.time || "Anytime", note: t.note || "", mine: mine.has(t.id), theirs: theirs.has(t.id) })),
  });
});

// Photos of one month: /photos?month=2026-12
router.get("/photos", async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(String(req.query.month)) ? String(req.query.month) : dayKey().slice(0, 7);
  const photos = await prisma.dailyPhoto.findMany({
    where: { day: { startsWith: month } },
    orderBy: [{ day: "desc" }, { role: "asc" }],
    select: META,
  });
  res.set("Cache-Control", "no-store");
  res.json({ month, photos });
});

// The picture itself (sent only to logged-in people)
router.get("/photo/:id", async (req, res) => {
  const p = await prisma.dailyPhoto.findUnique({ where: { id: req.params.id }, select: { image: true, thumb: true } });
  if (!p) return res.status(404).json({ error: "Not found" });
  res.set("Content-Type", "image/jpeg");
  res.set("Cache-Control", "private, max-age=86400");
  res.send(Buffer.from(req.query.size === "thumb" ? p.thumb : p.image));
});

// Today's photo. One per person per day; sending again replaces it.
router.post("/photo", async (req, res) => {
  const image = decodeJpeg(req.body?.image, 4_000_000);
  const thumb = decodeJpeg(req.body?.thumb, 400_000);
  if (!image || !thumb) return res.status(400).json({ error: "That photo couldn't be read. Try another one." });

  const day = dayKey();
  const role = req.user.role;
  const caption = String(req.body?.caption ?? "").trim().slice(0, 200) || null;
  const photo = await prisma.dailyPhoto.upsert({
    where: { day_role: { day, role } },
    update: { image, thumb, caption },
    create: { day, role, image, thumb, caption },
    select: META,
  });
  res.json(photo);
});

// You can remove your own photo from today. Admin can remove any.
router.delete("/photo/:id", async (req, res) => {
  const p = await prisma.dailyPhoto.findUnique({ where: { id: req.params.id }, select: { id: true, day: true, role: true } });
  if (!p) return res.status(404).json({ error: "Not found" });
  const allowed = req.user.role === "admin" || (p.role === req.user.role && p.day === dayKey());
  if (!allowed) return res.status(403).json({ error: "You can only remove your own photo from today" });
  await prisma.dailyPhoto.delete({ where: { id: p.id } });
  res.json({ ok: true });
});

// Tick or untick a task for today
router.post("/tick", async (req, res) => {
  const { taskId, done } = req.body || {};
  const tasks = await loadTasks();
  if (!tasks.some((t) => t.id === taskId)) return res.status(400).json({ error: "Unknown task" });

  const day = dayKey();
  const role = req.user.role;
  if (done) {
    await prisma.dailyTick.upsert({
      where: { day_taskId_role: { day, taskId, role } },
      update: {},
      create: { day, taskId, role },
    });
  } else {
    await prisma.dailyTick.deleteMany({ where: { day, taskId, role } });
  }
  res.json({ ok: true, taskId, done: !!done });
});

export default router;
