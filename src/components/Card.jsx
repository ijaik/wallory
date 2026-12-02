import { memo, useState } from "react";
import { Link } from "react-router";
import { LuArrowRight } from "react-icons/lu";
import SkeletonLoading from "./SkeletonLoading";
export default memo(function Card({ image, title, to }) {
  const [isLoading, setIsLoading] = useState(true);
  return (
    <Link
      to={to}
      aria-label={`Browse ${title} wallpapers`}
      className="group relative block aspect-16/10 w-full overflow-hidden rounded-2xl bg-zinc-900 text-left ring-1 ring-line transition-[ring-color] duration-200 hover:ring-brand/60"
    >
      <SkeletonLoading isLoading={isLoading} />
      <img
        className={`h-full w-full object-cover object-center transition-[opacity,transform] duration-300 ease-out group-hover:scale-105 ${
          isLoading ? "opacity-0" : "opacity-100"
        }`}
        src={image}
        alt=""
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={() => setIsLoading(false)}
      />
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