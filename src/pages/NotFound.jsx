import { useRef } from "react";
import { Link } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BottomNav from "../components/BottomNav";
export default function NotFound() {
  const pageRef = useRef(null);
  useGSAP(
    () => {
      gsap
        .timeline({
          defaults: { ease: "power3.out", clearProps: "transform,opacity" },
        })
        .from(".error-code", {
          opacity: 0,
          scale: 0.84,
          duration: 0.55,
          ease: "back.out(1.4)",
        })
        .from(".error-title", { opacity: 0, y: 16, duration: 0.4 }, "-=0.3")
        .from(".error-message", { opacity: 0, y: 14, duration: 0.4 }, "-=0.28")
        .from(
          ".action-buttons",
          { opacity: 0, scale: 0.94, duration: 0.35, ease: "back.out(1.2)" },
          "-=0.25",
        );
    },
    { scope: pageRef },
  );
  return (
    <div ref={pageRef} className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Nav />
      <main
        id="main-content"
        className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6"
      >
        <p className="error-code font-heading text-6xl font-bold tabular-nums text-accent-ink sm:text-8xl">
          404
        </p>
        <h1 className="error-title mt-3 font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Page Not Found
        </h1>
        <p className="error-message mt-4 text-base text-muted sm:text-lg">
          This route is not in the Wallory archive. Head back to Home or browse
          categories in Explore.
        </p>
        <div className="action-buttons mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Go Back Home
          </Link>
          <Link
            to="/explore"
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-soft"
          >
            Explore Wallpapers
          </Link>
        </div>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}