import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { LuHeart } from "react-icons/lu";
export default memo(function Footer() {
  const [hearts, setHearts] = useState([]);
  const heartRefs = useRef({});
  const timerRef = useRef(null);
  const triggerHeartShower = () => {
    const batch = Array.from({ length: 10 }, () => ({
      id: crypto.randomUUID(),
      x: 10 + Math.random() * 80,
      y: 15 + Math.random() * 70,
      dx: Math.random() * 120 - 60,
      dy: -(50 + Math.random() * 70),
    }));
    setHearts(batch);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHearts([]), 3600);
  };
  useEffect(() => () => clearTimeout(timerRef.current), []);
  useGSAP(
    () => {
      if (hearts.length === 0) return;
      hearts.forEach(({ id, dx, dy }) => {
        const el = heartRefs.current[id];
        if (!el) return;
        gsap.fromTo(
          el,
          { scale: 0, opacity: 1, x: 0, y: 0 },
          {
            scale: 3.2,
            opacity: 0,
            x: dx,
            y: dy,
            duration: 3.4,
            ease: "back.out(1.4)",
          },
        );
      });
    },
    { dependencies: [hearts], revertOnUpdate: true },
  );
  useEffect(() => {
    Object.keys(heartRefs.current).forEach((key) => {
      if (!hearts.some((h) => h.id === key)) {
        delete heartRefs.current[key];
      }
    });
  }, [hearts]);
  return (
    <>
      {hearts.map(({ id, x, y }) => (
        <span
          key={id}
          ref={(el) => {
            if (el) heartRefs.current[id] = el;
          }}
          aria-hidden="true"
          className="pointer-events-none fixed z-50 text-pink-500"
          style={{ left: `${x}vw`, top: `${y}vh` }}
        >
          <LuHeart className="size-7 fill-current" />
        </span>
      ))}
      <footer
        className="mt-10 border-t border-line bg-surface/60 px-4 pt-8 pb-24 sm:px-6"
        aria-label="Wallory footer"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <span className="font-brand text-2xl text-accent-ink">Wallory</span>
            <p className="text-sm text-muted">
              Curated Unsplash wallpapers &amp; live studio filters.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted">
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-ink"
            >
              Explore
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-ink"
            >
              About
            </Link>
            <a
              href="https://momented.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-ink"
            >
              Momented
            </a>
            <a
              href="https://unsplash.com?utm_source=Wallory&utm_medium=referral"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center px-1 transition-colors hover:text-ink"
            >
              Unsplash
            </a>
          </div>
          <p className="flex items-center text-sm text-muted">
            <span>Made with</span>
            <button
              type="button"
              onClick={triggerHeartShower}
              aria-label="Celebrate with floating hearts"
              className="-mx-1 inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-pink-500 transition-transform hover:scale-110"
            >
              <LuHeart className="size-5 fill-current" aria-hidden="true" />
            </button>
            <span>by Jai</span>
          </p>
        </div>
      </footer>
    </>
  );
});