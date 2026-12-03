import { useEffect, useLayoutEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Explore from "./pages/Explore.jsx";
import ExploreCategory from "./pages/ExploreCategory.jsx";
import Customize from "./pages/Customize.jsx";
import NotFound from "./pages/NotFound.jsx";
import Intro from "./components/Intro.jsx";
const ROUTE_TITLES = {
  "/": "Wallory — Discover & Customize Wallpapers",
  "/explore": "Explore | Wallory",
  "/customize": "Customization Studio | Wallory",
  "/about": "About | Wallory",
};
export default function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const hasSeen = Boolean(localStorage.getItem("hasSeenIntro"));
      if (hasSeen) return false;
      const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
      const relPath =
        base && window.location.pathname.startsWith(base)
          ? window.location.pathname.slice(base.length) || "/"
          : window.location.pathname;
      return relPath === "/";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (/^\/explore\/[^/]+\/?$/.test(location.pathname)) return;
    document.title =
      ROUTE_TITLES[location.pathname] || "Page Not Found | Wallory";
  }, [location.pathname]);
  useLayoutEffect(() => {
    if (navigationType !== "POP" && !location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.search, location.hash, navigationType]);
  const handleIntroComplete = () => {
    try {
      localStorage.setItem("hasSeenIntro", "true");
    } catch {
      /* ignore unavailable storage */
    }
    setShowIntro(false);
  };
  if (showIntro) return <Intro onComplete={handleIntroComplete} />;
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/explore/:category" element={<ExploreCategory />} />
        <Route path="/customize" element={<Customize />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}