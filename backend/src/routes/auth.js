import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import prisma from "../utils/prisma.js";

const router = Router();

// Admin login
router.post("/admin", async (req, res) => {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: "Password required" });

  // const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminPassword = "admin123";
  const isValid = password === adminPassword;

  if (!isValid) return res.status(401).json({ error: "Invalid password" });

  // Get or create admin user
  let user = await prisma.user.findFirst({ where: { role: "admin" } });
  if (!user) {
    user = await prisma.user.create({ data: { role: "admin" } });
  }

  const token = jwt.sign(
    { userId: user.id, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "30d" },
  );

  await prisma.siteSettings.updateMany({
    data: { adminLoginCount: { increment: 1 } },
  });

  res.json({ token, role: "admin", userId: user.id });
});

// Girlfriend login - answer-based
router.post("/girlfriend", async (req, res) => {
  const { nickname, startDate } = req.body;

  const expectedNickname = (
    process.env.GIRLFRIEND_SECRET_NAME || "parvini"
  ).toLowerCase();
  const expectedDate = process.env.GIRLFRIEND_START_DATE || "29/01/2026";

  if (
    nickname?.toLowerCase().trim() !== expectedNickname ||
    startDate?.trim() !== expectedDate
  ) {
    return res.status(401).json({ error: "Hmm... that doesn't seem right 💔" });
  }

  // Get or create girlfriend user
  let user = await prisma.user.findFirst({ where: { role: "girlfriend" } });
  if (!user) {
    user = await prisma.user.create({ data: { role: "girlfriend" } });
  }

  const token = jwt.sign(
    { userId: user.id, role: "girlfriend" },
    process.env.JWT_SECRET,
    { expiresIn: "30d" },
  );

  res.json({ token, role: "girlfriend", userId: user.id });
});

// Verify token
router.get("/me", async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer "))
    return res.status(401).json({ error: "Unauthorized" });

  try {
    const decoded = jwt.verify(auth.slice(7), process.env.JWT_SECRET);
    res.json({ userId: decoded.userId, role: decoded.role });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
