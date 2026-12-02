import { useRef } from "react";
import { Link } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { FaGithub } from "react-icons/fa";
import {
  LuCamera,
  LuDownload,
  LuExternalLink,
  LuSlidersHorizontal,
  LuSparkles,
} from "react-icons/lu";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BottomNav from "../components/BottomNav";
const CAPABILITIES = [
  {
    Icon: LuSparkles,
    title: "Curated Discovery",
    description:
      "Browse Latest, Trending, Most Popular, or jump into any category and keyword.",
  },
  {
    Icon: LuSlidersHorizontal,
    title: "Live Studio Filters",
    description:
      "Tune brightness, contrast, saturation, blur, and presets directly in the browser.",
  },
  {
    Icon: LuDownload,
    title: "Ready to Download",
    description:
      "Export your customized wallpaper as a crisp JPEG or grab the full-resolution original.",
  },
];
export default function About() {
  const pageRef = useRef(null);
  useGSAP(
    () => {
      gsap
        .timeline({
          defaults: {
            ease: "power3.out",
            duration: 0.45,
            clearProps: "transform,opacity",
          },
        })
        .from(".about-hero > *", { y: 14, opacity: 0, stagger: 0.06 })
        .from(
          ".about-capabilities > *",
          { y: 16, opacity: 0, stagger: 0.07 },
          "-=0.25",
        )
        .from(
          ".about-creator > *",
          { y: 16, opacity: 0, stagger: 0.07 },
          "-=0.25",
        );
    },
    { scope: pageRef },
  );
  return (
    <div ref={pageRef} className="min-h-dvh bg-canvas text-ink">
      <Nav />
      <main
        id="main-content"
        className="mx-auto max-w-4xl px-4 pt-5 sm:px-6 sm:pt-6"
      >
        <section className="about-hero border-b border-line pb-6">
          <h1 className="font-heading text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            About Wallory
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Wallory is a wallpaper browser and studio for discovering,
            previewing, and customizing high-resolution photography from{" "}
            <a
              href="https://unsplash.com?utm_source=Wallory&utm_medium=referral"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline decoration-line transition-colors hover:text-accent-ink"
            >
              Unsplash
            </a>{" "}
            right on the web.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Explore Wallpapers
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-soft"
            >
              Back to Home
            </Link>
          </div>
        </section>
        <section
          aria-label="Key capabilities"
          className="about-capabilities grid grid-cols-1 gap-6 border-b border-line py-6 sm:grid-cols-3"
        >
          {CAPABILITIES.map(({ Icon, title, description }) => (
            <div key={title} className="space-y-1.5">
              <div className="flex items-center gap-2 text-accent-ink">
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <h2 className="font-heading text-base font-semibold text-ink">
                  {title}
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-muted">
                {description}
              </p>
            </div>
          ))}
        </section>
        <section
          aria-label="Creator and photography project"
          className="about-creator pt-6"
        >
          <h2 className="font-heading text-2xl font-semibold text-ink">
            Created by Jai
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Alongside Wallory, check out{" "}
            <strong className="font-semibold text-ink">Momented</strong> — my
            personal photography journal documenting light, shadow, and the
            moments in between, freely shared under CC0 1.0 public domain.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <a
              href="https://momented.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand/60 hover:bg-soft/60"
            >
              <div className="flex items-center gap-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
                  <LuCamera className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold text-ink">
                    Momented
                  </p>
                  <p className="text-xs text-muted">
                    Personal photography journal (CC0)
                  </p>
                </div>
              </div>
              <LuExternalLink
                className="size-4 shrink-0 text-muted transition-colors group-hover:text-accent-ink"
                aria-hidden="true"
              />
            </a>
            <a
              href="https://github.com/ijaik"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand/60 hover:bg-soft/60"
            >
              <div className="flex items-center gap-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-soft text-ink">
                  <FaGithub className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-sm font-semibold text-ink">
                    GitHub
                  </p>
                  <p className="text-xs text-muted">
                    @ijaik — Open-source code
                  </p>
                </div>
              </div>
              <LuExternalLink
                className="size-4 shrink-0 text-muted transition-colors group-hover:text-accent-ink"
                aria-hidden="true"
              />
            </a>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}