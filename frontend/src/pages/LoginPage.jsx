import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import { Heart } from "lucide-react";
import "./LoginPage.css";

export default function LoginPage() {
  const [nickname, setNickname] = useState("");
  const [startDate, setStartDate] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginGirlfriend } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginGirlfriend(nickname.trim(), startDate.trim());
      toast.success("Hey Vanshika");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Doesn't seem right");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-orb orb1" />
        <div className="login-orb orb2" />
        <div className="login-orb orb3" />
      </div>

      <div className="login-card glass">
        {/* <div className="login-heart-icon">
          <Heart size={32} fill="currentColor" />
        </div> */}

        <h1 className="login-title">OURCHITCHAT</h1>
        {/* <p className="login-subtitle">
          A place made just for you, with all the love in my heart 🤍
        </p> */}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            {/* <label>What name did your boyfriend give you?</label> */}
            <input
              type="text"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              placeholder="Your special name..."
              required
              autoComplete="off"
            />
            {/* <span className="form-hint">💌 The name only you know</span> */}
          </div>

          <div className="form-group">
            {/* <label>When did your journey together begin?</label> */}
            <input
              type="text"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              placeholder="DDMMYYYY"
              required
              autoComplete="off"
            />
            {/* <span className="form-hint">📅 The date that changed everything</span> */}
          </div>

        
          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" /> Unlocking...
              </>
            ) : (
              <>
                 Login
              </>
            )}
          </button>

          
        
        </form>

        <div className="login-footer">
          <Link to="/admin/login" className="admin-link">Admin access →</Link>
        </div>
      </div>
    </div>
  );
}
