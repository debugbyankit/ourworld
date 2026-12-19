import express from "express";
import cors from "cors";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import messageRoutes from "./routes/messages.js";
import diaryRoutes from "./routes/diary.js";
import songRoutes from "./routes/songs.js";
import memoryRoutes from "./routes/memories.js";
import chatRoutes from "./routes/chat.js";
import adminRoutes from "./routes/admin.js";
import settingsRoutes from "./routes/settings.js";
import extrasRoutes from "./routes/extras.js";
import { setupWebSocket } from "./utils/websocket.js";
import routes from "./routes/books_and_period_routes.js";
import studyRoutes from "./routes/study.js";
import periodRoutes from "./routes/period.js";
import streakRoutes from "./routes/streak.js";
import capsuleRoutes from "./routes/capsules.js";
import memeRoutes from "./routes/memes.js";
import adminDiaryRoutes from "./routes/adminDiary.js";



dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

// ── CORS ───────────────────────────────────────────────────────
const rawOrigin = process.env.FRONTEND_URL || "";
const allowedOrigins = [
  ...rawOrigin.split(",").map(o => o.trim()).filter(Boolean),
  "http://localhost:5173",
  "http://localhost:3000",
];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // allow curl / Postman
    const ok = allowedOrigins.some(o => origin === o || origin.startsWith(o));
    ok ? cb(null, true) : cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: "50mb" }));

// ── Static uploads ─────────────────────────────────────────────
// Railway has a persistent volume if you attach one, otherwise use /tmp
const uploadsPath = process.env.UPLOADS_PATH || "/tmp/uploads";
if (!fs.existsSync(uploadsPath)) fs.mkdirSync(uploadsPath, { recursive: true });
app.use("/uploads", express.static(uploadsPath));

// ── Routes ─────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/diary", diaryRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/memories", memoryRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/extras", extrasRoutes);
app.use("/api", routes);
app.use("/api/study", studyRoutes);
app.use("/api/period", periodRoutes);
app.use("/api/streak", streakRoutes);
app.use("/api/capsules", capsuleRoutes);
app.use("/api/memes", memeRoutes);  
app.use("/api/admin-diary", adminDiaryRoutes);  



app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", time: new Date().toISOString() })
);

// ── 404 handler ────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// ── Error handler ──────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(500).json({ error: err.message || "Server error" });
});



// ── WebSocket ──────────────────────────────────────────────────
setupWebSocket(wss);

// ── Start ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`💕 Romantic server running on port ${PORT}`);
  console.log(`   Allowed origins: ${allowedOrigins.join(", ")}`);
});
