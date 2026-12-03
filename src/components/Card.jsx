import { memo, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { LuArrowRight } from "react-icons/lu";
import SkeletonLoading from "./SkeletonLoading";
import { useFetchData } from "../hooks/useFetchData";
export default memo(function Card({ image = null, title, to }) {
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(
    () => Boolean(image) || typeof IntersectionObserver === "undefined",
  );
  const [loadedUrl, setLoadedUrl] = useState(null);
  const [failedUrl, setFailedUrl] = useState(null);
  useEffect(() => {
    if (isVisible || !cardRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [isVisible]);
  const API_KEY = import.meta.env.VITE_UNSPLASH_API_KEY;
  const { data, loading, error } = useFetchData(
    title,
    API_KEY,
    10,
    "landscape",
    {
      randomize: true,
      enabled: !image && isVisible,
    },
  );
  const fetchedPhoto = !image ? data[0] : null;
  const imageUrl = image || fetchedPhoto?.urls?.regular || null;
  const smallUrl = fetchedPhoto?.urls?.small;
  const isImgLoaded = Boolean(imageUrl && loadedUrl === imageUrl);
  const isImgFailed = Boolean(imageUrl && failedUrl === imageUrl);
  const showSkeleton =
    !error &&
    !isImgFailed &&
    (loading || (!image && !isVisible) || (Boolean(imageUrl) && !isImgLoaded));
  return (
    <Link
      ref={cardRef}
      to={to}
      aria-label={`Browse ${title} wallpapers`}
      className="group relative block aspect-16/10 w-full overflow-hidden rounded-2xl bg-zinc-900 text-left ring-1 ring-line transition-[ring-color] duration-200 hover:ring-brand/60"
    >
      <SkeletonLoading isLoading={showSkeleton} />
      {imageUrl && !isImgFailed && (
        <img
          className={`h-full w-full object-cover object-center transition-[opacity,transform] duration-300 ease-out group-hover:scale-105 ${
            isImgLoaded ? "opacity-100" : "opacity-0"
          }`}
          src={imageUrl}
          srcSet={
            smallUrl && imageUrl
              ? `${smallUrl} 400w, ${imageUrl} 1080w`
              : undefined
          }
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          width={fetchedPhoto?.width}
          height={fetchedPhoto?.height}
          alt=""
          loading="lazy"
          onLoad={() => setLoadedUrl(imageUrl)}
          onError={() => setFailedUrl(imageUrl)}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-black/15 transition-opacity group-hover:from-black/85"
      />
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-5">
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-white">
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="inline-flex size-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-[transform,background-color] duration-200 group-hover:translate-x-0.5 group-hover:bg-brand"
        >
          <LuArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
});