import { memo, useId, useRef, useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";
export default memo(function SearchForm({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showEmptyHint, setShowEmptyHint] = useState(false);
  const inputRef = useRef(null);
  const hintId = useId();
  const inputId = useId();
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      setShowEmptyHint(false);
      onSearch(trimmed);
    } else {
      setShowEmptyHint(true);
      inputRef.current?.focus();
    }
  };
  return (
    <search>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full"
        aria-label="Search wallpapers"
      >
        <div
          className={`flex items-center gap-1.5 rounded-2xl border bg-surface p-1.5 text-ink transition-[border-color,box-shadow] focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25 ${
            showEmptyHint ? "border-danger" : "border-line"
          }`}
        >
          <label htmlFor={inputId} className="visually-hidden">
            Search wallpapers
          </label>
          <LuSearch
            className="ml-2.5 size-5 shrink-0 text-muted"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            name="q"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Search wallpapers..."
            aria-invalid={showEmptyHint || undefined}
            aria-describedby={showEmptyHint ? hintId : undefined}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (showEmptyHint) setShowEmptyHint(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.nativeEvent.isComposing)
                e.preventDefault();
            }}
            className="min-h-11 w-full bg-transparent px-1.5 text-base text-ink outline-none placeholder:text-muted"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setShowEmptyHint(false);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-soft hover:text-ink"
            >
              <LuX className="size-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover sm:px-5"
          >
            Search
          </button>
        </div>
        {showEmptyHint && (
          <p
            id={hintId}
            role="status"
            className="mt-2 px-1 text-xs font-medium text-danger"
          >
            Enter a wallpaper keyword (for example, minimal dark or mountains).
          </p>
        )}
      </form>
    </search>
  );
});