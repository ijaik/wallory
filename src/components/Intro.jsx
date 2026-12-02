import { memo, useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
export default memo(function Intro({ onComplete }) {
  const containerRef = useRef(null);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onComplete();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onComplete]);
  useGSAP(
    () => {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete();
        },
      });
      tl.from(".title span", {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.045,
        ease: "expo.out",
      })
        .from(
          ".tagline",
          {
            opacity: 0,
            y: 10,
            duration: 0.45,
            ease: "expo.out",
          },
          "-=0.25",
        )
        .to([".title span", ".tagline"], {
          opacity: 0,
          y: -8,
          duration: 0.35,
          delay: 0.45,
          ease: "power2.in",
        });
    },
    { scope: containerRef },
  );
  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas px-6"
      role="region"
      aria-label="Wallory introduction"
    >
      <button
        type="button"
        onClick={onComplete}
        className="absolute top-5 right-5 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-soft"
      >
        Skip
      </button>
      <div className="title flex items-center justify-center gap-0.5 sm:gap-1.5">
        {["W", "a", "l", "l", "o", "r", "y"].map((letter, index) => (
          <span
            key={index}
            className="inline-block font-brand text-5xl text-accent-ink sm:text-7xl lg:text-8xl"
          >
            {letter}
          </span>
        ))}
      </div>
      <p className="tagline mt-5 max-w-md text-center text-base font-medium text-muted sm:text-lg">
        Discover stunning wallpapers to personalize your world.
      </p>
    </div>
  );
});