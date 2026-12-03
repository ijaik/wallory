import { useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Nav from "../components/Nav";
import BottomNav from "../components/BottomNav";
import Card from "../components/Card";
import Footer from "../components/Footer";
import SearchForm from "../components/SearchForm";
const EXPLORE_CATEGORIES = [
  "Nature",
  "Abstract",
  "Universe",
  "Aesthetic",
  "Moon",
  "Sunset",
];
export const WALLPAPER_MOODS = [
  "AMOLED Dark",
  "Minimal",
  "Gradient",
  "Cyberpunk",
  "Mountains",
  "Architecture",
];
export default function Explore() {
  const navigate = useNavigate();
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
        .from(".explore-heading", { y: 16, opacity: 0 })
        .from(".explore-search", { y: 16, opacity: 0 }, "-=0.28")
        .from(".explore-moods", { y: 12, opacity: 0 }, "-=0.26")
        .from(
          ".explore-grid > *",
          { y: 18, opacity: 0, stagger: 0.04 },
          "-=0.25",
        );
    },
    { scope: pageRef },
  );
  const openCategoryPage = (category) => {
    navigate(`/explore/${encodeURIComponent(category)}`);
  };
  return (
    <div ref={pageRef} className="min-h-dvh bg-canvas text-ink">
      <Nav />
      <main id="main-content">
        <section
          aria-labelledby="explore-title"
          className="border-b border-line bg-surface/40"
        >
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
            <div className="explore-heading max-w-2xl">
              <h1
                id="explore-title"
                className="font-heading text-3xl font-bold tracking-tight text-ink sm:text-4xl"
              >
                Explore Wallpapers
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                Search any mood, color, or scene — or jump straight into a
                curated wallpaper collection.
              </p>
            </div>
            <div className="explore-search mt-6 max-w-2xl">
              <SearchForm onSearch={openCategoryPage} />
            </div>
            <nav
              aria-label="Popular wallpaper styles"
              className="explore-moods mt-4 flex flex-wrap items-center gap-2"
            >
              <span className="mr-1 text-xs font-medium text-muted">
                Quick picks:
              </span>
              {WALLPAPER_MOODS.map((mood) => (
                <Link
                  key={mood}
                  to={`/explore/${encodeURIComponent(mood)}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-brand/60 hover:bg-soft"
                >
                  {mood}
                </Link>
              ))}
            </nav>
          </div>
        </section>
        <section
          aria-labelledby="explore-categories-heading"
          className="mx-auto max-w-7xl px-4 pt-8 sm:px-6"
        >
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="explore-categories-heading"
              className="font-heading text-lg font-semibold text-ink sm:text-xl"
            >
              Browse Categories
            </h2>
            <p className="text-xs text-muted">
              Curated high-resolution collections
            </p>
          </div>
          <div className="explore-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXPLORE_CATEGORIES.map((title) => (
              <Card
                key={title}
                title={title}
                to={`/explore/${encodeURIComponent(title)}`}
              />
            ))}
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}