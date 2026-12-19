import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// ── BUCKET LIST ────────────────────────────────────────────
router.get("/bucket", authenticate, async (req, res) => {
  const items = await prisma.bucketListItem.findMany({ orderBy: { createdAt: "asc" } });
  res.json(items);
});

router.post("/bucket", authenticate, async (req, res) => {
  const { title, description, emoji } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });
  const item = await prisma.bucketListItem.create({
    data: { title, description, emoji, addedBy: req.user.role },
  });
  res.status(201).json(item);
});

router.patch("/bucket/:id/toggle", authenticate, async (req, res) => {
  const item = await prisma.bucketListItem.findUnique({ where: { id: req.params.id } });
  const updated = await prisma.bucketListItem.update({
    where: { id: req.params.id },
    data: { completed: !item.completed, completedAt: !item.completed ? new Date() : null },
  });
  res.json(updated);
});

router.delete("/bucket/:id", authenticate, async (req, res) => {
  await prisma.bucketListItem.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ── WISHLIST ────────────────────────────────────────────────
router.get("/wishlist", authenticate, async (req, res) => {
  const items = await prisma.wishlist.findMany({ orderBy: { createdAt: "desc" } });
  res.json(items);
});

router.post("/wishlist", authenticate, async (req, res) => {
  const { title, description, imageUrl, price, url } = req.body;
  const item = await prisma.wishlist.create({
    data: { title, description, imageUrl, price, url, addedBy: req.user.role },
  });
  res.status(201).json(item);
});

router.patch("/wishlist/:id/gift", authenticate, async (req, res) => {
  const updated = await prisma.wishlist.update({
    where: { id: req.params.id },
    data: { gifted: true },
  });
  res.json(updated);
});

router.delete("/wishlist/:id", authenticate, async (req, res) => {
  await prisma.wishlist.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ── MOOD TRACKER ────────────────────────────────────────────
router.get("/mood", authenticate, async (req, res) => {
  const entries = await prisma.moodEntry.findMany({
    where: { userId: req.user.userId },
    orderBy: { date: "desc" },
    take: 30,
  });
  res.json(entries);
});

router.post("/mood", authenticate, async (req, res) => {
  const { mood, note } = req.body;
  const entry = await prisma.moodEntry.create({
    data: { mood, note, userId: req.user.userId },
  });
  res.status(201).json(entry);
});

// ── LOVE NOTES (scheduled) ──────────────────────────────────
router.get("/lovenotes", authenticate, async (req, res) => {
  const notes = await prisma.loveNote.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json(notes);
});

router.post("/lovenotes", authenticate, async (req, res) => {
  const { content, scheduledAt } = req.body;
  const note = await prisma.loveNote.create({
    data: { content, scheduledAt: scheduledAt ? new Date(scheduledAt) : null, authorId: req.user.userId },
  });
  res.status(201).json(note);
});

export default router;
