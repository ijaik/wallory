import { memo, useState } from "react";
import { useNavigate } from "react-router";
import { LuImageOff, LuSlidersHorizontal } from "react-icons/lu";
import SkeletonLoading from "./SkeletonLoading";
export default memo(function WallpaperItem({ photo, index = 0 }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const handleOpen = () => {
    try {
      sessionStorage.setItem("wallory_selected_photo", JSON.stringify(photo));
    } catch {
      /* ignore unavailable storage */
    }
    navigate("/customize", { state: { photo } });
  };
  const label = photo.alt_description
    ? `Customize ${photo.alt_description} by ${photo.user.name}`
    : `Customize wallpaper by ${photo.user.name}`;
  const screenTag =
    photo.width && photo.height
      ? photo.width >= photo.height
        ? "Desktop"
        : "Mobile"
      : null;
  const shouldDeferRender = index >= 8;
  return (
    <button
      type="button"
      onClick={handleOpen}
      aria-label={label}
      style={
        shouldDeferRender
          ? {
              contentVisibility: "auto",
              containIntrinsicSize: "auto 320px",
            }
          : undefined
      }
      className="group relative mb-4 block w-full break-inside-avoid cursor-pointer overflow-hidden rounded-xl bg-soft text-left ring-1 ring-line transition-[ring-color] duration-200 hover:ring-brand/60"
    >
      <div
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
      >
        <SkeletonLoading isLoading={isLoading} />
        {hasError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-soft p-4 text-center text-xs text-muted">
            <LuImageOff className="size-5" aria-hidden="true" />
            <span>Preview unavailable</span>
          </div>
        ) : (
          <img
            src={photo.urls.regular}
            width={photo.width}
            height={photo.height}
            alt={photo.alt_description || `Wallpaper by ${photo.user.name}`}
            className={`h-full w-full object-cover transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.03] ${
              isLoading ? "opacity-0" : "opacity-100"
            }`}
            loading="lazy"
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setHasError(true);
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/85 via-black/45 to-transparent px-3 pt-10 pb-3 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{photo.user.name}</p>
            {screenTag && (
              <p className="truncate text-[11px] tabular-nums text-white/75">
                {screenTag} &middot; {photo.width}&times;{photo.height}
              </p>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
            <LuSlidersHorizontal className="size-3" />
            Customize
          </span>
        </div>
      </div>
    </button>
  );
});