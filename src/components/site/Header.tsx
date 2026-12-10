import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang, type Lang } from "@/lib/i18n/context";
import { formatLongDay } from "@/lib/i18n/format";
import { CATEGORIES } from "@/lib/news/sources";
import { useNow } from "@/lib/news/time";
import { Wordmark } from "./Wordmark";
import { ReaderEntry } from "./ReaderEntry";

const navCls =
  "relative shrink-0 whitespace-nowrap py-3 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-slate transition-colors hover:text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:origin-left after:scale-x-0 after:bg-cobalt after:transition-transform after:duration-300 hover:after:scale-x-100 lg:py-3.5 lg:text-[0.78rem] lg:tracking-[0.11em]";
const activeCls = { className: "text-ink after:scale-x-100" };

function LangSwitch({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLang();
  const btn = (code: Lang, label: string) => {
    const active = lang === code;
    return (
      <button
        type="button"
        onClick={() => setLang(code)}
        aria-pressed={active}
        className={`font-sans text-[0.7rem] font-bold uppercase tracking-[0.12em] transition-colors ${
          compact ? "px-1.5 py-1" : "px-2 py-0.5"
        } ${active ? "bg-navy text-primary-foreground" : "text-slate hover:text-ink"}`}
      >
        {label}
      </button>
    );
  };
  return (
    <div
      role="group"
      aria-label={t.nav.languageAria}
      className="inline-flex shrink-0 items-center border border-border bg-card"
    >
      {btn("vi", "VI")}
      {btn("en", "EN")}
    </div>
  );
}

export function Header() {
  const now = useNow();
  const { lang, t, catLabel } = useLang();
  const [menuOpen, setMenuOpen] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const controls = menuRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    const active = stripRef.current?.querySelector<HTMLElement>("[aria-current='page']");
    active?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [pathname]);

  return (
    <>
      {/* Compact sticky mobile bar (< md) */}
      <div className="sticky top-0 z-30 border-b border-ink/20 bg-background/95 backdrop-blur-sm md:hidden">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5">
          <Link to="/" aria-label={t.nav.homeAria} className="min-w-0">
            <Wordmark size="sm" />
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <LangSwitch compact />
            <ReaderEntry compact />
            <Link
              to="/search"
              search={{ q: "" }}
              aria-label={t.nav.searchAria}
              className="rounded-full p-2 text-ink transition-colors hover:bg-ice hover:text-cobalt"
            >
              <Search className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.nav.menuOpen}
              aria-expanded={menuOpen}
              className="rounded-full p-2 text-ink transition-colors hover:bg-ice hover:text-cobalt"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <nav aria-label={t.nav.sectionsAria} className="border-t border-border">
          <div
            ref={stripRef}
            className="nav-fade flex gap-5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <Link to="/" activeOptions={{ exact: true }} className={navCls} activeProps={activeCls}>
              {t.nav.latest}
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to="/section/$category"
                params={{ category: c.id }}
                className={navCls}
                activeProps={activeCls}
              >
                {catLabel(c.id)}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      {/* Full editorial masthead (md+) */}
      <header className="mx-auto hidden max-w-[1240px] px-5 sm:px-8 md:block">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 border-b border-border py-2.5 font-sans text-[0.7rem] uppercase tracking-[0.14em] text-slate">
          <span className="truncate">
            {now ? formatLongDay(new Date(now).toISOString(), lang) : t.mastheadFallbackDate}
          </span>
          <span className="text-center">{t.fromFeeds}</span>
          <div className="flex items-center justify-end gap-4">
            <ReaderEntry />
            <Link to="/sources" className="transition-colors hover:text-cobalt">
              {t.nav.sources}
            </Link>
            <LangSwitch />
          </div>
        </div>
        <div className="relative pb-7 pt-10 text-center lg:pb-8 lg:pt-11">
          <Link to="/" aria-label={t.nav.homeAria} className="inline-block">
            <Wordmark size="lg" />
          </Link>
          <p className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-3 font-serif text-[0.95rem] italic text-slate">
            <span aria-hidden className="h-px w-8 bg-cobalt" />
            {t.tagline}
            <span aria-hidden className="h-px w-8 bg-cobalt" />
          </p>
        </div>
        <nav
          aria-label={t.nav.sectionsAria}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-y-2 border-double border-ink"
          style={{ borderTopWidth: 3 }}
        >
          <div className="-mb-px flex min-w-0 items-center justify-between gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:justify-center lg:gap-9">
            <Link to="/" activeOptions={{ exact: true }} className={navCls} activeProps={activeCls}>
              {t.nav.latest}
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to="/section/$category"
                params={{ category: c.id }}
                className={navCls}
                activeProps={activeCls}
              >
                {catLabel(c.id)}
              </Link>
            ))}
          </div>
          <Link
            to="/search"
            search={{ q: "" }}
            aria-label={t.nav.searchAria}
            className="shrink-0 rounded-full p-2 text-slate transition-colors hover:bg-ice hover:text-cobalt"
          >
            <Search className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      {/* Full-height mobile menu sheet */}
      {menuOpen && (
        <div
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.sectionsAria}
          className="fixed inset-0 z-50 flex md:hidden"
        >
          <button
            type="button"
            aria-label={t.nav.menuClose}
            onClick={() => setMenuOpen(false)}
            className="flex-1 bg-ink/40 backdrop-blur-[1px]"
          />
          <div className="flex h-full w-[min(85vw,320px)] flex-col bg-background px-6 py-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-ink pb-4">
              <Wordmark size="sm" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t.nav.menuClose}
                className="rounded-full p-2 text-ink hover:bg-ice"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
              <Link
                to="/"
                activeOptions={{ exact: true }}
                className="block border-b border-border py-3 font-display text-xl font-semibold text-ink"
                activeProps={{ className: "italic text-cobalt" }}
              >
                {t.nav.latest}
              </Link>
              {CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  to="/section/$category"
                  params={{ category: c.id }}
                  className="block border-b border-border py-3 font-display text-xl font-semibold text-ink"
                  activeProps={{ className: "italic text-cobalt" }}
                >
                  {catLabel(c.id)}
                </Link>
              ))}
              <div className="pt-5 space-y-3">
                <Link
                  to="/search"
                  search={{ q: "" }}
                  className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-slate hover:text-cobalt"
                >
                  {t.nav.search}
                </Link>
                <Link
                  to="/sources"
                  className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-slate hover:text-cobalt"
                >
                  {t.nav.sourcesMethod}
                </Link>
              </div>
            </nav>
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
              <span className="meta">{t.nav.languageAria}</span>
              <LangSwitch />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function Footer() {
  const { t } = useLang();
  return (
    <footer className="mt-20 bg-ice/70 sm:mt-24">
      <div className="mx-auto max-w-[1240px] px-4 pb-12 pt-10 sm:px-8">
        <div className="grid gap-8 border-t-2 border-ink pt-8 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-end">
          <Link to="/" aria-label={t.nav.homeAria}>
            <Wordmark size="md" />
          </Link>
          <p className="max-w-xl font-serif text-[0.95rem] leading-relaxed text-slate">
            {t.footer.note}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <nav
              aria-label={t.nav.footerAria}
              className="flex gap-5 font-sans text-[0.75rem] font-semibold uppercase tracking-[0.14em]"
            >
              <Link to="/search" search={{ q: "" }} className="text-ink hover:text-cobalt">
                {t.nav.search}
              </Link>
              <Link to="/sources" className="text-ink hover:text-cobalt">
                {t.nav.sourcesMethod}
              </Link>
            </nav>
            <LangSwitch />
          </div>
        </div>
      </div>
    </footer>
  );
}