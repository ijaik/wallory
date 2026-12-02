import { memo } from "react";
import { LuImageOff, LuRefreshCw, LuTriangleAlert } from "react-icons/lu";
import WallpaperItem from "./WallpaperItem";
import { useFetchData } from "../hooks/useFetchData";
const SKELETON_ASPECTS = [
  "aspect-[3/4]",
  "aspect-[4/5]",
  "aspect-[4/3]",
  "aspect-square",
  "aspect-[3/4]",
  "aspect-[4/5]",
  "aspect-[3/4]",
  "aspect-[4/3]",
];
export default memo(function Wallpapers({ category }) {
  const API_KEY = import.meta.env.VITE_UNSPLASH_API_KEY;
  const { data, loading, error, refetch } = useFetchData(category, API_KEY);
  return (
    <section
      aria-label={`${category} wallpapers`}
      className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6"
    >
      {loading && data.length === 0 ? (
        <div
          className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4"
          aria-busy="true"
          aria-label="Loading wallpapers"
        >
          {SKELETON_ASPECTS.map((aspect, index) => (
            <div
              key={index}
              className={`mb-4 w-full break-inside-avoid overflow-hidden rounded-xl bg-soft ring-1 ring-line ${aspect}`}
            >
              <div className="h-full w-full bg-linear-to-r from-soft via-line/70 to-soft animate-shimmer" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mx-auto my-8 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-danger/30 bg-danger-soft p-6 text-center"
        >
          <LuTriangleAlert className="size-7 text-danger" aria-hidden="true" />
          <p className="text-sm font-medium text-ink">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
          >
            <LuRefreshCw className="size-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : data.length > 0 ? (
        <>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-xs font-medium tabular-nums text-muted sm:text-sm">
              {data.length} wallpapers
            </p>
            <button
              type="button"
              onClick={refetch}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-medium text-muted transition-colors hover:bg-soft hover:text-ink"
            >
              <LuRefreshCw className="size-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
            {data.map((photo) => (
              <WallpaperItem key={photo.id} photo={photo} />
            ))}
          </div>
        </>
      ) : (
        <div className="mx-auto my-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <LuImageOff className="size-8 text-muted" aria-hidden="true" />
          <p className="font-heading text-lg font-semibold text-ink">
            No wallpapers found
          </p>
          <p className="text-sm text-muted">
            Try a different search keyword or pick another category.
          </p>
        </div>
      )}
    </section>
  );
});