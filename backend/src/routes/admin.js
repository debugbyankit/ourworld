import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Dashboard stats — includes study stats now
router.get("/stats", authenticate, requireAdmin, async (req, res) => {
  const [messages, diary, songs, memories, chats, subjects, topics, questions] =
    await Promise.all([
      prisma.message.count(),
      prisma.diaryEntry.count(),
      prisma.song.count(),
      prisma.memory.count(),
      prisma.chatMessage.count(),
      prisma.subject.count(),
      prisma.topic.count(),
      prisma.practiceQuestion.count(),
    ]);

  res.json({ messages, diary, songs, memories, chats, subjects, topics, questions });
});

// Theme management
router.get("/themes", authenticate, requireAdmin, async (req, res) => {
  const themes = await prisma.theme.findMany({ orderBy: { createdAt: "desc" } });
  res.json(themes);
});

router.post("/themes", authenticate, requireAdmin, async (req, res) => {
  const { name, primaryColor, bgGradient, accentColor } = req.body;
  const theme = await prisma.theme.create({
    data: { name, primaryColor, bgGradient, accentColor },
  });
  res.status(201).json(theme);
});

router.patch("/themes/:id/activate", authenticate, requireAdmin, async (req, res) => {
  await prisma.theme.updateMany({ data: { isActive: false } });
  const theme = await prisma.theme.update({
    where: { id: req.params.id },
    data: { isActive: true },
  });
  res.json(theme);
});

router.delete("/themes/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.theme.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
