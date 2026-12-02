import { memo, useContext, useEffect, useRef, useState } from "react";
import { NavLink } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { LuCompass, LuHouse, LuMoon, LuSun } from "react-icons/lu";
import { ThemeContext } from "../contexts/themeContext.js";
export default memo(function BottomNav() {
  const navRef = useRef(null);
  const { isDarkMode, toggleDarkMode } = useContext(ThemeContext);
  const [isHidden, setIsHidden] = useState(false);
  const { contextSafe } = useGSAP({ scope: navRef });
  const handleToggleTheme = contextSafe(() => {
    const nextDark = !isDarkMode;
    toggleDarkMode();
    gsap.fromTo(
      ".theme-icon",
      { rotation: 0, scale: 0.65 },
      {
        rotation: nextDark ? 360 : -360,
        scale: 1,
        duration: 0.5,
        ease: "back.out(1.5)",
        overwrite: "auto",
      },
    );
  });
  useEffect(() => {
    let lastScrollTop = window.scrollY || document.documentElement.scrollTop;
    let rafId = 0;
    const updateVisibility = () => {
      rafId = 0;
      const currentScrollTop = Math.max(
        0,
        window.scrollY || document.documentElement.scrollTop,
      );
      const hasKeyboardFocus = Boolean(
        navRef.current?.querySelector(":focus-visible"),
      );
      if (hasKeyboardFocus || currentScrollTop <= 40) {
        setIsHidden(false);
        lastScrollTop = currentScrollTop;
        return;
      }
      const delta = currentScrollTop - lastScrollTop;
      if (Math.abs(delta) > 8) {
        setIsHidden(delta > 0);
        lastScrollTop = currentScrollTop;
      }
    };
    const handleScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateVisibility);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);
  const linkClass = ({ isActive }) =>
    `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-medium transition-colors duration-150 sm:text-sm ${
      isActive
        ? "bg-brand text-white shadow-xs"
        : "text-muted hover:bg-soft hover:text-ink"
    }`;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <nav
        ref={navRef}
        aria-label="Quick navigation"
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) setIsHidden(false);
        }}
        className={`rounded-full bg-surface/95 p-1.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.22)] backdrop-blur-lg transition-[transform,opacity] duration-200 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.75)] ${
          isHidden
            ? "pointer-events-none translate-y-24 opacity-0"
            : "pointer-events-auto translate-y-0 opacity-100"
        }`}
      >
        <ul className="flex items-center gap-1">
          <li>
            <NavLink to="/" end className={linkClass}>
              <LuHouse className="size-4 shrink-0" aria-hidden="true" />
              <span>Home</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/explore" className={linkClass}>
              <LuCompass className="size-4 shrink-0" aria-hidden="true" />
              <span>Explore</span>
            </NavLink>
          </li>
          <li>
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                isDarkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium text-muted transition-colors duration-150 hover:bg-soft hover:text-ink sm:text-sm"
            >
              <span className="theme-icon inline-flex">
                {isDarkMode ? (
                  <LuSun className="size-4 shrink-0" aria-hidden="true" />
                ) : (
                  <LuMoon className="size-4 shrink-0" aria-hidden="true" />
                )}
              </span>
              <span>{isDarkMode ? "Light" : "Dark"}</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
});