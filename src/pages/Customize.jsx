import { useCallback, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  LuArrowLeft,
  LuCheck,
  LuDownload,
  LuExternalLink,
  LuEye,
  LuImageOff,
  LuMonitor,
  LuRotateCcw,
  LuSmartphone,
  LuTriangleAlert,
} from "react-icons/lu";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import BottomNav from "../components/BottomNav";
import SkeletonLoading from "../components/SkeletonLoading";
const MAX_EXPORT_EDGE = 3840;
const DEFAULT_ADJUSTMENTS = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  blur: 0,
};
const FILTER_PRESETS = [
  { name: "Original", values: {} },
  { name: "Noir", values: { grayscale: 100, contrast: 118 } },
  { name: "Vintage", values: { sepia: 75, contrast: 108, brightness: 105 } },
  { name: "Vivid", values: { saturate: 155, contrast: 112 } },
  { name: "Moody", values: { brightness: 86, contrast: 124, saturate: 88 } },
  { name: "Dreamy", values: { brightness: 108, saturate: 115, blur: 2 } },
  { name: "Cyber", values: { hueRotate: 95, saturate: 145, contrast: 115 } },
];
const CROP_PRESETS = [
  { id: "original", label: "Original", ratio: null },
  { id: "16x9", label: "Desktop 16:9", ratio: 16 / 9 },
  { id: "21x9", label: "Ultrawide 21:9", ratio: 21 / 9 },
  { id: "9x16", label: "Phone 9:16", ratio: 9 / 16 },
  { id: "4x3", label: "Tablet 4:3", ratio: 4 / 3 },
];
const PREVIEW_FRAMES = [
  { id: "none", label: "Clean", Icon: null },
  { id: "phone", label: "Phone Lock", Icon: LuSmartphone },
  { id: "desktop", label: "Desktop", Icon: LuMonitor },
];

const SLIDER_CONTROLS = [
  { key: "brightness", label: "Brightness", min: 50, max: 150, unit: "%" },
  { key: "contrast", label: "Contrast", min: 50, max: 150, unit: "%" },
  { key: "saturate", label: "Saturation", min: 0, max: 200, unit: "%" },
  { key: "grayscale", label: "Grayscale", min: 0, max: 100, unit: "%" },
  { key: "sepia", label: "Sepia", min: 0, max: 100, unit: "%" },
  { key: "hueRotate", label: "Hue Rotate", min: 0, max: 360, unit: "deg" },
  { key: "blur", label: "Blur", min: 0, max: 10, unit: "px" },
];
const buildCssFilter = (adj) => {
  const parts = [];
  if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
  if (adj.saturate !== 100) parts.push(`saturate(${adj.saturate}%)`);
  if (adj.grayscale !== 0) parts.push(`grayscale(${adj.grayscale}%)`);
  if (adj.sepia !== 0) parts.push(`sepia(${adj.sepia}%)`);
  if (adj.hueRotate !== 0) parts.push(`hue-rotate(${adj.hueRotate}deg)`);
  if (adj.blur !== 0) parts.push(`blur(${adj.blur}px)`);
  return parts.length > 0 ? parts.join(" ") : "none";
};
const computeCropRect = (imgWidth, imgHeight, targetRatio) => {
  if (!targetRatio) return { sx: 0, sy: 0, sw: imgWidth, sh: imgHeight };
  const sourceRatio = imgWidth / imgHeight;
  if (Math.abs(sourceRatio - targetRatio) < 0.005) return { sx: 0, sy: 0, sw: imgWidth, sh: imgHeight };
  if (sourceRatio > targetRatio) {
    const sw = Math.round(imgHeight * targetRatio);
    return {
      sx: Math.round((imgWidth - sw) / 2),
      sy: 0,
      sw,
      sh: imgHeight,
    };
  }
  const sh = Math.round(imgWidth / targetRatio);
  return {
    sx: 0,
    sy: Math.round((imgHeight - sh) / 2),
    sw: imgWidth,
    sh,
  };
};
const readStoredPhoto = () => {
  try {
    const raw = sessionStorage.getItem("wallory_selected_photo");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const triggerBlobDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const loadCorsImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });
