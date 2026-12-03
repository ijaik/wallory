import { memo, useRef, useState } from "react";
import { LuX, LuSearch } from "react-icons/lu";
export default memo(function SearchForm({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) onSearch(trimmed);
    else inputRef.current?.focus();
  };
  return (
    <search>
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1.5 rounded-full bg-black/70 p-1.5 text-white shadow-lg ring-1 ring-white/25 backdrop-blur-md"
      >
        <label htmlFor="wallpaper-search" className="visually-hidden">
          Search wallpapers
        </label>
        <input
          ref={inputRef}
          id="wallpaper-search"
          type="search"
          name="q"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search wallpapers or themes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="min-h-11 w-full bg-transparent pl-4 text-sm text-white outline-none placeholder:text-white/80 sm:text-base"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <LuX className="size-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search wallpapers"
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-hover"
        >
          <LuSearch className="size-4" aria-hidden="true" />
        </button>
      </form>
    </search>
  );
});