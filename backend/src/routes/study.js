import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// ─────────────────────────────────────────────
// SUBJECTS
// ─────────────────────────────────────────────

// GET all subjects with chapter count and progress
router.get("/subjects", authenticate, async (req, res) => {
  const subjects = await prisma.subject.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    include: {
      chapters: {
        include: {
          topics: {
            include: {
              progresses: { where: { userId: req.user.userId } },
            },
          },
        },
      },
    },
  });

  // Calculate progress per subject
  const withProgress = subjects.map(s => {
    const allTopics = s.chapters.flatMap(c => c.topics);
    const total = allTopics.length;
    const done = allTopics.filter(t =>
      t.progresses.some(p => p.status === "done")
    ).length;
    return {
      id: s.id, name: s.name, code: s.code,
      description: s.description, icon: s.icon,
      color: s.color, bgColor: s.bgColor, order: s.order,
      chapterCount: s.chapters.length,
      totalTopics: total, doneTopics: done,
      progress: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  });

  res.json(withProgress);
});

// GET single subject with full structure
router.get("/subjects/:id", authenticate, async (req, res) => {
  const subject = await prisma.subject.findUnique({
    where: { id: req.params.id },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: {
          topics: {
            orderBy: { order: "asc" },
            include: {
              progresses: { where: { userId: req.user.userId } },
              bookmarks: { where: { userId: req.user.userId } },
              contents: { select: { id: true, type: true, title: true }, orderBy: { order: "asc" } },
              questions: { select: { id: true, type: true } },
            },
          },
        },
      },
    },
  });
  if (!subject) return res.status(404).json({ error: "Not found" });
  res.json(subject);
});

// POST create subject (admin)
router.post("/subjects", authenticate, requireAdmin, async (req, res) => {
  const { name, code, description, icon, color, bgColor, order } = req.body;
  if (!name) return res.status(400).json({ error: "Name required" });
  const subject = await prisma.subject.create({
    data: { name, code, description, icon, color: color || "#e8647a", bgColor: bgColor || "#fdeef1", order: order || 0 },
  });
  res.status(201).json(subject);
});

// PUT update subject (admin)
router.put("/subjects/:id", authenticate, requireAdmin, async (req, res) => {
  const { name, code, description, icon, color, bgColor, order, isActive } = req.body;
  const subject = await prisma.subject.update({
    where: { id: req.params.id },
    data: { name, code, description, icon, color, bgColor, order, isActive },
  });
  res.json(subject);
});

// DELETE subject (admin)
router.delete("/subjects/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.subject.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ─────────────────────────────────────────────
// CHAPTERS
// ─────────────────────────────────────────────

router.get("/subjects/:subjectId/chapters", authenticate, async (req, res) => {
  const chapters = await prisma.chapter.findMany({
    where: { subjectId: req.params.subjectId },
    orderBy: { order: "asc" },
    include: { topics: { orderBy: { order: "asc" } } },
  });
  res.json(chapters);
});

router.post("/subjects/:subjectId/chapters", authenticate, requireAdmin, async (req, res) => {
  const { title, description, order } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });
  const chapter = await prisma.chapter.create({
    data: { title, description, order: order || 0, subjectId: req.params.subjectId },
  });
  res.status(201).json(chapter);
});

router.put("/chapters/:id", authenticate, requireAdmin, async (req, res) => {
  const { title, description, order } = req.body;
  const chapter = await prisma.chapter.update({
    where: { id: req.params.id },
    data: { title, description, order },
  });
  res.json(chapter);
});

