import { memo, useState } from "react";
import {
  LuImageOff,
  LuLayers,
  LuMonitor,
  LuRefreshCw,
  LuSmartphone,
  LuTriangleAlert,
} from "react-icons/lu";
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
const ORIENTATION_OPTIONS = [
  { value: "", label: "All", Icon: LuLayers },
  { value: "landscape", label: "Desktop", Icon: LuMonitor },
  { value: "portrait", label: "Mobile", Icon: LuSmartphone },
];
export default memo(function Wallpapers({ category }) {
  const API_KEY = import.meta.env.VITE_UNSPLASH_API_KEY;
  const [orientation, setOrientation] = useState("");
  const { data, loading, loadingMore, hasMore, error, refetch, loadMore } =
    useFetchData(category, API_KEY, 50, orientation);
  return (
    <section
      aria-label={`${category} wallpapers`}
      className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6"
    >
      <div
        role="toolbar"
        aria-label="Wallpaper feed controls"
        className="mb-4 flex items-center justify-between gap-2 sm:gap-3"
      >
        <div
          role="group"
          aria-label="Filter by screen orientation"
          className="inline-flex shrink-0 items-center rounded-full border border-line bg-surface p-1"
        >
          {ORIENTATION_OPTIONS.map(({ value, label, Icon }) => {
            const isSelected = orientation === value;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setOrientation(value)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition-colors sm:min-h-10 sm:px-3.5 sm:text-sm ${
                  isSelected
                    ? "bg-brand text-white"
                    : "text-muted hover:bg-soft hover:text-ink"
                }`}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {data.length > 0 && (
            <p className="hidden text-xs font-medium tabular-nums text-muted sm:inline sm:text-sm">
              {data.length} wallpapers
            </p>
          )}
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            aria-label="Load fresh wallpapers"
            title="Load fresh wallpapers"
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5 sm:text-sm"
          >
            <LuRefreshCw
              className={`size-3.5 shrink-0 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span className="hidden min-[370px]:inline">Refresh</span>
          </button>
        </div>
      </div>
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
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
            {data.map((photo, index) => (
              <WallpaperItem key={photo.id} photo={photo} index={index} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-6 text-sm font-medium text-ink transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingMore ? "Loading more..." : "Load more wallpapers"}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mx-auto my-12 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-line bg-surface p-8 text-center">
          <LuImageOff className="size-8 text-muted" aria-hidden="true" />
          <p className="font-heading text-lg font-semibold text-ink">
            No wallpapers found
          </p>
          <p className="text-sm text-muted">
            Try switching orientation to All, searching another keyword, or
            picking another category.
          </p>
        </div>
      )}
    </section>
  );
});