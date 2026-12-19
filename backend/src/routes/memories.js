import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  const memories = await prisma.memory.findMany({ orderBy: { date: "desc" } });
  res.json(memories);
});

router.post("/", authenticate, requireAdmin, async (req, res) => {
  const { title, description, imageUrl, date } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });

  const memory = await prisma.memory.create({
    data: { title, description, imageUrl, date: date ? new Date(date) : new Date() },
  });
  res.status(201).json(memory);
});

router.put("/:id", authenticate, requireAdmin, async (req, res) => {
  const { title, description, imageUrl, date } = req.body;
  const memory = await prisma.memory.update({
    where: { id: req.params.id },
    data: { title, description, imageUrl, date: date ? new Date(date) : undefined },
  });
  res.json(memory);
});

router.delete("/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.memory.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
