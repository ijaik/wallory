import { memo, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from "react-icons/lu";
import SkeletonLoading from "./SkeletonLoading";
import { useFetchData } from "../hooks/useFetchData";
const SLIDE_SLOGANS = [
  "Curated high-resolution photography for every screen.",
  "Your space, your mood — tuned in seconds.",
  "Fresh scenes, crisp textures, effortless downloads.",
  "Designed for calm desktops and expressive lock screens.",
  "Minimalist light to darkroom contrast, all on Wallory.",
];
export default memo(function HeroSwiper({
  className = "",
  children,
  showSlogans = false,
  category = "wallpapers",
  heading = null,
}) {
  const API_KEY = import.meta.env.VITE_UNSPLASH_API_KEY;
  const { data, loading } = useFetchData(category, API_KEY, 5);
  const slides = data.filter((item) => item.urls?.regular);
  const swiperRef = useRef(null);
  const [loadedIds, setLoadedIds] = useState({});
  const [isPaused, setIsPaused] = useState(false);
  const handleImageReady = (key) => {
    setLoadedIds((prev) => ({ ...prev, [key]: true }));
  };
  const handleToggleAutoplay = () => {
    const swiper = swiperRef.current;
    if (!swiper?.autoplay) return;
    if (isPaused) {
      swiper.autoplay.start();
      setIsPaused(false);
    } else {
      swiper.autoplay.stop();
      setIsPaused(true);
    }
  };
  const handleFocusWithin = () => {
    const swiper = swiperRef.current;
    if (swiper?.autoplay?.running) {
      swiper.autoplay.stop();
      setIsPaused(true);
    }
  };
  const showFallbackHero = !loading && slides.length === 0;
  return (
    <section
      aria-label="Featured wallpapers"
      onFocus={handleFocusWithin}
      className={`wallory-hero mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6 ${className}`}
    >
      <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-line bg-zinc-900 sm:h-80 lg:h-96">
        {loading && slides.length === 0 ? (
          <SkeletonLoading isLoading={true} />
        ) : showFallbackHero ? (
          <div className="absolute inset-0 bg-zinc-900" aria-hidden="true" />
        ) : (
          <Swiper
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            spaceBetween={0}
            slidesPerView={1}
            keyboard={{ enabled: true }}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            pagination={{ clickable: true }}
            modules={[A11y, Autoplay, Keyboard, Pagination]}
            className="h-full w-full"
          >
            {slides.map((slide, index) => {
              const key = slide.id || slide.urls.regular;
              const isLoaded = Boolean(loadedIds[key]);
              return (
                <SwiperSlide key={key}>
                  <div className="relative h-full w-full">
                    <SkeletonLoading isLoading={!isLoaded} />
                    <img
                      className={`h-full w-full object-cover transition-opacity duration-300 ${
                        isLoaded ? "opacity-100" : "opacity-0"
                      }`}
                      src={slide.urls.regular}
                      width={slide.width}
                      height={slide.height}
                      alt={
                        slide.alt_description ||
                        `Featured wallpaper ${index + 1}`
                      }
                      loading={index === 0 ? undefined : "lazy"}
                      fetchPriority={index === 0 ? "high" : "low"}
                      onLoad={() => handleImageReady(key)}
                      onError={() => handleImageReady(key)}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-black/75 via-black/35 to-black/45"
                    />
                    {showSlogans && !heading && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
                        <p className="max-w-2xl text-center font-heading text-xl font-semibold tracking-tight text-white drop-shadow-md sm:text-3xl">
                          {SLIDE_SLOGANS[index] || SLIDE_SLOGANS[0]}
                        </p>
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        )}
        {(heading || children) && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-4 text-center sm:px-8">
            {heading}
            {children && (
              <div className="pointer-events-auto w-full max-w-xl">
                {children}
              </div>
            )}
          </div>
        )}
        {slides.length > 1 && (
          <div className="absolute right-3 bottom-3 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous slide"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80"
            >
              <LuChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleToggleAutoplay}
              aria-label={isPaused ? "Play slideshow" : "Pause slideshow"}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80"
            >
              {isPaused ? (
                <LuPlay className="size-4" aria-hidden="true" />
              ) : (
                <LuPause className="size-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next slide"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80"
            >
              <LuChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
});