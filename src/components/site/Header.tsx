import { Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { CATEGORIES } from "@/lib/news/sources";

const navCls =
  "whitespace-nowrap py-3 text-[0.8rem] font-semibold tracking-wide text-muted-foreground transition-colors hover:text-foreground";
const activeCls = {
  className: "text-foreground underline decoration-highlight decoration-2 underline-offset-[14px]",
};

export function Header() {
  return (
    <header className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <div className="pt-8 pb-5 text-center sm:pt-10">
        <Link
          to="/"
          className="inline-block font-display text-[3.2rem] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[4.5rem]"
        >
          EcoFin
        </Link>
        <p className="mt-2 font-serif text-[0.95rem] italic text-muted-foreground">
          Economics &amp; finance news from Vietnam and the world
        </p>
      </div>
      <nav
        aria-label="Sections"
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-y border-ink"
      >
        <div className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none] sm:justify-center sm:gap-8">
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
          className="shrink-0 p-2 text-muted-foreground hover:text-foreground"
        >
          <Search className="h-4 w-4" />
        </Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto mt-20 max-w-[1200px] px-5 pb-12 sm:px-8">
      <div className="grid gap-6 border-t border-ink pt-6 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-baseline">
        <span className="font-display text-2xl font-semibold tracking-tight text-ink">EcoFin</span>
        <p className="meta max-w-xl">
          Headlines and excerpts come from each publisher's public RSS feed and link to the original
          reporting. All stories belong to their publishers.
        </p>
        <Link to="/sources" className="meta underline underline-offset-4 hover:text-foreground">
          Sources &amp; method
        </Link>
      </div>
    </footer>
  );
}
