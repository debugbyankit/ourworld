import { Router } from "express";
import prisma from "../utils/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Get all curated memes
router.get("/curated", authenticate, async (req, res) => {
    const memes = await prisma.curatedMeme.findMany({
        orderBy: { order: "asc" },
    });
    res.json(memes);
});

// Admin — add curated meme
router.post("/curated", authenticate, requireAdmin, async (req, res) => {
    const { type, url, caption, order } = req.body;
    if (!url || !type) return res.status(400).json({ error: "url and type required" });
    const meme = await prisma.curatedMeme.create({
        data: { type, url, caption: caption || null, order: order || 0 },
    });
    res.status(201).json(meme);
});

// Admin — delete
router.delete("/curated/:id", authenticate, requireAdmin, async (req, res) => {
    await prisma.curatedMeme.delete({ where: { id: req.params.id } });
    res.json({ success: true });
});

// Reddit feed proxy — avoids CORS on frontend
// Subreddits are passed as query param: ?subs=indianmemes,memes
// Meme API feed
router.get("/reddit", authenticate, async (req, res) => {
  try {
    const response = await fetch(
      "https://meme-api.com/gimme/10",
      {
        headers: {
          "User-Agent": "OurChitChat/1.0"
        }
      }
    );

    const data = await response.json();

    const posts = data.memes
      .filter(m => m.url)
      .map(m => ({
        id: m.postLink || m.url,
        title: m.title,
        caption: m.title,
        type: "image",
        url: m.url,
        sub: m.subreddit
      }));

    res.json({
      posts,
      after: null
    });

  } catch (err) {
    console.error("MEME API ERROR:", err.message);

    res.status(500).json({
      error: "Failed to fetch memes"
    });
  }
});

export default router;