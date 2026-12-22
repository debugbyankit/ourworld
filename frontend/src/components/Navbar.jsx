import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useContent } from "../hooks/useContent";
import {
  Heart, Book, Music2, MessageCircle, Camera,
  Menu, X, LogOut, Settings, Star, Gift,
  Feather, GraduationCap, Activity, Flame,
  Laugh, ChevronDown, NotebookPen, MoreHorizontal,
  BookHeart, Sparkles, Moon, Sun, Mail
} from "lucide-react";
import "./Navbar.css";

// Icons the admin panel can pick from (names must match Admin → Edit site)
const ICONS = {
  Heart, MessageCircle, NotebookPen, Music2, Camera, Gift, Activity, Book,
  Star, Sparkles, BookHeart, Flame, Laugh, Feather, GraduationCap, Moon, Sun, Mail,
};

// Used only if the menu can't be loaded. The real list is edited in Admin → Edit site.
const DEFAULT_LINKS = [
  { to: "/", icon: "Heart", label: "Home", area: "main" },
  { to: "/chat", icon: "MessageCircle", label: "Chat", area: "main" },
  { to: "/diary", icon: "NotebookPen", label: "Diary", area: "main" },
  { to: "/music", icon: "Music2", label: "Music", area: "main" },
  { to: "/daily", icon: "Flame", label: "Daily", area: "main" },
  { to: "/memories", icon: "Camera", label: "Memories", area: "more" },
  { to: "/capsules", icon: "Gift", label: "Capsules", area: "more" },
  { to: "/period", icon: "Activity", label: "Cycle", area: "more" },
  { to: "/books", icon: "Book", label: "Books", area: "more" },
];

// Link back to the NotesHub chat (set VITE_CHAT_URL to turn it on)
const CHAT_URL = (import.meta.env.VITE_CHAT_URL || "").replace(/\/+$/, "");
const chatHref = CHAT_URL ? `${CHAT_URL}/?stay=1` : "";

// A link to a page on this site, or to another website (opens in a new tab)
function NavAnchor({ item, className, onClick, children }) {
  if (item.external) {
    return (
      <a href={item.to} className={className} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  return <Link to={item.to} className={className} onClick={onClick}>{children}</Link>;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen]     = useState(false);
  const moreRef = useRef(null);

  const saved = useContent("navLinks", null);
  const cfg = useContent("siteConfig", {});
  const logoText = cfg?.logoText || "OURCHITCHAT";

  const source = Array.isArray(saved) && saved.length ? saved : DEFAULT_LINKS;
  const items = source
    .filter((l) => l && l.label && l.to && l.show !== "no")
    .map((l) => ({ ...l, Icon: ICONS[l.icon] || Heart, external: /^https?:\/\//i.test(l.to) }));
  const PRIMARY_LINKS = items.filter((l) => l.area !== "more");
  const MORE_LINKS = items.filter((l) => l.area === "more");

  const handleLogout = () => { logout(); navigate("/login"); };

  const isActive = (item) =>
    item.external ? false : item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);

  // Close "more" dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close dropdowns on route change
  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  const isMoreActive = MORE_LINKS.some(isActive);

  return (
    <>
      <nav className="navbar">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-text">{logoText}</span>
        </Link>

        {/* Desktop primary links */}
        <div className="navbar-links hide-mobile">
          {PRIMARY_LINKS.map((item) => (
            <NavAnchor
              key={item.label + item.to}
              item={item}
              className={`nav-link ${isActive(item) ? "active" : ""}`}
            >
              <item.Icon size={15} strokeWidth={isActive(item) ? 2.5 : 1.8} />
              <span>{item.label}</span>
            </NavAnchor>
          ))}

          {/* More dropdown */}
          <div className="more-wrap" ref={moreRef}>
            <button
              className={`nav-link more-btn ${isMoreActive ? "active" : ""} ${moreOpen ? "more-open" : ""}`}
              onClick={() => setMoreOpen(o => !o)}
            >
              <MoreHorizontal size={15} strokeWidth={1.8} />
              <span>More</span>
              <ChevronDown
                size={12}
                style={{ transition: "transform 0.2s", transform: moreOpen ? "rotate(180deg)" : "none" }}
              />
            </button>

            {moreOpen && (
              <div className="more-dropdown">
                <p className="more-dropdown-label">More pages 🌸</p>
                {MORE_LINKS.map((item) => (
                  <NavAnchor
                    key={item.label + item.to}
                    item={item}
                    className={`more-link ${isActive(item) ? "active" : ""}`}
                    onClick={() => setMoreOpen(false)}
                  >
                    <item.Icon size={16} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </NavAnchor>
                ))}
                {user?.role === "admin" && (
                  <Link to="/admin" className="more-link" onClick={() => setMoreOpen(false)}>
                    <Settings size={16} strokeWidth={1.8} />
                    <span>Admin</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right controls */}
        <div className="navbar-right">
          {chatHref && (
            <a className="nav-logout hide-mobile" href={chatHref} title="Back to the chat">
              <span>💬 Chat</span>
            </a>
          )}

          <button className="nav-logout hide-mobile" onClick={handleLogout} title="Logout">
            <LogOut size={15} />
            <span>Logout</span>
          </button>
          <button
            className="menu-toggle hide-desktop"
            onClick={() => setMobileOpen(o => !o)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)}>
          <div className="mobile-drawer" onClick={e => e.stopPropagation()}>
            <div className="mobile-drawer-scroll">
              <p className="mobile-section-label">Main</p>
              {PRIMARY_LINKS.map((item) => (
                <NavAnchor
                  key={item.label + item.to}
                  item={item}
                  className={`mobile-link ${isActive(item) ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <item.Icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavAnchor>
              ))}

              {MORE_LINKS.length > 0 && (
                <p className="mobile-section-label" style={{ marginTop: 12 }}>More</p>
              )}
              {MORE_LINKS.map((item) => (
                <NavAnchor
                  key={item.label + item.to}
                  item={item}
                  className={`mobile-link ${isActive(item) ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <item.Icon size={18} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavAnchor>
              ))}

              {user?.role === "admin" && (
                <>
                  <p className="mobile-section-label" style={{ marginTop: 12 }}>Admin</p>
                  <Link to="/admin" className="mobile-link" onClick={() => setMobileOpen(false)}>
                    <Settings size={18} strokeWidth={1.8} />
                    <span>Admin Panel</span>
                  </Link>
                </>
              )}

              {chatHref && (
                <a className="mobile-logout" href={chatHref}>💬 Back to chat</a>
              )}

              <button className="mobile-logout" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
