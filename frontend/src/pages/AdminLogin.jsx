import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import { Shield, Eye, EyeOff } from "lucide-react";
import "./AdminLogin.css";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginAdmin(password);
      toast.success("Welcome back 💼");
      navigate("/admin");
    } catch (err) {
      toast.error(err.response?.data?.error || "Invalid password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-icon">
          <Shield size={28} />
        </div>
        <h2>Admin Access</h2>
        <p>Enter your password to manage the website</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ position: "relative" }}>
            <label>Password</label>
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Admin password..."
              required
            />
            <button
              type="button"
              className="show-pw-btn"
              onClick={() => setShow(s => !s)}
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 16 }} disabled={loading}>
            {loading ? "Authenticating..." : "Login"}
          </button>
        </form>

        <Link to="/login" className="back-link">← Back to girlfriend login</Link>
      </div>
    </div>
  );
}
