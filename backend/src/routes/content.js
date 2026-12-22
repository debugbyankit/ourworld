import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { loadLoginQuestions, norm } from "../utils/loginQuestions.js";
import { DEFAULTS } from "../utils/contentDefaults.js";

const router = Router();

const ICONS = ["Heart", "MessageCircle", "NotebookPen", "Music2", "Camera", "Gift", "Activity", "Book", "Star", "Sparkles", "BookHeart", "Flame", "Laugh", "Feather", "GraduationCap", "Moon", "Sun", "Mail"];

// The fields each list keeps. Anything else sent is thrown away.
const SCHEMA = {
  navLinks: ["label", "to", "icon", "area", "show"],
  heroLines: ["text"],
  moodMessages: ["mood", "text"],
  openWhen: ["title", "text"],
  spinPlans: ["text"],
  scratchPrizes: ["text"],
  wallpapers: ["label", "url"],
  customPages: ["slug", "title", "body", "image"],
  dailyTasks: ["id", "title", "time", "note"],
};
const TIMES = ["Morning", "Afternoon", "Evening", "Night", "Anytime"];
// Fields that have a pre-filled value, so a row where only these are set still counts as blank
const PREFILLED = { navLinks: ["icon", "area", "show"], dailyTasks: ["id", "time"] };
const LIST_KEYS = ["loginQuestions", ...Object.keys(SCHEMA)];
const OBJECT_KEYS = ["siteConfig"];

const text = (v, max = 500) => String(v ?? "").trim().slice(0, max);
const okLink = (u) => /^(\/[\w\-./?=#&%~]*|https?:\/\/[^\s"'<>]+)$/i.test(u);
const okImage = (u) => /^(https?:\/\/[^\s"'<>]+|\/[\w\-./%~]+|data:image\/[a-z+]+;base64,[A-Za-z0-9+/=]+)$/i.test(u);

function validate(key, value) {
  if (key === "loginQuestions") {
    const bad = value.findIndex((q) => !text(q?.question) || !norm(q?.answer, q?.type));
    if (bad !== -1) return { error: `Login question ${bad + 1} needs both a question and an answer` };
    return {
      value: value.map((q, i) => ({
        id: String(q.id || `q${i}`).slice(0, 40),
        question: text(q.question),
        answer: text(q.answer),
        type: q.type === "date" ? "date" : "text",
      })),
    };
  }

  if (key === "siteConfig") {
    const base = DEFAULTS.siteConfig;
    const out = {};
    for (const k of Object.keys(base)) out[k] = typeof base[k] === "number" ? base[k] : text(value[k] ?? base[k], 300);
    const n = Number(value.overlay);
    out.overlay = Number.isFinite(n) && value.overlay !== "" && value.overlay != null ? Math.min(0.85, Math.max(0, n)) : base.overlay;
    if (!["random", "first"].includes(out.wallpaperMode)) out.wallpaperMode = "random";
    if (!["either", "both", "her"].includes(out.streakRule)) out.streakRule = base.streakRule;
    for (const k of ["showMood", "showOpenWhen", "showSpin", "showScratch", "showDailyTasks"]) out[k] = out[k] === "no" ? "no" : "yes";
    if (!/^\d{1,2}-\d{1,2}$/.test(out.birthday)) out.birthday = base.birthday;
    return { value: out };
  }

  const fields = SCHEMA[key];
  const rows = value
    .map((r) => Object.fromEntries(fields.map((f) => [f, text(r?.[f], f === "body" || f === "text" ? 8000 : 500)])))
    .filter((r) => fields.some((f) => r[f] && !(PREFILLED[key] || []).includes(f))); // rows left blank are dropped

  const seen = new Set();
  const seenIds = new Set();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const at = `Row ${i + 1}`;
    if (key === "navLinks") {
      if (!r.label) return { error: `${at}: the button needs a name` };
      if (!okLink(r.to)) return { error: `${at}: the link must start with / (a page on this site) or https://` };
      if (!ICONS.includes(r.icon)) r.icon = "Heart";
      r.area = r.area === "more" ? "more" : "main";
      r.show = r.show === "no" ? "no" : "yes";
    } else if (key === "moodMessages") {
      if (!r.mood || !r.text) return { error: `${at}: needs both a mood and a message` };
    } else if (key === "openWhen") {
      if (!r.title || !r.text) return { error: `${at}: needs both a title and a letter` };
    } else if (key === "wallpapers") {
      if (!okImage(r.url)) return { error: `${at}: the image link must start with https://` };
    } else if (key === "customPages") {
      r.slug = r.slug.toLowerCase();
      if (!/^[a-z0-9-]{1,40}$/.test(r.slug)) return { error: `${at}: the page address can only use letters, numbers and dashes` };
      if (seen.has(r.slug)) return { error: `${at}: another page already uses the address "${r.slug}"` };
      seen.add(r.slug);
      if (!r.title) return { error: `${at}: the page needs a title` };
      if (r.image && !okImage(r.image)) return { error: `${at}: the image link must start with https://` };
    } else if (key === "dailyTasks") {
      if (!r.title) return { error: `${at}: the task needs a name` };
      if (!/^[a-zA-Z0-9_-]{1,40}$/.test(r.id) || seenIds.has(r.id)) r.id = "t" + Math.random().toString(36).slice(2, 9);
      seenIds.add(r.id);
      if (!TIMES.includes(r.time)) r.time = "Anytime";
    } else if (!r.text) {
      return { error: `${at}: can't be empty` };
    }
  }
  return { value: rows };
}

async function readAll() {
  let rows = [];
  try {
    rows = await prisma.siteContent.findMany();
  } catch {
    // table not created yet: the site still works with the defaults
  }
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  const out = {};
  for (const k of Object.keys(SCHEMA)) out[k] = Array.isArray(saved[k]) ? saved[k] : DEFAULTS[k] ?? [];
  const cfg = saved.siteConfig && typeof saved.siteConfig === "object" && !Array.isArray(saved.siteConfig) ? saved.siteConfig : {};
  out.siteConfig = { ...DEFAULTS.siteConfig, ...cfg };
  out.loginQuestions = await loadLoginQuestions();
  return out;
}

// Public: login page, menu, home page texts. Login ANSWERS are never sent.
router.get("/", async (_req, res) => {
  const { loginQuestions, ...rest } = await readAll();
  res.set("Cache-Control", "no-store");
  res.json({ ...rest, loginQuestions: loginQuestions.map(({ answer, ...q }) => q) });
});

// Admin: everything, including login answers.
router.get("/admin", authenticate, requireAdmin, async (_req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(await readAll());
});

router.put("/:key", authenticate, requireAdmin, async (req, res) => {
  const { key } = req.params;
  const isList = LIST_KEYS.includes(key);
  if (!isList && !OBJECT_KEYS.includes(key)) return res.status(400).json({ error: "Unknown content section" });

  const { value } = req.body || {};
  const shapeOk = isList ? Array.isArray(value) : value && typeof value === "object" && !Array.isArray(value);
  if (!shapeOk) return res.status(400).json({ error: isList ? "Expected a list" : "Expected an object" });
  if (JSON.stringify(value).length > 1_000_000) return res.status(413).json({ error: "Too much content" });

  const result = validate(key, value);
  if (result.error) return res.status(400).json({ error: result.error });

  const saved = await prisma.siteContent.upsert({
    where: { key },
    update: { value: result.value },
    create: { key, value: result.value },
  });
  res.json({ ok: true, key, updatedAt: saved.updatedAt });
});

export default router;
