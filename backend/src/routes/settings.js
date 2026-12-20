import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Helper — get or create settings
async function getSettings() {
  let settings = await prisma.siteSettings.findFirst();
  if (!settings) {
    settings = await prisma.siteSettings.create({
      data: {
        coupleNames: "You & Me",
        startDate: new Date("2026-01-29"),
        heroMessage: "Every moment with you is a treasure.",
        showTimer: true,
        siteVisible: true,
      },
    });
  }
  return settings;
}

// Public — frontend calls this on load to check visibility
router.get("/", async (req, res) => {
  const settings = await getSettings();
  const theme = await prisma.theme.findFirst({ where: { isActive: true } });
  res.json({ ...settings, theme });
});

// Public lightweight check — just returns {visible: true/false}
// Frontend polls this or checks on load
router.get("/visibility", async (req, res) => {
  const settings = await getSettings();
  res.json({ visible: settings.siteVisible });
});

// Admin — update settings
router.put("/", authenticate, requireAdmin, async (req, res) => {
  const { coupleNames, startDate, heroMessage, showTimer, siteVisible } = req.body;
  const settings = await getSettings();

  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: {
      coupleNames: coupleNames ?? settings.coupleNames,
      startDate: startDate ? new Date(startDate) : settings.startDate,
      heroMessage: heroMessage ?? settings.heroMessage,
      showTimer: showTimer !== undefined ? showTimer : settings.showTimer,
      siteVisible: siteVisible !== undefined ? siteVisible : settings.siteVisible,
    },
  });

  res.json(updated);
});

// Admin — quick toggle (just flips visible without touching other settings)
router.patch("/visibility", authenticate, requireAdmin, async (req, res) => {
  const settings = await getSettings();
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: { siteVisible: !settings.siteVisible },
  });
  res.json({ visible: updated.siteVisible });
});

router.patch("/love-animation", authenticate, requireAdmin, async (req, res) => {
  const settings = await prisma.siteSettings.findFirst();
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: { showLoveAnimation: !settings.showLoveAnimation },
  });
  res.json({ showLoveAnimation: updated.showLoveAnimation });
});

router.patch("/chand-raat", authenticate, requireAdmin, async (req, res) => {
  const { enabled, msg } = req.body;
  let settings = await prisma.siteSettings.findFirst();
  if (!settings) settings = await prisma.siteSettings.create({ data: {} });
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: {
      showChandRaat: enabled !== undefined ? enabled : !settings.showChandRaat,
      chandRaatMsg:  msg !== undefined ? msg : settings.chandRaatMsg,
    },
  });
  res.json({ showChandRaat: updated.showChandRaat, chandRaatMsg: updated.chandRaatMsg });
});

// Public — she can restore without being logged in
router.patch("/end/restore", async (req, res) => {
  try {
    let settings = await prisma.siteSettings.findFirst();
    if (!settings) return res.status(404).json({ error: "No settings" });
    const updated = await prisma.siteSettings.update({
      where: { id: settings.id },
      data: { websiteEnded: false },
    });
    res.json({ websiteEnded: updated.websiteEnded });
  } catch (err) {
    res.status(500).json({ error: "Failed" });
  }
});

// Admin only — to turn it on
router.patch("/end", authenticate, async (req, res) => {
  const { ended } = req.body;
  let settings = await prisma.siteSettings.findFirst();
  if (!settings) settings = await prisma.siteSettings.create({ data: {} });
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: { websiteEnded: ended },
  });
  res.json({ websiteEnded: updated.websiteEnded });
});

router.patch("/decision", authenticate, requireAdmin, async (req, res) => {
  const { enabled } = req.body;
  let settings = await prisma.siteSettings.findFirst();
  if (!settings) settings = await prisma.siteSettings.create({ data: {} });
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: {
      showDecision: enabled !== undefined ? enabled : !settings.showDecision,
    },
  });
  res.json({ showDecision: updated.showDecision });
});


router.patch("/birthday", authenticate, requireAdmin, async (req, res) => {
  let settings = await prisma.siteSettings.findFirst();
  if (!settings) settings = await prisma.siteSettings.create({ data: {} });
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: { showBirthday: !settings.showBirthday },
  });
  res.json({ showBirthday: updated.showBirthday });
});

router.patch("/delete-forever", authenticate, async (req, res) => {
  try {
    let settings = await prisma.siteSettings.findFirst();
    if (!settings) return res.status(404).json({ error: "Not found" });
    const updated = await prisma.siteSettings.update({
      where: { id: settings.id },
      data: { websiteDeleted: true },
    });
    res.json({ websiteDeleted: updated.websiteDeleted });
  } catch {
    res.status(500).json({ error: "Failed" });
  }
});

// Admin restore
router.patch("/delete-restore", authenticate, requireAdmin, async (req, res) => {
  let settings = await prisma.siteSettings.findFirst();
  const updated = await prisma.siteSettings.update({
    where: { id: settings.id },
    data: { websiteDeleted: false },
  });
  res.json({ websiteDeleted: updated.websiteDeleted });
});


router.get("/admin-stats", authenticate, requireAdmin, async (req, res) => {
  const settings = await prisma.siteSettings.findFirst();
  res.json({ adminLoginCount: settings?.adminLoginCount || 0 });
});

export default router;