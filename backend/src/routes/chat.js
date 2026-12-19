import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate } from "../middleware/auth.js";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = Router();

// Use UPLOADS_PATH env var (set in Railway), fallback to /tmp/uploads
const uploadDir = process.env.UPLOADS_PATH || "/tmp/uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + path.extname(file.originalname).toLowerCase());
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(jpe?g|png|gif|webp|mp4|mov|avi|mp3|ogg|wav)$/i;
    cb(null, allowed.test(path.extname(file.originalname)));
  },
});

// GET  /api/chat  — message history
router.get("/", authenticate, async (_req, res) => {
  const messages = await prisma.chatMessage.findMany({
    orderBy: { createdAt: "asc" },
    take: 1000,
    include: {
      reactions: true,
      replyTo: { select: { id: true, content: true, senderRole: true, msgType: true } },
    },
  });
  res.json(messages);
});

// POST /api/chat/upload  — upload image / video / audio
router.post("/upload", authenticate, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const mediaUrl = `/uploads/${req.file.filename}`;
  const mime = req.file.mimetype;
  const mediaType = mime.startsWith("image") ? "image"
    : mime.startsWith("video") ? "video" : "audio";
  res.json({ mediaUrl, mediaType });
});

// POST /api/chat  — save message to DB
router.post("/", authenticate, async (req, res) => {
  const { content, mediaUrl, mediaType, msgType, replyToId } = req.body;
  if (!content && !mediaUrl) return res.status(400).json({ error: "Empty message" });

  let validReplyId = null;

  if (replyToId) {
  const replyExists = await prisma.chatMessage.findUnique({
    where: { id: replyToId },
  });

  if (replyExists) {
    validReplyId = replyToId;
  }
}

  const msg = await prisma.chatMessage.create({
    data: {
      content: content || null,
      mediaUrl: mediaUrl || null,
      mediaType: mediaType || null,
      msgType: msgType || "text",
      senderId: req.user.userId,  
      senderRole: req.user.role,
      replyToId: validReplyId,
    },
    include: {
      reactions: true,
      replyTo: { select: { id: true, content: true, senderRole: true } },
    },
  });
  res.status(201).json(msg);
});

// DELETE /api/chat/:id  — soft delete
router.delete("/:id", authenticate, async (req, res) => {
  const msg = await prisma.chatMessage.findUnique({ where: { id: req.params.id } });
  if (!msg) return res.status(404).json({ error: "Not found" });
  if (msg.senderId !== req.user.userId) return res.status(403).json({ error: "Forbidden" });
  await prisma.chatMessage.update({
    where: { id: req.params.id },
    data: { deleted: true, content: null, mediaUrl: null },
  });
  res.json({ success: true });
});

// POST /api/chat/:id/react
router.post("/:id/react", authenticate, async (req, res) => {
  const { emoji } = req.body;
  const key = { senderId: req.user.userId, messageId: req.params.id };
  const existing = await prisma.messageReaction.findUnique({ where: { senderId_messageId: key } });

  if (existing) {
    if (existing.emoji === emoji) {
      await prisma.messageReaction.delete({ where: { id: existing.id } });
      return res.json({ removed: true });
    }
    return res.json(await prisma.messageReaction.update({ where: { id: existing.id }, data: { emoji } }));
  }

  res.json(await prisma.messageReaction.create({ data: { emoji, ...key } }));
});

// POST /api/chat/seen
router.post("/seen", authenticate, async (req, res) => {
  const { messageIds } = req.body;
  if (!messageIds?.length) return res.json({ updated: 0 });
  const result = await prisma.chatMessage.updateMany({
    where: { id: { in: messageIds }, senderId: { not: req.user.userId }, seen: false },
    data: { seen: true, seenAt: new Date() },
  });
  res.json({ updated: result.count });
});

// POST /api/chat/calls  — log a call
router.post("/calls", authenticate, async (req, res) => {
  const { type, status, duration } = req.body;
  const log = await prisma.callLog.create({
    data: {
      callerId: req.user.userId,
      callerRole: req.user.role,
      type: type || "video",
      status: status || "missed",
      duration: duration || null,
    },
  });
  res.status(201).json(log);
});

// GET /api/chat/calls
router.get("/calls", authenticate, async (_req, res) => {
  const logs = await prisma.callLog.findMany({ orderBy: { startedAt: "desc" }, take: 50 });
  res.json(logs);
});

export default router;
