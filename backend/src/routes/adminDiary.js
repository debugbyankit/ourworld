import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Get all diary entries — she can read these
router.get("/", authenticate, async (req, res) => {
  const entries = await prisma.adminDiary.findMany({
    orderBy: { date: "asc" },
  });
  res.json(entries);
});

// Get single entry by date
router.get("/:date", authenticate, async (req, res) => {
  const date = new Date(req.params.date);
  const entry = await prisma.adminDiary.findFirst({
    where: {
      date: {
        gte: new Date(date.toISOString().slice(0, 10) + "T00:00:00.000Z"),
        lte: new Date(date.toISOString().slice(0, 10) + "T23:59:59.999Z"),
      },
    },
  });
  res.json(entry || null);
});

// Create or update entry — admin only
router.post("/", authenticate, requireAdmin, async (req, res) => {
  const { date, content, mood } = req.body;
  if (!date || !content) return res.status(400).json({ error: "date and content required" });

  const dateObj = new Date(date + "T00:00:00+05:30");

  const entry = await prisma.adminDiary.upsert({
    where: { date: dateObj },
    update: { content, mood: mood || null },
    create: { date: dateObj, content, mood: mood || null },
  });
  res.json(entry);
});

// Delete entry — admin only
router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.adminDiary.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;