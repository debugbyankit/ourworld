import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  Heart, Book, Music2, MessageCircle, Camera,
  Menu, X, LogOut, Settings, Star, Gift,
  Feather, GraduationCap, Activity, Flame,
  Laugh, ChevronDown, NotebookPen, MoreHorizontal,
  BookHeart, Sparkles
} from "lucide-react";
import "./Navbar.css";

// Primary links — always visible in navbar
const PRIMARY_LINKS = [
  { to: "/",        icon: Heart,         label: "Home"    },
  { to: "/chat",    icon: MessageCircle, label: "Chat"    },
  { to: "/diary",   icon: NotebookPen,   label: "Diary"   },
  // { to: "/memes",   icon: Laugh,         label: "Memes"   },
  { to: "/music",   icon: Music2,        label: "Music"   },
];

// Secondary links — shown in "More" dropdown
const MORE_LINKS = [
  { to: "/memories",  icon: Camera,        label: "Memories"    },
  // { to: "/bucket",    icon: Sparkles,      label: "Bucket List" },
  // { to: "/wishlist",  icon: Gift,          label: "Wishlist"    },
  { to: "/capsules",  icon: Gift,          label: "Capsules"    },
  { to: "/period",    icon: Activity,      label: "Cycle"       },
  { to: "/books",     icon: Book,          label: "Books"       },
  // { to: "/streak",    icon: Flame,         label: "Streak"      },
  // { to: "/letters",   icon: BookHeart,     label: "Our Story"   },
  // { to: "/study",     icon: GraduationCap, label: "Study"       },
  // { to: "/reassure",  icon: Heart,         label: "Just for You"},
];

// Link back to the NotesHub chat (set VITE_CHAT_URL to turn it on)
const CHAT_URL = (import.meta.env.VITE_CHAT_URL || "").replace(/\/+$/, "");
const chatHref = CHAT_URL ? `${CHAT_URL}/?stay=1` : "";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen]     = useState(false);
  const moreRef = useRef(null);

  const handleLogout = () => { logout(); navigate("/login"); };

  const isActive = (to) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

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

  const isMoreActive = MORE_LINKS.some(l => isActive(l.to));

  return (
    <>
      <nav className="navbar">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          {/* <div className="logo-icon-wrap">
            <Heart size={14} fill="currentColor" />
          </div> */}
          <span className="logo-text">OURCHITCHAT</span>
        </Link>

        {/* Desktop primary links */}
        <div className="navbar-links hide-mobile">
          {PRIMARY_LINKS.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${isActive(to) ? "active" : ""}`}
            >
              <Icon size={15} strokeWidth={isActive(to) ? 2.5 : 1.8} />
              <span>{label}</span>
            </Link>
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
                {MORE_LINKS.map(({ to, icon: Icon, label }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`more-link ${isActive(to) ? "active" : ""}`}
                    onClick={() => setMoreOpen(false)}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    <span>{label}</span>
                  </Link>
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
              {PRIMARY_LINKS.map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`mobile-link ${isActive(to) ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </Link>
              ))}

              <p className="mobile-section-label" style={{ marginTop: 12 }}>More</p>
              {MORE_LINKS.map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`mobile-link ${isActive(to) ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </Link>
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