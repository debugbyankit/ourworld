import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Get all messages (public for girlfriend)
router.get("/", authenticate, async (req, res) => {
  const messages = await prisma.message.findMany({
    orderBy: { date: "desc" },
    include: { author: { select: { role: true } } },
  });
  res.json(messages);
});

// Get single message
router.get("/:id", authenticate, async (req, res) => {
  const msg = await prisma.message.findUnique({ where: { id: req.params.id } });
  if (!msg) return res.status(404).json({ error: "Not found" });
  res.json(msg);
});

// Create message (admin only)
router.post("/", authenticate, requireAdmin, async (req, res) => {
  const { title, content, date } = req.body;
  if (!title || !content) return res.status(400).json({ error: "Title and content required" });

  const message = await prisma.message.create({
    data: {
      title,
      content,
      date: date ? new Date(date) : new Date(),
      authorId: req.user.userId,
    },
  });
  res.status(201).json(message);
});

// Update message (admin only)
router.put("/:id", authenticate, requireAdmin, async (req, res) => {
  const { title, content, date, imageUrl } = req.body;
  const message = await prisma.message.update({
    where: { id: req.params.id },
    data: {
      title, content,
      date: date ? new Date(date) : undefined,
      imageUrl: imageUrl !== undefined ? imageUrl : undefined,
    },
  });
  res.json(message);
});

// Delete message (admin only)
router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.message.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

router.post("/", authenticate, async (req, res) => {
  if (req.user.role !== "admin" && req.user.role !== "girlfriend") {
    return res.status(403).json({ error: "Not allowed" });
  }

  const { content, title, date, imageUrl } = req.body;
  if (!content) return res.status(400).json({ error: "Content required" });

  const message = await prisma.message.create({
    data: {
      content,
      title:      title || null,
      date:       date ? new Date(date) : new Date(),
      authorRole: req.user.role,
      imageUrl:   imageUrl || null,
    },
  });
  res.status(201).json(message);
});

export default router;
