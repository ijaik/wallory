import { useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { LuArrowRight, LuSlidersHorizontal } from "react-icons/lu";
import Nav from "../components/Nav";
import BottomNav from "../components/BottomNav";
import TabNavigationBar from "../components/TabNavigationBar";
import Footer from "../components/Footer";
import SearchForm from "../components/SearchForm";
import { WALLPAPER_MOODS } from "./Explore";
export default function Home() {
  const pageRef = useRef(null);
  const navigate = useNavigate();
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
        .from(".home-hero-copy > *", { y: 16, opacity: 0, stagger: 0.05 })
        .from(".home-device-panel", { y: 18, scale: 0.97, opacity: 0 }, "-=0.3")
        .from(".home-feed", { y: 16, opacity: 0 }, "-=0.25");
    },
    { scope: pageRef },
  );
  const handleSearch = (term) => {
    navigate(`/explore/${encodeURIComponent(term)}`);
  };
  return (
    <div ref={pageRef} className="min-h-dvh bg-canvas text-ink">
      <Nav />
      <main id="main-content">
        <section
          aria-labelledby="home-hero-title"
          className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-9 sm:pb-10"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-12">
            <div className="home-hero-copy space-y-5">
              <div>
                <h1
                  id="home-hero-title"
                  className="font-heading text-3xl font-bold tracking-tight text-ink sm:text-5xl"
                >
                  Wallpapers tailored for every screen.
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                  Browse fresh Unsplash collections built for widescreen
                  desktops and tall lock screens, then crop and grade them live
                  before exporting.
                </p>
              </div>
              <div className="max-w-xl">
                <SearchForm onSearch={handleSearch} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {WALLPAPER_MOODS.map((topic) => (
                  <Link
                    key={topic}
                    to={`/explore/${encodeURIComponent(topic)}`}
                    className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:border-brand/60 hover:bg-soft"
                  >
                    {topic}
                  </Link>
                ))}
                <Link
                  to="/explore"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-accent-ink transition-colors hover:underline"
                >
                  <span>All categories</span>
                  <LuArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <aside
              aria-label="Wallpaper screen formats and studio"
              className="home-device-panel hidden border-l border-line pl-8 lg:block"
            >
              <div className="flex items-center justify-between gap-2 pb-3">
                <h2 className="font-heading text-sm font-semibold text-ink">
                  Ready for any display
                </h2>
                <span className="text-xs font-medium tabular-nums text-accent-ink">
                  Up to 4K export
                </span>
              </div>
              <div className="divide-y divide-line border-y border-line">
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-block aspect-video w-9 shrink-0 rounded-sm border border-line bg-surface"
                    />
                    <div>
                      <p className="text-sm font-medium text-ink">Desktop</p>
                      <p className="text-xs text-muted">
                        Crisp 16:9 widescreen crop
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-muted">
                    16:9
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="mx-2 inline-block aspect-9/16 w-5 shrink-0 rounded-sm border border-line bg-surface"
                    />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Mobile Lock Screen
                      </p>
                      <p className="text-xs text-muted">
                        Clock contrast preview
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-muted">
                    9:16
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-block aspect-21/9 w-9 shrink-0 rounded-sm border border-line bg-surface"
                    />
                    <div>
                      <p className="text-sm font-medium text-ink">
                        Ultrawide &amp; Studio
                      </p>
                      <p className="text-xs text-muted">
                        Live filters &amp; presets
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium tabular-nums text-muted">
                    21:9
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <Link
                  to="/customize"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:border-brand/60 hover:bg-soft"
                >
                  <LuSlidersHorizontal
                    className="size-3.5 text-accent-ink"
                    aria-hidden="true"
                  />
                  <span>Open Wallpaper Studio</span>
                </Link>
              </div>
            </aside>
          </div>
        </section>
        <div className="home-feed">
          <TabNavigationBar storageKey="home_wallpapers" />
        </div>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}