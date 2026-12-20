// ============================================================
// BOOKS ROUTES  — add to your Express router (e.g. routes/books.js)
// ============================================================
// 
// Prisma schema additions needed:
//
// model Book {
//   id          Int      @id @default(autoincrement())
//   title       String
//   author      String?
//   genre       String   @default("Other")
//   coverUrl    String?
//   fileUrl     String?
//   description String?
//   content     String?  @db.Text
//   readProgress Int     @default(0)
//   createdAt   DateTime @default(now())
// }

// model PeriodLog {
//   id        Int      @id @default(autoincrement())
//   date      DateTime
//   flow      String?
//   mood      String?
//   symptoms  String[] // Postgres array, or store as JSON string for SQLite
//   notes     String?
//   createdAt DateTime @default(now())
// }

// model PeriodSettings {
//   id            Int @id @default(1)
//   cycleLength   Int @default(28)
//   periodLength  Int @default(5)
// }
// ============================================================

// const express = require("express");
// const router = express.Router();
// const { PrismaClient } = require("@prisma/client");
// const prisma = new PrismaClient();

// // ---- BOOKS ----

// // GET all books
// router.get("/books", async (req, res) => {
//   try {
//     const books = await prisma.book.findMany({ orderBy: { createdAt: "desc" } });
//     res.json(books);
//   } catch (err) {
//     res.status(500).json({ error: "Could not fetch books" });
//   }
// });

// // POST add book (admin only)
// router.post("/books", async (req, res) => {
//   // Add your auth middleware as needed
//   try {
//     const { title, author, genre, coverUrl, fileUrl, description, content } = req.body;
//     if (!title) return res.status(400).json({ error: "Title required" });
//     const book = await prisma.book.create({
//       data: { title, author, genre: genre || "Other", coverUrl, fileUrl, description, content }
//     });
//     res.json(book);
//   } catch (err) {
//     res.status(500).json({ error: "Could not create book" });
//   }
// });

// // PATCH update read progress
// router.patch("/books/:id/progress", async (req, res) => {
//   try {
//     const { progress } = req.body;
//     const book = await prisma.book.update({
//       where: { id: Number(req.params.id) },
//       data: { readProgress: Number(progress) }
//     });
//     res.json(book);
//   } catch {
//     res.status(500).json({ error: "Error" });
//   }
// });

// // DELETE book (admin only)
// router.delete("/books/:id", async (req, res) => {
//   try {
//     await prisma.book.delete({ where: { id: Number(req.params.id) } });
//     res.json({ ok: true });
//   } catch {
//     res.status(500).json({ error: "Error" });
//   }
// });


// // ---- PERIOD TRACKER ----

// // GET all period logs
// router.get("/period/logs", async (req, res) => {
//   try {
//     const logs = await prisma.periodLog.findMany({ orderBy: { date: "desc" } });
//     // If symptoms stored as JSON string, parse them:
//     const parsed = logs.map(l => ({
//       ...l,
//       symptoms: typeof l.symptoms === "string" ? JSON.parse(l.symptoms) : (l.symptoms || [])
//     }));
//     res.json(parsed);
//   } catch {
//     res.status(500).json({ error: "Could not fetch logs" });
//   }
// });

// // POST add period log
// router.post("/period/logs", async (req, res) => {
//   try {
//     const { date, flow, mood, symptoms, notes } = req.body;
//     const log = await prisma.periodLog.create({
//       data: {
//         date: new Date(date),
//         flow,
//         mood,
//         symptoms: JSON.stringify(symptoms || []), // Use array if your DB supports it
//         notes
//       }
//     });
//     res.json({ ...log, symptoms: symptoms || [] });
//   } catch {
//     res.status(500).json({ error: "Could not save log" });
//   }
// });

// // DELETE period log
// router.delete("/period/logs/:id", async (req, res) => {
//   try {
//     await prisma.periodLog.delete({ where: { id: Number(req.params.id) } });
//     res.json({ ok: true });
//   } catch {
//     res.status(500).json({ error: "Error" });
//   }
// });

// // GET period settings
// router.get("/period/settings", async (req, res) => {
//   try {
//     let settings = await prisma.periodSettings.findFirst();
//     if (!settings) {
//       settings = await prisma.periodSettings.create({ data: { cycleLength: 28, periodLength: 5 } });
//     }
//     res.json(settings);
//   } catch {
//     res.status(500).json({ error: "Error" });
//   }
// });

// // PUT update period settings
// router.put("/period/settings", async (req, res) => {
//   try {
//     const { cycleLength, periodLength } = req.body;
//     const settings = await prisma.periodSettings.upsert({
//       where: { id: 1 },
//       update: { cycleLength: Number(cycleLength), periodLength: Number(periodLength) },
//       create: { id: 1, cycleLength: Number(cycleLength), periodLength: Number(periodLength) }
//     });
//     res.json(settings);
//   } catch {
//     res.status(500).json({ error: "Error" });
//   }
// });

// module.exports = router;












import express from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// ---- BOOKS ----

// GET all books
router.get("/books", authenticate, async (req, res) => {
  try {
    const books = await prisma.book.findMany({
      orderBy: { createdAt: "desc" }
    });
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch books" });
  }
});

// POST add book (admin only)
router.post("/books", authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      author,
      genre,
      coverUrl,
      fileUrl,
      description,
      content
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: "Title required" });
    }

    const book = await prisma.book.create({
      data: {
        title,
        author,
        genre: genre || "Other",
        coverUrl,
        fileUrl,
        description,
        content
      }
    });

    res.json(book);
  } catch (err) {
    res.status(500).json({ error: "Could not create book" });
  }
});

// PATCH update read progress
router.patch("/books/:id/progress", authenticate, async (req, res) => {
  try {
    const { progress } = req.body;

    const book = await prisma.book.update({
      where: { id: Number(req.params.id) },
      data: { readProgress: Number(progress) }
    });

    res.json(book);
  } catch (err) {
    res.status(500).json({ error: "Error updating progress" });
  }
});

// DELETE book (admin only)
router.delete("/books/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.book.delete({
      where: { id: Number(req.params.id) }
    });

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Error deleting book" });
  }
});

// ---- PERIOD TRACKER ----

export default router;