router.delete("/chapters/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.chapter.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ─────────────────────────────────────────────
// TOPICS
// ─────────────────────────────────────────────

router.get("/chapters/:chapterId/topics", authenticate, async (req, res) => {
  const topics = await prisma.topic.findMany({
    where: { chapterId: req.params.chapterId },
    orderBy: { order: "asc" },
    include: {
      contents: { orderBy: { order: "asc" } },
      questions: { select: { id: true, type: true, marks: true } },
      progresses: { where: { userId: req.user.userId } },
      bookmarks: { where: { userId: req.user.userId } },
    },
  });
  res.json(topics);
});

// GET single topic with full content
router.get("/topics/:id", authenticate, async (req, res) => {
  const topic = await prisma.topic.findUnique({
    where: { id: req.params.id },
    include: {
      contents: { orderBy: { order: "asc" } },
      questions: { orderBy: { order: "asc" } },
      progresses: { where: { userId: req.user.userId } },
      bookmarks: { where: { userId: req.user.userId } },
      highlights: { where: { userId: req.user.userId } },
      chapter: { include: { subject: true } },
    },
  });
  if (!topic) return res.status(404).json({ error: "Not found" });
  res.json(topic);
});

router.post("/chapters/:chapterId/topics", authenticate, requireAdmin, async (req, res) => {
  const { title, order, isImportant, romanticNote } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });
  const topic = await prisma.topic.create({
    data: { title, order: order || 0, isImportant: isImportant || false, romanticNote, chapterId: req.params.chapterId },
  });
  res.status(201).json(topic);
});

router.put("/topics/:id", authenticate, requireAdmin, async (req, res) => {
  const { title, order, isImportant, romanticNote } = req.body;
  const topic = await prisma.topic.update({
    where: { id: req.params.id },
    data: { title, order, isImportant, romanticNote },
  });
  res.json(topic);
});

