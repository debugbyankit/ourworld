import { createContext, useContext, useState, useEffect } from "react";
import api from "../utils/api";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(null);
  const [settings, setSettings] = useState(null);
  const [siteVisible, setSiteVisible] = useState(true);  // default true until checked
  const [visibilityChecked, setVisibilityChecked] = useState(false);

  useEffect(() => {
    // Check visibility first (lightweight call, no auth needed)
    api.get("/settings/visibility")
      .then(res => {
        setSiteVisible(res.data.visible);
        setVisibilityChecked(true);
      })
      .catch(() => {
        // If call fails, show site (don't hide on error)
        setSiteVisible(true);
        setVisibilityChecked(true);
      });

    // Load full settings
    api.get("/settings").then(res => {
      setSettings(res.data);
      setSiteVisible(res.data.siteVisible !== false); // default true
      if (res.data.theme) {
        applyTheme(res.data.theme);
        setTheme(res.data.theme);
      }
    }).catch(() => {});
  }, []);

  const applyTheme = (t) => {
    if (!t) return;
    const root = document.documentElement;
    if (t.primaryColor) root.style.setProperty("--rose", t.primaryColor);
    if (t.accentColor) root.style.setProperty("--gold", t.accentColor);
  };

  const refreshSettings = async () => {
    const res = await api.get("/settings");
    setSettings(res.data);
    setSiteVisible(res.data.siteVisible !== false);
    if (res.data.theme) {
      applyTheme(res.data.theme);
      setTheme(res.data.theme);
    }
    return res.data;
  };

  const toggleVisibility = async () => {
    const res = await api.patch("/settings/visibility");
    setSiteVisible(res.data.visible);
    return res.data.visible;
  };

  return (
    <ThemeContext.Provider value={{
      theme, settings, refreshSettings,
      siteVisible, visibilityChecked, toggleVisibility
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);