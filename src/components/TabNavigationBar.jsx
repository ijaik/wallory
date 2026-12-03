import { memo, useEffect, useState } from "react";
import { LuAward, LuFlame, LuSparkles } from "react-icons/lu";
import Wallpapers from "./Wallpapers";
const DEFAULT_CATEGORIES = [
  { name: "Latest", Icon: LuSparkles },
  { name: "Trending", Icon: LuFlame },
  { name: "Most Popular", Icon: LuAward },
];
export default memo(function TabNavigationBar({
  categories = DEFAULT_CATEGORIES,
  storageKey = "wallpapers",
}) {
  const [activeCategory, setActiveCategory] = useState(() => {
    try {
      const savedCategory = localStorage.getItem(
        `${storageKey}_activeCategory`,
      );
      if (savedCategory && categories.some((cat) => cat.name === savedCategory))
        return savedCategory;
    } catch {
      /* ignore unavailable storage */
    }
    return categories[0].name;
  });
  useEffect(() => {
    try {
      localStorage.setItem(`${storageKey}_activeCategory`, activeCategory);
    } catch {
      /* ignore unavailable storage */
    }
  }, [activeCategory, storageKey]);
  return (
    <>
      <nav
        aria-label="Wallpaper collections"
        className="sticky top-0 z-20 border-y border-line bg-canvas/90 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-start gap-2 overflow-x-auto px-4 py-2.5 sm:justify-center sm:px-6">
          {categories.map(({ name, Icon }) => {
            const isActive = activeCategory === name;
            return (
              <button
                key={name}
                type="button"
                onClick={(e) => {
                  setActiveCategory(name);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
                aria-pressed={isActive}
                className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-brand text-white"
                    : "bg-surface text-muted ring-1 ring-line hover:bg-soft hover:text-ink"
                }`}
              >
                {Icon && (
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                )}
                <span className="font-heading">{name}</span>
              </button>
            );
          })}
        </div>
      </nav>
      <Wallpapers category={activeCategory} />
    </>
  );
});