router.delete("/topics/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.topic.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ─────────────────────────────────────────────
// STUDY CONTENT (notes + PDFs)
// ─────────────────────────────────────────────

router.post("/topics/:topicId/content", authenticate, requireAdmin, async (req, res) => {
  const { type, title, body, fileUrl, order } = req.body;
  if (!title || !type) return res.status(400).json({ error: "Title and type required" });
  const content = await prisma.studyContent.create({
    data: { type, title, body: body || null, fileUrl: fileUrl || null, order: order || 0, topicId: req.params.topicId },
  });
  res.status(201).json(content);
});

router.put("/content/:id", authenticate, requireAdmin, async (req, res) => {
  const { title, body, fileUrl, order } = req.body;
  const content = await prisma.studyContent.update({
    where: { id: req.params.id },
    data: { title, body, fileUrl, order },
  });
  res.json(content);
});

router.delete("/content/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.studyContent.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ─────────────────────────────────────────────
// PRACTICE QUESTIONS
// ─────────────────────────────────────────────

router.get("/topics/:topicId/questions", authenticate, async (req, res) => {
  const questions = await prisma.practiceQuestion.findMany({
    where: { topicId: req.params.topicId },
    orderBy: { order: "asc" },
  });
  res.json(questions);
});

router.post("/topics/:topicId/questions", authenticate, requireAdmin, async (req, res) => {
  const { type, question, options, answer, explanation, marks, order } = req.body;
  if (!question || !answer) return res.status(400).json({ error: "Question and answer required" });
  const q = await prisma.practiceQuestion.create({
    data: {
      type: type || "long",
      question,
      options: options ? JSON.stringify(options) : null,
      answer,
      explanation: explanation || null,
      marks: marks || 2,
      order: order || 0,
      topicId: req.params.topicId,
    },
  });
  res.status(201).json(q);
});

router.put("/questions/:id", authenticate, requireAdmin, async (req, res) => {
  const { question, options, answer, explanation, marks, order } = req.body;
  const q = await prisma.practiceQuestion.update({
    where: { id: req.params.id },
    data: { question, options: options ? JSON.stringify(options) : undefined, answer, explanation, marks, order },
  });
  res.json(q);
});

router.delete("/questions/:id", authenticate, requireAdmin, async (req, res) => {
  await prisma.practiceQuestion.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ─────────────────────────────────────────────
// PROGRESS
// ─────────────────────────────────────────────

router.post("/topics/:topicId/progress", authenticate, async (req, res) => {
  const { status } = req.body; // "reading" | "done" | "revisit"
  const progress = await prisma.topicProgress.upsert({
    where: { userId_topicId: { userId: req.user.userId, topicId: req.params.topicId } },
    update: { status },
    create: { userId: req.user.userId, topicId: req.params.topicId, status },
  });
  res.json(progress);
});

router.delete("/topics/:topicId/progress", authenticate, async (req, res) => {
  await prisma.topicProgress.deleteMany({
    where: { userId: req.user.userId, topicId: req.params.topicId },
  });
  res.json({ success: true });
});

// ─────────────────────────────────────────────
// BOOKMARKS
// ─────────────────────────────────────────────

router.post("/topics/:topicId/bookmark", authenticate, async (req, res) => {
  const existing = await prisma.bookmark.findUnique({
    where: { userId_topicId: { userId: req.user.userId, topicId: req.params.topicId } },
  });
  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return res.json({ bookmarked: false });
  }
  await prisma.bookmark.create({ data: { userId: req.user.userId, topicId: req.params.topicId } });
  res.json({ bookmarked: true });
});

router.get("/bookmarks", authenticate, async (req, res) => {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: req.user.userId },
    include: {
      topic: {
        include: {
          chapter: { include: { subject: { select: { name: true, color: true, icon: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(bookmarks);
});

// ─────────────────────────────────────────────
// HIGHLIGHTS
// ─────────────────────────────────────────────

router.post("/highlights", authenticate, async (req, res) => {
  const { contentId, topicId, selectedText, color } = req.body;
  if (!contentId || !selectedText) return res.status(400).json({ error: "contentId and selectedText required" });
  const highlight = await prisma.highlight.create({
    data: { userId: req.user.userId, contentId, topicId, selectedText, color: color || "#ffd54f" },
  });
  res.status(201).json(highlight);
});

router.delete("/highlights/:id", authenticate, async (req, res) => {
  await prisma.highlight.deleteMany({
    where: { id: req.params.id, userId: req.user.userId },
  });
  res.json({ success: true });
});

router.get("/topics/:topicId/highlights", authenticate, async (req, res) => {
  const highlights = await prisma.highlight.findMany({
    where: { userId: req.user.userId, topicId: req.params.topicId },
    orderBy: { createdAt: "asc" },
  });
  res.json(highlights);
});

// ─────────────────────────────────────────────
// STUDY SESSIONS (timer log)
// ─────────────────────────────────────────────

router.post("/sessions", authenticate, async (req, res) => {
  const { subjectId, duration, sessionType } = req.body;
  if (!duration) return res.status(400).json({ error: "Duration required" });
  const session = await prisma.studySession.create({
    data: {
      userId: req.user.userId,
      subjectId: subjectId || null,
      duration,
      sessionType: sessionType || "custom",
    },
  });
  res.status(201).json(session);
});

router.get("/sessions", authenticate, async (req, res) => {
  // Last 30 days
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const sessions = await prisma.studySession.findMany({
    where: { userId: req.user.userId, date: { gte: since } },
    orderBy: { date: "desc" },
    include: { subject: { select: { name: true, color: true } } },
  });

  // Total minutes this week
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekTotal = sessions
    .filter(s => s.date >= weekAgo)
    .reduce((sum, s) => sum + s.duration, 0);

  res.json({ sessions, weekTotal });
});

// ─────────────────────────────────────────────
// STATS (for admin dashboard)
// ─────────────────────────────────────────────

router.get("/stats", authenticate, requireAdmin, async (req, res) => {
  const [subjects, topics, questions, sessions] = await Promise.all([
    prisma.subject.count(),
    prisma.topic.count(),
    prisma.practiceQuestion.count(),
    prisma.studySession.findMany({ select: { duration: true } }),
  ]);
  const totalStudyTime = sessions.reduce((s, x) => s + x.duration, 0);
  res.json({ subjects, topics, questions, totalStudyTime });
});

export default router;
