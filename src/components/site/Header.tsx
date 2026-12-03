import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { CATEGORIES } from "@/lib/news/sources";
import { longDay, useNow } from "@/lib/news/time";
import { Wordmark } from "./Wordmark";

const navCls =
  "relative whitespace-nowrap py-3.5 font-sans text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-slate transition-colors hover:text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:origin-left after:scale-x-0 after:bg-cobalt after:transition-transform after:duration-300 hover:after:scale-x-100";
const activeCls = { className: "text-ink after:scale-x-100" };

export function Header() {
  const now = useNow();
  return (
    <header className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border py-2.5 font-sans text-[0.7rem] uppercase tracking-[0.14em] text-slate sm:grid-cols-3">
        <span className="truncate">
          {now ? longDay(new Date(now).toISOString()) : "Economics · Finance · Markets"}
        </span>
        <span className="hidden text-center sm:block">From publishers' own feeds</span>
        <Link to="/sources" className="justify-self-end transition-colors hover:text-cobalt">
          Sources
        </Link>
      </div>
      <div className="relative pb-6 pt-8 text-center sm:pb-8 sm:pt-12">
        <Link to="/" aria-label="EcoFin home" className="inline-block">
          <Wordmark size="lg" />
        </Link>
        <p className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-3 font-serif text-[0.95rem] italic text-slate">
          <span aria-hidden className="h-px w-8 bg-cobalt" />
          Economics &amp; finance news from Vietnam and the world
          <span aria-hidden className="h-px w-8 bg-cobalt" />
        </p>
      </div>
      <nav
        aria-label="Sections"
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-y-2 border-double border-ink"
        style={{ borderTopWidth: 3 }}
      >
        <div className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] sm:justify-center sm:gap-9">
          <Link to="/" activeOptions={{ exact: true }} className={navCls} activeProps={activeCls}>
            Latest
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to="/section/$category"
              params={{ category: c.id }}
              className={navCls}
              activeProps={activeCls}
            >
              {c.label}
            </Link>
          ))}
        </div>
        <Link
          to="/search"
          search={{ q: "" }}
          aria-label="Search news"
          className="shrink-0 rounded-full p-2 text-slate transition-colors hover:bg-ice hover:text-cobalt"
        >
          <Search className="h-4 w-4" />
        </Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-ice/70">
      <div className="mx-auto max-w-[1240px] px-5 pb-12 pt-10 sm:px-8">
        <div className="grid gap-8 border-t-2 border-ink pt-8 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-end">
          <Link to="/" aria-label="EcoFin home">
            <Wordmark size="md" />
          </Link>
          <p className="max-w-xl font-serif text-[0.95rem] leading-relaxed text-slate">
            Headlines and excerpts come from each publisher's public RSS feed and link to the
            original reporting. All stories belong to their publishers.
          </p>
          <nav
            aria-label="Footer"
            className="flex gap-5 font-sans text-[0.75rem] font-semibold uppercase tracking-[0.14em]"
          >
            <Link to="/search" search={{ q: "" }} className="text-ink hover:text-cobalt">
              Search
            </Link>
            <Link to="/sources" className="text-ink hover:text-cobalt">
              Sources &amp; method
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
