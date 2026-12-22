import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { loadLoginQuestions, norm } from "../utils/loginQuestions.js";

const router = Router();

// Everything the admin panel is allowed to edit.
const LIST_KEYS = ["loginQuestions", "wallpapers", "funFacts", "moodMessages", "openWhen"];
const OBJECT_KEYS = ["siteConfig"];

async function readAll() {
  let rows = [];
  try {
    rows = await prisma.siteContent.findMany();
  } catch {
    // table not created yet: the site still works with built-in defaults
  }
  const out = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  out.loginQuestions = await loadLoginQuestions();
  return out;
}

// Public: login page, wallpapers, texts. Login ANSWERS are never sent.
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

  let { value } = req.body || {};
  if (isList ? !Array.isArray(value) : !(value && typeof value === "object" && !Array.isArray(value))) {
    return res.status(400).json({ error: isList ? "Expected a list" : "Expected an object" });
  }
  if (JSON.stringify(value).length > 1_000_000) return res.status(413).json({ error: "Too much content" });

  if (key === "loginQuestions") {
    const bad = value.findIndex((q) => !String(q?.question ?? "").trim() || !norm(q?.answer, q?.type));
    if (bad !== -1) return res.status(400).json({ error: `Login question ${bad + 1} needs both a question and an answer` });
    value = value.map((q, i) => ({
      id: String(q.id || `q${i}`).slice(0, 40),
      question: String(q.question).trim(),
      answer: String(q.answer).trim(),
      type: q.type === "date" ? "date" : "text",
    }));
  }

  const saved = await prisma.siteContent.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
  res.json({ ok: true, key, updatedAt: saved.updatedAt });
});

export default router;
