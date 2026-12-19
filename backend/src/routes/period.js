import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function normalizeDate(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getCyclePhase(cycleDay, cycleLength, periodLength) {
  const ovulationDay = cycleLength - 14;

  // Menstrual Phase
  if (cycleDay <= periodLength) {
    return {
      phase: "menstrual",
      label: "Period Days",
      emoji: "🌸",
    };
  }

  // Follicular Phase
  if (cycleDay < ovulationDay - 2) {
    return {
      phase: "follicular",
      label: "Your Glow Week",
      emoji: "✨",
    };
  }

  // Ovulation Phase
  if (cycleDay <= ovulationDay + 1) {
    return {
      phase: "ovulation",
      label: "Your Best Week",
      emoji: "🌟",
    };
  }

  // Luteal Phase
  return {
    phase: "luteal",
    label: "Rest & Recharge",
    emoji: "🌙",
  };
}

// ─────────────────────────────────────────────────────────────
// SETTINGS
// ─────────────────────────────────────────────────────────────

router.get("/settings", authenticate, async (req, res) => {
  let settings = await prisma.periodSettings.findUnique({
    where: { userId: req.user.userId },
  });

  if (!settings) {
    settings = await prisma.periodSettings.create({
      data: { userId: req.user.userId },
    });
  }

  res.json(settings);
});

router.put("/settings", authenticate, async (req, res) => {
  const {
    cycleLength,
    periodLength,
    lastPeriodStart,
    reminderNotes,
  } = req.body;

  const settings = await prisma.periodSettings.upsert({
    where: { userId: req.user.userId },

    update: {
      cycleLength: cycleLength ?? 28,
      periodLength: periodLength ?? 5,
      lastPeriodStart: lastPeriodStart
        ? normalizeDate(lastPeriodStart)
        : undefined,
      reminderNotes: reminderNotes ?? null,
    },

    create: {
      userId: req.user.userId,
      cycleLength: cycleLength ?? 28,
      periodLength: periodLength ?? 5,
      lastPeriodStart: lastPeriodStart
        ? normalizeDate(lastPeriodStart)
        : null,
      reminderNotes: reminderNotes ?? null,
    },
  });

  res.json(settings);
});

// ─────────────────────────────────────────────────────────────
// CYCLES
// ─────────────────────────────────────────────────────────────

router.get("/cycles", authenticate, async (req, res) => {
  const cycles = await prisma.periodCycle.findMany({
    where: { userId: req.user.userId },
    orderBy: { startDate: "desc" },
    take: 12,
  });

  res.json(cycles);
});

router.post("/cycles", authenticate, async (req, res) => {
  const { startDate, endDate, notes } = req.body;

  if (!startDate) {
    return res.status(400).json({
      error: "startDate required",
    });
  }

  const normalizedStart = normalizeDate(startDate);

  const cycle = await prisma.periodCycle.create({
    data: {
      userId: req.user.userId,
      startDate: normalizedStart,
      endDate: endDate ? normalizeDate(endDate) : null,
      notes: notes || null,
    },
  });

  // Update last period start
  await prisma.periodSettings.upsert({
    where: { userId: req.user.userId },

    update: {
      lastPeriodStart: normalizedStart,
    },

    create: {
      userId: req.user.userId,
      lastPeriodStart: normalizedStart,
    },
  });

  res.status(201).json(cycle);
});

router.patch("/cycles/:id", authenticate, async (req, res) => {
  const { endDate, notes } = req.body;

  const cycle = await prisma.periodCycle.update({
    where: { id: req.params.id },

    data: {
      endDate: endDate ? normalizeDate(endDate) : null,
      notes: notes ?? undefined,
    },
  });

  res.json(cycle);
});

router.delete("/cycles/:id", authenticate, async (req, res) => {
  await prisma.periodCycle.delete({
    where: { id: req.params.id },
  });

  res.json({ success: true });
});

// ─────────────────────────────────────────────────────────────
// DAILY LOGS
// ─────────────────────────────────────────────────────────────

router.get("/days", authenticate, async (req, res) => {
  const { from, to } = req.query;

  const where = {
    userId: req.user.userId,
  };

  if (from || to) {
    where.date = {};

    if (from) {
      where.date.gte = normalizeDate(from);
    }

    if (to) {
      where.date.lte = normalizeDate(to);
    }
  }

  const days = await prisma.periodDay.findMany({
    where,
    orderBy: { date: "asc" },
  });

  res.json(days);
});

router.post("/days", authenticate, async (req, res) => {
  const {
    date,
    flow,
    mood,
    symptoms,
    energy,
    notes,
  } = req.body;

  if (!date) {
    return res.status(400).json({
      error: "date required",
    });
  }

  const normalizedDate = normalizeDate(date);

  const day = await prisma.periodDay.upsert({
    where: {
      userId_date: {
        userId: req.user.userId,
        date: normalizedDate,
      },
    },

    update: {
      flow: flow ?? null,
      mood: mood ?? null,
      symptoms: symptoms
        ? JSON.stringify(symptoms)
        : null,
      energy: energy ?? null,
      notes: notes ?? null,
    },

    create: {
      userId: req.user.userId,
      date: normalizedDate,
      flow: flow ?? null,
      mood: mood ?? null,
      symptoms: symptoms
        ? JSON.stringify(symptoms)
        : null,
      energy: energy ?? null,
      notes: notes ?? null,
    },
  });

  res.json(day);
});

// ─────────────────────────────────────────────────────────────
// PREDICTIONS
// ─────────────────────────────────────────────────────────────

router.get("/predict", authenticate, async (req, res) => {
  const settings = await prisma.periodSettings.findUnique({
    where: { userId: req.user.userId },
  });

  if (!settings?.lastPeriodStart) {
    return res.json({
      nextPeriod: null,
      phase: "unknown",
      cycleDay: null,
    });
  }

  const last = normalizeDate(settings.lastPeriodStart);
  const today = normalizeDate(new Date());

  const cycleLength = settings.cycleLength || 28;
  const periodLength = settings.periodLength || 5;

  // Days since last period
  const msSince = today - last;
  const daysSince = Math.floor(msSince / 86400000);

  // Current cycle day
  const cycleDay =
    ((daysSince % cycleLength) + cycleLength) % cycleLength + 1;

  // Phase
  const {
    phase,
    label: phaseLabel,
    emoji: phaseEmoji,
  } = getCyclePhase(
    cycleDay,
    cycleLength,
    periodLength
  );

  // Next period date
  const cyclesElapsed = Math.floor(daysSince / cycleLength);

  const nextPeriodDate = new Date(last);

  nextPeriodDate.setDate(
    nextPeriodDate.getDate() +
    (cyclesElapsed + 1) * cycleLength
  );

  const daysUntilNext = Math.max(
    0,
    Math.ceil(
      (normalizeDate(nextPeriodDate) - today) / 86400000
    )
  );

  res.json({
    cycleDay,
    phase,
    phaseLabel,
    phaseEmoji,

    nextPeriodDate:
      nextPeriodDate.toISOString(),

    daysUntilNext,

    cycleLength,
    periodLength,

    reminderNotes:
      settings.reminderNotes || null,
  });
});

export default router;