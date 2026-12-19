import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Get all capsules — locked ones show without content
router.get("/", authenticate, async (req, res) => {
  const capsules = await prisma.timeCapsule.findMany({
    orderBy: { unlockAt: "asc" },
  });

  const now = new Date();
  const result = capsules.map(c => {
    const isUnlocked = c.unlockAt <= now;
    return {
      id: c.id,
      title: c.title,
      unlockAt: c.unlockAt,
      isUnlocked,
      content:  isUnlocked ? c.content  : null,
      voiceUrl: isUnlocked ? c.voiceUrl : null,
      imageUrl: isUnlocked ? c.imageUrl : null,
    };
  });

  res.json(result);
});

// Mark as seen (when she opens it)
router.patch("/:id/seen", authenticate, async (req, res) => {
  const capsule = await prisma.timeCapsule.findUnique({ where: { id: req.params.id } });
  if (!capsule || capsule.unlockAt > new Date()) {
    return res.status(403).json({ error: "Not unlocked yet" });
  }
  const updated = await prisma.timeCapsule.update({
    where: { id: req.params.id },
    data: { seenAt: new Date() },
  });
  res.json(updated);
});

// Admin — create capsule
router.post("/", authenticate, requireAdmin, async (req, res) => {
  const { title, content, voiceUrl, imageUrl, unlockAt } = req.body;
  if (!title || !unlockAt) return res.status(400).json({ error: "title and unlockAt required" });

  const capsule = await prisma.timeCapsule.create({
    data: {
      title, content: content || null,
      voiceUrl: voiceUrl || null,
      imageUrl: imageUrl || null,
      unlockAt: new Date(unlockAt + "+05:30"), // ← treat input as IST
    },
  });
  res.status(201).json(capsule);
});

// Admin — list all (with content visible regardless of lock)
router.get("/admin/all", authenticate, requireAdmin, async (req, res) => {
  const capsules = await prisma.timeCapsule.findMany({ orderBy: { unlockAt: "asc" } });
  res.json(capsules);
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.timeCapsule.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;