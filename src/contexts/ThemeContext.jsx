import { useState, useEffect, useCallback, useMemo } from "react";
import { ThemeContext } from "./themeContext.js";
const getStoredTheme = () => {
  try {
    const saved = localStorage.getItem("theme");
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
};
const getSystemIsDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;
export const ThemeProvider = ({ children }) => {
  const [override, setOverride] = useState(getStoredTheme);
  const [systemIsDark, setSystemIsDark] = useState(getSystemIsDark);
  const isDarkMode = override ? override === "dark" : systemIsDark;
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (e) => setSystemIsDark(e.matches);
    const handleStorage = (e) => {
      if (e.key === "theme")
        setOverride(
          e.newValue === "light" || e.newValue === "dark" ? e.newValue : null,
        );
    };
    media.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      media.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);
  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = override || "light dark";
    document.documentElement.dataset.theme = isDarkMode ? "dark" : "light";
  }, [override, isDarkMode]);
  const toggleDarkMode = useCallback(() => {
    const target = isDarkMode ? "light" : "dark";
    const systemScheme = getSystemIsDark() ? "dark" : "light";
    try {
      if (target === systemScheme) {
        localStorage.removeItem("theme");
        setOverride(null);
      } else {
        localStorage.setItem("theme", target);
        setOverride(target);
      }
    } catch {
      setOverride(target);
    }
  }, [isDarkMode]);
  const value = useMemo(
    () => ({ isDarkMode, override, toggleDarkMode }),
    [isDarkMode, override, toggleDarkMode],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};