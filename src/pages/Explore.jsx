import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { LuSearch, LuX } from "react-icons/lu";
import Nav from "../components/Nav";
import BottomNav from "../components/BottomNav";
import HeroSwiper from "../components/HeroSwiper";
import Card from "../components/Card";
import Footer from "../components/Footer";
const EXPLORE_CATEGORIES = [
  {
    title: "Abstract",
    image:
      "https://i.pinimg.com/736x/4a/10/9b/4a109be9a36688e819dc032d4311954e.jpg",
  },
  {
    title: "Animals",
    image:
      "https://i.pinimg.com/736x/50/36/01/503601502d70735740570308e99e9b96.jpg",
  },
  {
    title: "Anime",
    image:
      "https://i.pinimg.com/736x/67/ea/96/67ea96c307e0e41fa9da96c414032285.jpg",
  },
  {
    title: "Art",
    image:
      "https://i.pinimg.com/736x/06/27/c3/0627c36ceac5abbed870c7ae46779c61.jpg",
  },
  {
    title: "Captured",
    image:
      "https://i.pinimg.com/736x/a3/bd/99/a3bd99ff636a9cd1c51b07c65f1aae60.jpg",
  },
  {
    title: "Classic",
    image:
      "https://i.pinimg.com/736x/f2/a1/f5/f2a1f5a00ceefc664add2f820689bf57.jpg",
  },
  {
    title: "Clouds",
    image:
      "https://i.pinimg.com/736x/4a/58/ce/4a58ce664918acb5f443697b5204c36e.jpg",
  },
  {
    title: "Flowers",
    image:
      "https://i.pinimg.com/736x/2c/48/eb/2c48eb09c8ce474b29c0487e7a9eecdc.jpg",
  },
  {
    title: "Games",
    image:
      "https://i.pinimg.com/736x/b9/85/d8/b985d84b46764e10a8b2f9b081760d54.jpg",
  },
  {
    title: "Moon",
    image:
      "https://i.pinimg.com/736x/0f/b5/51/0fb551c005d31e7356e259efe33edddd.jpg",
  },
  {
    title: "Music",
    image:
      "https://i.pinimg.com/736x/e4/f8/4b/e4f84b1f324fd2bea7be0edbb6800e40.jpg",
  },
  {
    title: "Nature",
    image:
      "https://i.pinimg.com/736x/fe/0b/41/fe0b412e65b930b8c9b71a77eda87904.jpg",
  },
  {
    title: "Places",
    image:
      "https://i.pinimg.com/736x/21/4b/73/214b736d289c1e6033915cd12110cace.jpg",
  },
  {
    title: "Sunset",
    image:
      "https://i.pinimg.com/736x/95/b7/6e/95b76e8f39ec81ef22d90bdf509ec350.jpg",
  },
  {
    title: "Sports",
    image:
      "https://i.pinimg.com/736x/1f/a0/12/1fa012aacbe5040384b1f6a7e46cc2b4.jpg",
  },
  {
    title: "Travel",
    image:
      "https://i.pinimg.com/736x/77/b4/21/77b421686d6088e6527cf57d68c69e96.jpg",
  },
  {
    title: "Universe",
    image:
      "https://i.pinimg.com/736x/10/7f/e0/107fe0d91a7011065f4353926ea983ab.jpg",
  },
  {
    title: "Vehicles",
    image:
      "https://i.pinimg.com/736x/09/73/c8/0973c8a0f497717e720e2d7c68ef012a.jpg",
  },
];
function SearchForm({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) onSearch(trimmed);
    else inputRef.current?.focus();
  };
  return (
    <search>
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 rounded-full bg-black/70 p-1.5 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-md"
      >
        <label htmlFor="wallpaper-search" className="visually-hidden">
          Search wallpapers
        </label>
        <input
          ref={inputRef}
          id="wallpaper-search"
          type="search"
          name="q"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search themes, moods, or colors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="min-h-11 w-full bg-transparent pl-4 text-sm text-white outline-none placeholder:text-white/80 sm:text-base"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <LuX className="size-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search wallpapers"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-hover"
        >
          <LuSearch className="size-4" aria-hidden="true" />
        </button>
      </form>
    </search>
  );
}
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
        .from(".wallory-hero", { y: 18, opacity: 0 }, "-=0.3")
        .from(
          ".explore-grid > *",
          { y: 18, opacity: 0, stagger: 0.03 },
          "-=0.28",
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
        <div className="explore-heading mx-auto flex max-w-7xl flex-col gap-1.5 px-4 pt-7 sm:px-6">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Explore Wallpapers
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Search any keyword or pick a curated category to open its
            collection.
          </p>
        </div>
        <HeroSwiper>
          <SearchForm onSearch={openCategoryPage} />
        </HeroSwiper>
        <section
          aria-label="Wallpaper categories"
          className="mx-auto max-w-7xl px-4 pt-6 sm:px-6"
        >
          <div className="explore-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXPLORE_CATEGORIES.map((category) => (
              <Card
                key={category.title}
                title={category.title}
                image={category.image}
                to={`/explore/${encodeURIComponent(category.title)}`}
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