import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// Get diary entries (girlfriend sees own, admin sees all)
router.get("/", authenticate, async (req, res) => {
  const where = req.user.role === "admin" ? {} : { authorId: req.user.userId };
  const entries = await prisma.diaryEntry.findMany({
    where,
    orderBy: { date: "desc" },
  });
  res.json(entries);
});

// Create diary entry
router.post("/", authenticate, async (req, res) => {
  const { title, content, mood, date } = req.body;
  if (!content) return res.status(400).json({ error: "Content required" });

  const entry = await prisma.diaryEntry.create({
    data: {
      title,
      content,
      mood,
      date: date ? new Date(date) : new Date(),
      authorId: req.user.userId,
    },
  });
  res.status(201).json(entry);
});

// Update diary entry
router.put("/:id", authenticate, async (req, res) => {
  const entry = await prisma.diaryEntry.findUnique({ where: { id: req.params.id } });
  if (!entry) return res.status(404).json({ error: "Not found" });
  if (entry.authorId !== req.user.userId && req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const { title, content, mood } = req.body;
  const updated = await prisma.diaryEntry.update({
    where: { id: req.params.id },
    data: { title, content, mood },
  });
  res.json(updated);
});

// Delete diary entry
router.delete("/:id", authenticate, async (req, res) => {
  const entry = await prisma.diaryEntry.findUnique({ where: { id: req.params.id } });
  if (!entry) return res.status(404).json({ error: "Not found" });
  if (entry.authorId !== req.user.userId && req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  await prisma.diaryEntry.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
