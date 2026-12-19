import { useState, useEffect, useRef, useCallback } from "react";
import Navbar from "../components/Navbar";
import api from "../utils/api";
import { RefreshCw, Heart, Laugh, Play } from "lucide-react";
import "./MemeFeedPage.css";

const SEEN_KEY = "seen_reddit_posts";
const SUBREDDITS = "memes,indianmemes,unexpected,me_irl,funny";

function getSeen() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || "[]")); }
  catch { return new Set(); }
}

function markSeen(id) {
  const seen = getSeen();
  seen.add(id);
  // Keep only last 500 to avoid localStorage overflow
  const arr = [...seen].slice(-500);
  localStorage.setItem(SEEN_KEY, JSON.stringify(arr));
}

// ── Single meme card ──────────────────────────────────────────
function MemeCard({ post, curated = false }) {
  const [liked, setLiked]       = useState(false);
  const [playing, setPlaying]   = useState(false);
  const videoRef                = useRef(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) { videoRef.current.pause(); setPlaying(false); }
    else { videoRef.current.play(); setPlaying(true); }
  };

  return (
    <div className="meme-card">
      {!curated && post.sub && (
        <div className="meme-sub">r/{post.sub}</div>
      )}

      {/* Media */}
      <div className="meme-media">
        {post.type === "video" ? (
          <div className="meme-video-wrap" onClick={togglePlay}>
            <video
              ref={videoRef}
              src={post.url}
              className="meme-video"
              loop
              playsInline
              onEnded={() => setPlaying(false)}
            />
            {!playing && (
              <div className="meme-play-overlay">
                <Play size={32} fill="white" />
              </div>
            )}
          </div>
        ) : (
          <img
            src={post.url}
            alt={post.title || post.caption || ""}
            className="meme-img"
            loading="lazy"
            onError={e => { e.target.parentElement.style.display = "none"; }}
          />
        )}
      </div>

      {/* Caption */}
      {(post.title || post.caption) && (
        <p className="meme-caption">{post.caption || post.title}</p>
      )}

      {/* Actions */}
      <div className="meme-actions">
        <button
          className={`meme-like ${liked ? "liked" : ""}`}
          onClick={() => setLiked(l => !l)}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
          {liked ? "Loved it" : "Love it"}
        </button>
      </div>
    </div>
  );
}

// ── Tab: Curated ──────────────────────────────────────────────
function CuratedFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/memes/curated")
      .then(r => setPosts(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="meme-loading"><div className="meme-spinner" /></div>;
  if (posts.length === 0) return (
    <div className="meme-empty">
      <Laugh size={40} strokeWidth={1} />
      <p>He's adding content here 🌸 Check back soon</p>
    </div>
  );

  return (
    <div className="meme-feed">
      {posts.map(p => <MemeCard key={p.id} post={p} curated />)}
    </div>
  );
}

// ── Tab: Reddit fresh feed ────────────────────────────────────
function RedditFeed() {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [after, setAfter]     = useState("");
  const [done, setDone]       = useState(false);
  const loaderRef             = useRef(null);

  const fetchMore = useCallback(async () => {
    if (loading || done) return;
    setLoading(true);
    try {
      const res = await api.get(`/memes/reddit?subs=${SUBREDDITS}&after=${after}`);
      const seen = getSeen();

      // Filter out already seen
      const fresh = res.data.posts.filter(p => !seen.has(p.id));
      fresh.forEach(p => markSeen(p.id));

      if (fresh.length === 0 && !res.data.after) { setDone(true); return; }
      setPosts(prev => [...prev, ...fresh]);
      setAfter(res.data.after || "");
      if (!res.data.after) setDone(true);
    } catch {}
    finally { setLoading(false); }
  }, [loading, done, after]);

  // Initial load
  useEffect(() => { fetchMore(); }, []);

  // Infinite scroll — load more when loader div is visible
  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) fetchMore();
    }, { threshold: 0.1 });
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [fetchMore]);

  const clearSeen = () => {
    localStorage.removeItem(SEEN_KEY);
    setPosts([]);
    setAfter("");
    setDone(false);
  };

  return (
    <div>
      <div className="reddit-toolbar">
        <p className="reddit-hint">Fresh memes — ones you've seen won't appear again 🔄</p>
        <button className="reddit-reset-btn" onClick={clearSeen}>
          <RefreshCw size={13} /> Reset seen
        </button>
      </div>

      <div className="meme-feed">
        {posts.map(p => <MemeCard key={p.id} post={p} />)}
      </div>

      <div ref={loaderRef} className="meme-loader">
        {loading && <div className="meme-spinner" />}
        {done && <p className="meme-done">You're all caught up! Tap Reset to see more 🌸</p>}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function MemeFeedPage() {
  const [tab, setTab] = useState("fresh");

  return (
    <div className="meme-page">
      <Navbar />
      <div className="meme-inner">
        <div className="meme-header">
          <h1 className="meme-title">Memes & Reels</h1>
          <p className="meme-sub">Because laughing together matters 😄</p>
        </div>

        <div className="meme-tabs">
          <button
            className={`meme-tab ${tab === "fresh" ? "active" : ""}`}
            onClick={() => setTab("fresh")}
          >
            🔥 Fresh Feed
          </button>
          <button
            className={`meme-tab ${tab === "curated" ? "active" : ""}`}
            onClick={() => setTab("curated")}
          >
            💕 From Him
          </button>
        </div>

        {tab === "fresh"    && <RedditFeed />}
        {tab === "curated"  && <CuratedFeed />}
      </div>
    </div>
  );
}