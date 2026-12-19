import { createContext, useContext, useState, useEffect } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      api.get("/auth/me")
        .then(res => setUser(res.data))
        .catch(() => localStorage.removeItem("token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const loginAdmin = async (password) => {
    const res = await api.post("/auth/admin", { password });
    localStorage.setItem("token", res.data.token);
    setUser({ userId: res.data.userId, role: "admin" });
    return res.data;
  };

  const loginGirlfriend = async (nickname, startDate) => {
    const res = await api.post("/auth/girlfriend", { nickname, startDate });
    localStorage.setItem("token", res.data.token);
    setUser({ userId: res.data.userId, role: "girlfriend" });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginAdmin, loginGirlfriend, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
