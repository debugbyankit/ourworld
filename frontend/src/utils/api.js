import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : "/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = String(err.config?.url || "");
    const isLoginAttempt = /\/auth\/(admin|girlfriend|sso)\/?$/.test(url);
    if (err.response?.status === 401 && !isLoginAttempt) {
      localStorage.removeItem("token");
      window.location.href = window.location.pathname.startsWith("/admin") ? "/admin/login" : "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
