import { memo } from "react";
export default memo(function SkeletonLoading({
  isLoading,
  children,
  className = "",
}) {
  return (
    <>
      {isLoading && (
        <div
          className={`absolute inset-0 bg-soft ${className}`}
          aria-hidden="true"
        >
          <div className="h-full w-full bg-linear-to-r from-soft via-line/70 to-soft animate-shimmer" />
        </div>
      )}
      {children}
    </>
  );
});