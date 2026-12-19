import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

const MILESTONES = [3, 7, 14, 30, 50, 100];

function todayIST() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function yesterdayIST() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function startOfDayIST(dateStr) {
  return new Date(`${dateStr}T00:00:00+05:30`);
}

function endOfDayIST(dateStr) {
  return new Date(`${dateStr}T23:59:59+05:30`);
}

async function getOrCreateStreak(userId) {
  let record = await prisma.streakRecord.findUnique({ where: { userId } });
  if (!record) {
    record = await prisma.streakRecord.create({ data: { userId } });
  }
  return record;
}

// ── GET current streak status ──────────────────────────────────
router.get("/", authenticate, async (req, res) => {
  const record = await getOrCreateStreak(req.user.userId);
  const today = todayIST();
  const yesterday = yesterdayIST();

  const lastDate = record.lastCheckinDate
    ? record.lastCheckinDate.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    : null;

  const isTodayDone = lastDate === today;
  const isStreakAlive = lastDate === today || lastDate === yesterday;

  // Auto-reset if broken (missed more than yesterday)
  let currentStreak = record.currentStreak;
  if (lastDate && lastDate < yesterday && currentStreak > 0) {
    currentStreak = 0;
    await prisma.streakRecord.update({
      where: { userId: req.user.userId },
      data: { currentStreak: 0 },
    });
  }

  // Today's check-in data
  const todayCheckin = await prisma.dailyCheckin.findUnique({
    where: {
      userId_date: {
        userId: req.user.userId,
        date: startOfDayIST(today),
      },
    },
  });

  // Unseen milestones
  const newMilestones = await prisma.streakMilestone.findMany({
    where: { userId: req.user.userId, seen: false },
    orderBy: { milestone: "asc" },
  });

  // Last 7 days checkins for calendar dots
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const recentCheckins = await prisma.dailyCheckin.findMany({
    where: {
      userId: req.user.userId,
      date: { gte: weekAgo },
    },
    orderBy: { date: "asc" },
  });

  res.json({
    currentStreak,
    longestStreak: record.longestStreak,
    totalDaysCompleted: record.totalDaysCompleted,
    isTodayDone,
    isStreakAlive,
    streakBroken: lastDate && lastDate < yesterday && record.longestStreak > 0,
    todayMood: todayCheckin?.mood || null,
    todayLove: todayCheckin?.loveMeter || null,
    newMilestones: newMilestones.map(m => m.milestone),
    recentCheckins: recentCheckins.map(c => ({
      date: c.date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
      mood: c.mood,
      loveMeter: c.loveMeter,
    })),
  });
});

// ── POST check-in (main streak action) ────────────────────────
router.post("/checkin", authenticate, async (req, res) => {
  const today = todayIST();
  const yesterday = yesterdayIST();
  const record = await getOrCreateStreak(req.user.userId);

  const lastDate = record.lastCheckinDate
    ? record.lastCheckinDate.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    : null;

  // Already checked in today
  if (lastDate === today) {
    return res.json({ alreadyDone: true, currentStreak: record.currentStreak });
  }

  // Calculate new streak
  const wasYesterday = lastDate === yesterday;
  const newStreak = wasYesterday ? record.currentStreak + 1 : 1;
  const newLongest = Math.max(newStreak, record.longestStreak);

  await prisma.streakRecord.update({
    where: { userId: req.user.userId },
    data: {
      currentStreak: newStreak,
      longestStreak: newLongest,
      lastCheckinDate: new Date(),
      totalDaysCompleted: record.totalDaysCompleted + 1,
    },
  });

  // Create today's checkin row
  await prisma.dailyCheckin.upsert({
    where: {
      userId_date: {
        userId: req.user.userId,
        date: startOfDayIST(today),
      },
    },
    update: {},
    create: {
      userId: req.user.userId,
      date: startOfDayIST(today),
    },
  });

  // Unlock milestones
  for (const m of MILESTONES) {
    if (newStreak >= m) {
      await prisma.streakMilestone.upsert({
        where: { userId_milestone: { userId: req.user.userId, milestone: m } },
        update: {},
        create: { userId: req.user.userId, milestone: m },
      });
    }
  }

  res.json({ alreadyDone: false, currentStreak: newStreak, longestStreak: newLongest });
});

// ── PATCH update mood / love meter ────────────────────────────
router.patch("/checkin", authenticate, async (req, res) => {
  const { mood, loveMeter } = req.body;
  const today = todayIST();

  const updated = await prisma.dailyCheckin.upsert({
    where: {
      userId_date: {
        userId: req.user.userId,
        date: startOfDayIST(today),
      },
    },
    update: {
      mood: mood ?? undefined,
      loveMeter: loveMeter ?? undefined,
    },
    create: {
      userId: req.user.userId,
      date: startOfDayIST(today),
      mood: mood || null,
      loveMeter: loveMeter || null,
    },
  });

  res.json(updated);
});

// ── POST mark milestones seen ─────────────────────────────────
router.post("/milestones/seen", authenticate, async (req, res) => {
  const { milestones } = req.body;
  await prisma.streakMilestone.updateMany({
    where: {
      userId: req.user.userId,
      milestone: { in: milestones },
    },
    data: { seen: true },
  });
  res.json({ success: true });
});

// ── GET admin summary ─────────────────────────────────────────
router.get("/admin/summary", authenticate, async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });

  const gfUser = await prisma.user.findFirst({
    where: { role: "girlfriend" },
    select: { id: true, lastSeenAt: true },
  });
  if (!gfUser) return res.json({ currentStreak: 0, longestStreak: 0, isTodayDone: false });

  const record = await getOrCreateStreak(gfUser.id);
  const today = todayIST();
  const lastDate = record.lastCheckinDate
    ? record.lastCheckinDate.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    : null;

  // Last 7 days
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const recentCheckins = await prisma.dailyCheckin.findMany({
    where: { userId: gfUser.id, date: { gte: weekAgo } },
    orderBy: { date: "asc" },
  });

  res.json({
    currentStreak: record.currentStreak,
    longestStreak: record.longestStreak,
    totalDaysCompleted: record.totalDaysCompleted,
    isTodayDone: lastDate === today,
    lastCheckinDate: record.lastCheckinDate,
    lastSeenAt: gfUser.lastSeenAt,  // ← add this
    recentCheckins: recentCheckins.map(c => ({
      date: c.date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
      mood: c.mood,
      loveMeter: c.loveMeter,
    })),
  });
});

export default router;