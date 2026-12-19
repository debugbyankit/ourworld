import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  const songs = await prisma.song.findMany({ orderBy: { addedAt: "desc" } });
  res.json(songs);
});

router.post("/", authenticate, requireAdmin, async (req, res) => {
  const { title, artist, url, coverUrl } = req.body;
  if (!title || !url) return res.status(400).json({ error: "Title and URL required" });

  const song = await prisma.song.create({ data: { title, artist, url, coverUrl } });
  res.status(201).json(song);
});

router.put("/:id", authenticate, requireAdmin, async (req, res) => {
  const { title, artist, url, coverUrl } = req.body;
  const song = await prisma.song.update({
    where: { id: req.params.id },
    data: { title, artist, url, coverUrl },
  });
  res.json(song);
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.song.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
