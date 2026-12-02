import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { LuArrowLeft } from "react-icons/lu";
import Nav from "../components/Nav";
import BottomNav from "../components/BottomNav";
import Wallpapers from "../components/Wallpapers";
import Footer from "../components/Footer";
export default function ExploreCategory() {
  const { category = "" } = useParams();
  const decodedCategory = category.trim();
  const pageRef = useRef(null);
  useEffect(() => {
    document.title = decodedCategory
      ? `${decodedCategory} — Explore | Wallory`
      : "Explore | Wallory";
  }, [decodedCategory]);
  useGSAP(
    () => {
      gsap
        .timeline({
          defaults: {
            ease: "power3.out",
            duration: 0.4,
            clearProps: "transform,opacity",
          },
        })
        .from(".category-header", { y: 14, opacity: 0 })
        .from(".category-feed", { y: 16, opacity: 0 }, "-=0.25");
    },
    { dependencies: [decodedCategory], scope: pageRef, revertOnUpdate: true },
  );
  return (
    <div ref={pageRef} className="min-h-dvh bg-canvas text-ink">
      <Nav />
      <main id="main-content">
        <div className="category-header mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <nav aria-label="Breadcrumbs" className="breadcrumb mb-3">
            <ol className="flex flex-wrap items-center gap-y-1 text-xs text-muted sm:text-sm">
              <li>
                <Link
                  to="/"
                  className="underline decoration-line transition-colors hover:text-ink"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/explore"
                  className="underline decoration-line transition-colors hover:text-ink"
                >
                  Explore
                </Link>
              </li>
              <li>
                <Link
                  to={`/explore/${encodeURIComponent(decodedCategory)}`}
                  aria-current="page"
                  className="font-semibold text-ink"
                >
                  {decodedCategory || "Category"}
                </Link>
              </li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {decodedCategory || "Category"}
            </h1>
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-soft"
            >
              <LuArrowLeft className="size-4" aria-hidden="true" />
              <span>All categories</span>
            </Link>
          </div>
        </div>
        <div className="category-feed">
          <Wallpapers category={decodedCategory} />
        </div>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}