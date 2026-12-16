import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Search, X, MessageSquare, House, Compass, ChartNoAxesColumnIncreasing, Bookmark } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n/context";
import { CATEGORIES } from "@/lib/news/sources";
import { Wordmark } from "./Wordmark";
import { ReaderEntry } from "./ReaderEntry";
import { MarketTicker } from "./MarketTicker";

const navCls =
  "relative shrink-0 whitespace-nowrap py-3 font-sans text-[0.88rem] font-medium uppercase tracking-[0.045em] text-ink transition-colors hover:text-ink eco-nav-link after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-center after:scale-x-0 after:rounded-full after:bg-ink after:transition-transform after:duration-300 hover:after:scale-x-100 lg:py-3.5 lg:text-[0.98rem] lg:tracking-[0.035em]";
const activeCls = { className: "text-ink after:scale-x-100" };


export function Header() {
  const { t, catLabel } = useLang();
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
      <div className="sticky top-0 z-30 border-b border-white/60 bg-[rgba(255,253,249,0.82)] shadow-[0_4px_18px_rgba(54,75,91,0.05)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5">
          <Link to="/" aria-label={t.nav.homeAria} className="min-w-0">
            <Wordmark size="sm" />
          </Link>
          <div className="flex shrink-0 items-center gap-2">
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
        <MarketTicker />
        <nav aria-label={t.nav.sectionsAria} className="eco-glass-nav border-t border-transparent">
          <div
            ref={stripRef}
            className="nav-fade flex gap-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <Link to="/" activeOptions={{ exact: true }} className={navCls} activeProps={activeCls}>
              {t.nav.latest}
            </Link>
            <span aria-hidden className="eco-nav-separator">•</span>
            <Link to="/for-you" className={navCls} activeProps={activeCls}>Dành cho bạn</Link>
            <Link to="/feedback" className={navCls} activeProps={activeCls}>Cộng đồng</Link>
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

      {/* Editorial bottom navigation for mobile */}
      <nav aria-label="Điều hướng chính trên điện thoại" className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d8d0c3] bg-[rgba(250,247,240,0.94)] pb-[env(safe-area-inset-bottom)] shadow-[0_-5px_22px_rgba(40,34,25,0.08)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid h-[62px] max-w-lg grid-cols-5 items-center px-2">
          <Link to="/" activeOptions={{ exact: true }} aria-label="Trang chủ" className="flex h-full flex-col items-center justify-center gap-1 text-[10px] text-[#716b61] transition-colors" activeProps={{ className: "text-[#8f2d2d] font-semibold" }}>
            <House className="h-[19px] w-[19px]" strokeWidth={1.8} /><span>Trang chủ</span>
          </Link>
          <Link to="/for-you" aria-label="Dành cho bạn" className="flex h-full flex-col items-center justify-center gap-1 text-[10px] text-[#716b61] transition-colors" activeProps={{ className: "text-[#8f2d2d] font-semibold" }}>
            <Compass className="h-[19px] w-[19px]" strokeWidth={1.8} /><span>Khám phá</span>
          </Link>
          <Link to="/markets" aria-label="Thị trường" className="flex h-full flex-col items-center justify-center gap-1 text-[10px] text-[#716b61] transition-colors" activeProps={{ className: "text-[#8f2d2d] font-semibold" }}>
            <ChartNoAxesColumnIncreasing className="h-[19px] w-[19px]" strokeWidth={1.8} /><span>Thị trường</span>
          </Link>
          <Link to="/saved" aria-label="Tin đã lưu" className="flex h-full flex-col items-center justify-center gap-1 text-[10px] text-[#716b61] transition-colors" activeProps={{ className: "text-[#8f2d2d] font-semibold" }}>
            <Bookmark className="h-[19px] w-[19px]" strokeWidth={1.8} /><span>Đã lưu</span>
          </Link>
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Mở thêm danh mục" aria-expanded={menuOpen} className="flex h-full flex-col items-center justify-center gap-1 text-[10px] text-[#716b61] transition-colors hover:text-[#8f2d2d]">
            <Menu className="h-[19px] w-[19px]" strokeWidth={1.8} /><span>Thêm</span>
          </button>
        </div>
      </nav>
      {/* Full editorial masthead (md+) */}
      <header className="mx-auto hidden w-full px-0 md:block">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 pb-4 pt-4 sm:px-8 lg:gap-5">
          <div className="masthead-market min-w-0">
            <MarketTicker />
          </div>
          <div className="flex min-w-0 flex-col items-end gap-0.5 text-right">
            <Link to="/" aria-label={t.nav.homeAria} className="inline-flex shrink-0 items-center">
              <Wordmark size="md" />
            </Link>
            <p className="max-w-[15rem] font-serif text-[0.68rem] italic leading-snug text-slate sm:text-[0.74rem]">
              {t.tagline}
            </p>
          </div>
        </div>
        <nav
          aria-label={t.nav.sectionsAria}
          className="eco-glass-nav mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-border/70 px-5 sm:px-8"
        >
          <div className="-mb-px flex min-w-0 items-center justify-start gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-5">
            <Link to="/" activeOptions={{ exact: true }} className={navCls} activeProps={activeCls}>
              {t.nav.latest}
            </Link>
            <span aria-hidden className="eco-nav-separator">•</span>
            <Link to="/for-you" className={navCls} activeProps={activeCls}>Dành cho bạn</Link>
            <Link to="/feedback" className={navCls} activeProps={activeCls}>Cộng đồng</Link>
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
          <div className="flex shrink-0 items-center gap-3">
            <span aria-hidden className="eco-nav-group-divider" />
            <Link to="/sources" className="whitespace-nowrap font-sans text-[0.62rem] font-semibold uppercase tracking-[0.06em] text-slate transition-colors hover:text-cobalt">
              {t.nav.sources}
            </Link>
            <div className="scale-[0.88] origin-right">
              <ReaderEntry compact />
            </div>
            <Link
              to="/search"
              search={{ q: "" }}
              aria-label={t.nav.searchAria}
              className="shrink-0 rounded-full p-2 text-slate transition-colors hover:bg-ice hover:text-cobalt"
            >
              <Search className="h-4 w-4" />
            </Link>
          </div>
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
              <Link to="/for-you" className={navCls} activeProps={activeCls}>Dành cho bạn</Link>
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
                <Link to="/feedback" className="block font-sans text-xs font-semibold uppercase tracking-[0.14em] text-slate hover:text-cobalt" activeProps={{ className: "text-ink underline decoration-2 underline-offset-4" }}>Cộng đồng & góp ý</Link>
              </div>
            </nav>
          </div>
        </div>
      )}
      <a href="/feedback" aria-label="Gửi góp ý cho EcoFin" className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 md:inline-flex border border-[#8C2638]/25 bg-[#FFF1E6]/95 px-4 py-3 text-[11px] font-bold uppercase tracking-[.14em] text-[#8C2638] shadow-[0_8px_28px_rgba(28,28,28,.14)] backdrop-blur transition hover:bg-[#8C2638] hover:text-white">
        <MessageSquare className="h-4 w-4" /> Feedback
      </a>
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
              <a href="/feedback" className="text-ink hover:text-cobalt">Cộng đồng</a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
