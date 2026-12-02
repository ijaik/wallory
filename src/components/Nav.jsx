import { memo } from "react";
import { Link, NavLink } from "react-router";
export default memo(function Nav() {
  return (
    <header className="border-b border-line bg-canvas">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center rounded-lg px-1 font-brand text-2xl tracking-tight text-accent-ink transition-opacity hover:opacity-85 sm:text-3xl"
          aria-label="Wallory homepage"
        >
          Wallory
        </Link>
        <nav aria-label="Primary">
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "bg-brand-soft font-semibold text-brand-ink"
                  : "text-muted hover:bg-soft hover:text-ink"
              }`
            }
          >
            About
          </NavLink>
        </nav>
      </div>
    </header>
  );
});