export default function Customize() {
  const navigate = useNavigate();
  const location = useLocation();
  const pageRef = useRef(null);
  const [photo] = useState(() => location.state?.photo || readStoredPhoto());
  const [adjustments, setAdjustments] = useState(DEFAULT_ADJUSTMENTS);
  const [selectedCropId, setSelectedCropId] = useState("original");
  const [previewFrame, setPreviewFrame] = useState("none");
  const [showOriginal, setShowOriginal] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [isDownloadingOriginal, setIsDownloadingOriginal] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [error, setError] = useState(null);
  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: {
          ease: "power3.out",
          duration: 0.45,
          clearProps: "transform,opacity",
        },
      });
      tl.from(".customize-header", { y: 12, opacity: 0 });
      if (photo) {
        tl.from(
          [".customize-canvas", ".customize-panel"],
          { y: 18, scale: 0.98, opacity: 0, stagger: 0.08 },
          "-=0.28",
        );
      } else {
        tl.from(
          ".customize-empty",
          { y: 16, scale: 0.97, opacity: 0 },
          "-=0.25",
        );
      }
    },
    { dependencies: [Boolean(photo)], scope: pageRef, revertOnUpdate: true },
  );
  const selectedCrop = useMemo(
    () =>
      CROP_PRESETS.find((preset) => preset.id === selectedCropId) ||
      CROP_PRESETS[0],
    [selectedCropId],
  );
  const cssFilter = useMemo(() => buildCssFilter(adjustments), [adjustments]);
  const isModified = useMemo(
    () =>
      selectedCropId !== "original" ||
      Object.keys(DEFAULT_ADJUSTMENTS).some(
        (key) => adjustments[key] !== DEFAULT_ADJUSTMENTS[key],
      ),
    [adjustments, selectedCropId],
  );
  const activePreset = useMemo(() => {
    const match = FILTER_PRESETS.find((preset) => {
      const merged = { ...DEFAULT_ADJUSTMENTS, ...preset.values };
      return Object.keys(DEFAULT_ADJUSTMENTS).every(
        (key) => merged[key] === adjustments[key],
      );
    });
    return match?.name || null;
  }, [adjustments]);
  const previewAspectRatio = useMemo(() => {
    if (selectedCrop.ratio && !showOriginal) return selectedCrop.ratio;
    if (photo?.width && photo?.height) return photo.width / photo.height;
    return 16 / 9;
  }, [selectedCrop.ratio, showOriginal, photo]);
  const exportDimensions = useMemo(() => {
    if (!photo?.width || !photo?.height) return null;
    const { sw, sh } = computeCropRect(
      photo.width,
      photo.height,
      selectedCrop.ratio,
    );
    const scale = Math.min(1, MAX_EXPORT_EDGE / Math.max(sw, sh));
    return {
      width: Math.round(sw * scale),
      height: Math.round(sh * scale),
    };
  }, [photo, selectedCrop.ratio]);
  const applyPreset = (preset) => {
    setAdjustments({ ...DEFAULT_ADJUSTMENTS, ...preset.values });
  };
  const handleSliderChange = (key, value) => {
    setAdjustments((prev) => ({ ...prev, [key]: Number(value) }));
  };
  const handleResetAll = () => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setSelectedCropId("original");
    setShowOriginal(false);
  };
  const handleBack = () => {
    if (location.key !== "default") navigate(-1);
    else navigate("/explore");
  };
  const handleDownloadCustomized = useCallback(async () => {
    if (!isLoaded || !photo) return;
    setError(null);
    setStatusMessage(null);
    setIsRendering(true);
    try {
      let img;
      try {
        img = await loadCorsImage(photo.urls.full || photo.urls.regular);
      } catch {
        img = await loadCorsImage(photo.urls.regular);
      }
      const { sx, sy, sw, sh } = computeCropRect(
        img.width,
        img.height,
        selectedCrop.ratio,
      );
      const scale = Math.min(1, MAX_EXPORT_EDGE / Math.max(sw, sh));
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = Math.round(sw * scale);
      canvas.height = Math.round(sh * scale);
      if (cssFilter !== "none") ctx.filter = cssFilter;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92),
      );
      const cropTag =
        selectedCrop.id !== "original" ? `${selectedCrop.id}-` : "";
      const filename = `wallory-${cropTag}${isModified ? "studio-" : ""}${
        photo.id || "wallpaper"
      }.jpg`;
      if (blob) triggerBlobDownload(blob, filename);
      else {
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/jpeg", 0.92);
        link.download = filename;
        link.click();
        link.remove();
      }
      setStatusMessage(
        `Wallpaper exported (${canvas.width}×${canvas.height} JPEG).`,
      );
    } catch {
      setError("Failed to export customized wallpaper. Please try again.");
    } finally {
      setIsRendering(false);
    }
  }, [
    isLoaded,
    photo,
    selectedCrop.ratio,
    selectedCrop.id,
    cssFilter,
    isModified,
  ]);
  const handleOriginalDownload = async () => {
    if (!isLoaded || !photo?.id) return;
    const API_KEY = import.meta.env.VITE_UNSPLASH_API_KEY;
    if (!API_KEY) {
      setError("Missing Unsplash API key for original download.");
      return;
    }
    setError(null);
    setStatusMessage(null);
    setIsDownloadingOriginal(true);
    try {
      const response = await fetch(
        `https://api.unsplash.com/photos/${photo.id}/download?client_id=${API_KEY}`,
      );
      if (!response.ok) throw new Error("API request failed.");
      const { url } = await response.json();
      const imageResponse = await fetch(url);
      if (!imageResponse.ok) throw new Error("Image download failed.");
      const blob = await imageResponse.blob();
      const slug = (photo.alt_description || photo.id || "wallpaper")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      triggerBlobDownload(blob, `${slug || "wallory-wallpaper"}.jpg`);
      setStatusMessage("Original full-resolution wallpaper downloaded.");
    } catch {
      setError("Failed to download original wallpaper.");
    } finally {
      setIsDownloadingOriginal(false);
    }
  };
  return (
    <div ref={pageRef} className="min-h-dvh bg-canvas text-ink">
      <Nav />
      <main id="main-content" className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="customize-header flex flex-wrap items-center justify-between gap-3 pb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:bg-soft"
            >
              <LuArrowLeft className="size-4" aria-hidden="true" />
              <span>Back</span>
            </button>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Wallpaper Studio
            </h1>
          </div>
          {exportDimensions && (
            <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium tabular-nums text-muted">
              Output: {exportDimensions.width} &times; {exportDimensions.height}{" "}
              px
            </span>
          )}
        </div>
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2.5 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-ink"
          >
            <LuTriangleAlert
              className="size-4 shrink-0 text-danger"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}
        {statusMessage && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2.5 rounded-xl border border-line bg-brand-soft px-4 py-3 text-sm font-medium text-brand-ink"
          >
            <LuCheck className="size-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
        {!photo ? (
          <div className="customize-empty mx-auto my-12 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-line bg-surface p-8 text-center">
            <LuImageOff className="size-10 text-muted" aria-hidden="true" />
            <h2 className="font-heading text-xl font-semibold text-ink">
              No wallpaper selected
            </h2>
            <p className="text-sm text-muted">
              Choose any wallpaper from Home or Explore to frame, filter, and
              export it for your screen.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/explore"
                className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
              >
                Explore Wallpapers
              </Link>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-soft"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <section
              aria-label="Wallpaper preview"
              className="customize-canvas rounded-2xl border border-line bg-surface p-3 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div
                  role="group"
                  aria-label="Screen mockup preview overlay"
                  className="inline-flex flex-wrap items-center gap-1.5"
                >
                  {PREVIEW_FRAMES.map(({ id, label, Icon }) => {
                    const active = previewFrame === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPreviewFrame(id)}
                        aria-pressed={active}
                        className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors ${
                          active
                            ? "bg-brand text-white"
                            : "bg-soft text-muted hover:text-ink"
                        }`}
                      >
                        {Icon && (
                          <Icon className="size-3.5" aria-hidden="true" />
                        )}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setShowOriginal((prev) => !prev)}
                  aria-pressed={showOriginal}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                    showOriginal
                      ? "border-brand bg-brand-soft text-brand-ink"
                      : "border-line bg-surface text-muted hover:bg-soft hover:text-ink"
                  }`}
                >
                  <LuEye className="size-3.5" aria-hidden="true" />
                  <span>{showOriginal ? "Showing Original" : "Compare"}</span>
                </button>
              </div>
              <div className="flex min-h-72 items-center justify-center rounded-xl bg-soft/60 p-2 sm:p-4">
                <div
                  className="relative w-full overflow-hidden rounded-xl bg-soft shadow-sm"
                  style={{
                    aspectRatio: String(previewAspectRatio),
                    maxHeight: "68dvh",
                    maxWidth: `min(100%, calc(68dvh * ${previewAspectRatio}))`,
                  }}
                >
                  <SkeletonLoading isLoading={!isLoaded && !hasImageError} />
                  {hasImageError ? (
                    <div className="flex h-full w-full flex-col items-center gap-2 p-6 text-center text-sm text-muted">
                      <LuImageOff className="size-8" aria-hidden="true" />
                      <span>
                        Unable to load wallpaper preview from Unsplash.
                      </span>
                    </div>
                  ) : (
                    <img
                      src={photo.urls.regular}
                      alt={photo.alt_description || "Selected wallpaper"}
                      className={`h-full w-full ${
                        selectedCrop.ratio && !showOriginal
                          ? "object-cover"
                          : "object-contain"
                      } transition-opacity duration-300 ${
                        isLoaded ? "opacity-100" : "opacity-0"
                      }`}
                      style={{ filter: showOriginal ? "none" : cssFilter }}
                      onLoad={() => setIsLoaded(true)}
                      onError={() => {
                        setIsLoaded(false);
                        setHasImageError(true);
                        setError("Failed to load preview image from Unsplash.");
                      }}
                      crossOrigin="anonymous"
                    />
                  )}
                  {showOriginal && isLoaded && (
                    <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                      Original
                    </span>
                  )}
                  {previewFrame === "phone" && isLoaded && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between p-5 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] select-none"
                    >
                      <div className="pt-2 text-center">
                        <p className="text-xs font-medium tracking-wide opacity-90">
                          Thu, Dec 3
                        </p>
                        <p className="font-heading text-5xl font-bold tracking-tight tabular-nums sm:text-6xl">
                          9:41
                        </p>
                      </div>
                      <div className="h-1 w-24 rounded-full bg-white/80" />
                    </div>
                  )}
                  {previewFrame === "desktop" && isLoaded && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4 select-none"
                    >
                      <div className="flex items-center gap-2 rounded-2xl bg-black/45 px-3.5 py-2 backdrop-blur-md ring-1 ring-white/20">
                        <span className="size-5 rounded-md bg-white/85" />
                        <span className="size-5 rounded-md bg-brand/90" />
                        <span className="size-5 rounded-md bg-white/75" />
                        <span className="size-5 rounded-md bg-white/60" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <p className="pt-4 text-center text-sm text-muted">
                Photo by{" "}
                <a
                  href={`${photo.user.links.html}?utm_source=Wallory&utm_medium=referral`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline decoration-line transition-colors hover:text-accent-ink"
                >
                  {photo.user.name}
                </a>{" "}
                on{" "}
                <a
                  href="https://unsplash.com?utm_source=Wallory&utm_medium=referral"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline decoration-line transition-colors hover:text-accent-ink"
                >
                  Unsplash
                </a>
              </p>
            </section>
            <aside
              aria-label="Crop, filter, and export controls"
              className="customize-panel rounded-2xl border border-line bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2 pb-4">
                <h2 className="font-heading text-lg font-semibold text-ink">
                  Customize Wallpaper
                </h2>
                <button
                  type="button"
                  onClick={handleResetAll}
                  disabled={!isModified && !showOriginal}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-muted transition-colors hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <LuRotateCcw className="size-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
              <div className="space-y-5">
                <div>
                  <p className="mb-2.5 text-xs font-medium tracking-wide text-muted uppercase">
                    Screen Fit &amp; Crop
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {CROP_PRESETS.map((crop) => {
                      const active = selectedCropId === crop.id;
                      return (
                        <button
                          key={crop.id}
                          type="button"
                          onClick={() => setSelectedCropId(crop.id)}
                          aria-pressed={active}
                          className={`min-h-10 cursor-pointer rounded-full px-3.5 text-xs font-medium transition-colors ${
                            active
                              ? "bg-brand text-white"
                              : "bg-soft text-ink hover:bg-line/70"
                          }`}
                        >
                          {crop.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="border-t border-line pt-4">
                  <p className="mb-2.5 text-xs font-medium tracking-wide text-muted uppercase">
                    Presets
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {FILTER_PRESETS.map((preset) => {
                      const isActive = activePreset === preset.name;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          aria-pressed={isActive}
                          className={`min-h-10 cursor-pointer rounded-full px-3.5 text-xs font-medium transition-colors ${
                            isActive
                              ? "bg-brand text-white"
                              : "bg-soft text-ink hover:bg-line/70"
                          }`}
                        >
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-3.5 border-t border-line pt-4">
                  <p className="text-xs font-medium tracking-wide text-muted uppercase">
                    Adjustments
                  </p>
                  {SLIDER_CONTROLS.map(({ key, label, min, max, unit }) => (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <label
                          htmlFor={`slider-${key}`}
                          className="font-medium text-ink"
                        >
                          {label}
                        </label>
                        <span className="tabular-nums text-muted">
                          {adjustments[key]}
                          {unit}
                        </span>
                      </div>
                      <input
                        id={`slider-${key}`}
                        type="range"
                        min={min}
                        max={max}
                        value={adjustments[key]}
                        onChange={(e) =>
                          handleSliderChange(key, e.target.value)
                        }
                        className="brand-range h-2 w-full cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2.5 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={handleDownloadCustomized}
                    disabled={!isLoaded || isRendering}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LuDownload className="size-4" aria-hidden="true" />
                    <span>
                      {isRendering
                        ? "Rendering..."
                        : `Download ${
                            selectedCrop.id === "original"
                              ? "Customized"
                              : selectedCrop.label
                          }`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOriginalDownload}
                    disabled={!isLoaded || isDownloadingOriginal}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-soft px-4 text-sm font-semibold text-ink transition-colors hover:bg-line/70 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LuExternalLink className="size-4" aria-hidden="true" />
                    <span>
                      {isDownloadingOriginal
                        ? "Downloading..."
                        : "Download Original"}
                    </span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}