import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowLeft, ArrowUpRight, RefreshCw, Search, X } from "lucide-react";
import { getMarketQuotes } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

export const Route = createFileRoute("/markets")({ component: MarketsPage });

const categories = ["All", "Vietnam", "Indices", "Commodities", "FX", "Crypto", "Bonds"] as const;

function MarketsPage() {
  const { lang } = useLang();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("All");
  const query = useQuery({ queryKey: ["market-quotes"], queryFn: () => getMarketQuotes(), staleTime: 60000, refetchInterval: 60000 });
  const quotes = query.data ?? [];
  const filtered = useMemo(() => quotes.filter((quote) => {
    const matchesCategory = activeCategory === "All" || quote.category === activeCategory;
    const term = search.trim().toLocaleLowerCase();
    const matchesSearch = !term || quote.label.toLocaleLowerCase().includes(term) || quote.symbol.toLocaleLowerCase().includes(term) || quote.category.toLocaleLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  }), [quotes, activeCategory, search]);
  const money = (value: number | null, unit: string) => {
    if (value === null) return lang === "vi" ? "Chưa có dữ liệu" : "No data";
    const digits = unit === "VND" || unit === "điểm" ? 0 : unit === "%" ? 2 : 2;
    const amount = new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: digits }).format(value);
    return amount + " " + unit;
  };
  const categoryLabel = (category: string) => {
    if (lang !== "vi") return category;
    return ({ All: "Tất cả", Vietnam: "Việt Nam", Indices: "Chỉ số", Commodities: "Hàng hóa", FX: "Ngoại hối", Crypto: "Tiền mã hóa", Bonds: "Trái phiếu" } as Record<string, string>)[category] ?? category;
  };
  return <div className="mx-auto max-w-[1120px] px-4 py-7 sm:px-8 sm:py-10">
    <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate hover:text-cobalt"><ArrowLeft className="h-3.5 w-3.5" /> EcoFin</Link>
    <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="kicker">ECOFIN / MARKET DESK</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">{lang === "en" ? "Markets" : "Thị trường"}</h1>
      <p className="meta mt-3">{lang === "en" ? "Track key financial markets, energy and commodity prices in one place." : "Theo dõi các chỉ số tài chính, năng lượng và giá hàng hóa trên cùng một bảng dữ liệu."}</p></div>
      <button type="button" onClick={() => void query.refetch()} disabled={query.isFetching} className="inline-flex items-center gap-2 rounded-full border border-sky/40 bg-white/60 px-4 py-2 text-xs font-semibold text-cobalt shadow-sm backdrop-blur hover:bg-white/85 disabled:opacity-60">
        <RefreshCw className={"h-3.5 w-3.5 " + (query.isFetching ? "animate-spin" : "")} />{lang === "en" ? "Refresh data" : "Cập nhật dữ liệu"}</button></div>

    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={lang === "vi" ? "Tìm chỉ số, xăng, dầu, vàng, USD..." : "Search indices, gasoline, oil, gold, USD..."} className="w-full rounded-xl border border-sky/35 bg-white/80 py-3 pl-11 pr-10 text-sm text-ink outline-none transition focus:border-cobalt focus:ring-2 focus:ring-cobalt/10" />
        {search && <button type="button" onClick={() => setSearch("")} aria-label={lang === "vi" ? "Xóa tìm kiếm" : "Clear search"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate hover:bg-sky/10"><X className="h-4 w-4" /></button>}
      </div>
    </div>
    <div className="mt-3 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={lang === "vi" ? "Lọc theo nhóm tài sản" : "Filter by asset class"}>
      {categories.map((category) => <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className={"shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition " + (activeCategory === category ? "border-navy bg-navy text-white" : "border-sky/35 bg-white/70 text-slate hover:border-cobalt hover:text-cobalt")}>{categoryLabel(category)}</button>)}
    </div>

    <div className="mt-5 flex items-center justify-between border-b border-sky/30 pb-3">
      <p className="kicker">{lang === "vi" ? "DỮ LIỆU THỊ TRƯỜNG" : "MARKET SNAPSHOT"} · {filtered.length}</p>
      <p className="meta">{lang === "vi" ? "Tự động làm mới mỗi phút" : "Auto-refresh every minute"}</p>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((quote) => {
      const up = (quote.changePct ?? 0) > 0, down = (quote.changePct ?? 0) < 0;
      return <article key={quote.id} className="rounded-xl border border-white/75 bg-[rgba(255,253,249,.82)] p-5 shadow-[0_8px_26px_rgba(54,75,91,.06)] backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3"><div><p className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.13em] text-slate">{quote.category}</p><h2 className="mt-1 font-sans text-base font-bold leading-snug text-[#172a45]">{quote.label}</h2></div><span className="rounded bg-sky/10 px-2 py-1 text-[0.65rem] font-semibold text-cobalt">{quote.symbol}</span></div>
        <p className="mt-4 break-words font-sans text-[1.9rem] font-extrabold tracking-tight tabular-nums text-[#172a45] sm:text-[2.15rem]">{money(quote.price, quote.unit)}</p>
        <p className={"mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold " + (up ? "bg-emerald-500/10 text-emerald-700" : down ? "bg-rose-500/10 text-rose-700" : "bg-slate-500/10 text-slate-600")}>
          {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : down ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}{quote.changePct === null ? "—" : (quote.changePct > 0 ? "+" : "") + quote.changePct.toFixed(2) + "%"}</p>
        <p className="meta mt-4">{quote.asOf ? new Date(quote.asOf).toLocaleString(lang === "vi" ? "vi-VN" : "en-US") : (lang === "vi" ? "Chưa có thời điểm cập nhật" : "Update time unavailable")}</p>
      </article>;
    })}</div>
    {!query.isLoading && filtered.length === 0 && <div className="mt-6 rounded-xl border border-dashed border-sky/40 bg-white/50 px-5 py-10 text-center"><p className="font-display text-xl text-ink">{lang === "vi" ? "Không tìm thấy dữ liệu phù hợp" : "No matching market data"}</p><p className="meta mt-2">{lang === "vi" ? "Thử từ khóa khác hoặc chọn nhóm Tất cả." : "Try another search or choose All."}</p></div>}
    {query.isError && <p className="meta mt-6">{lang === "vi" ? "Không lấy được dữ liệu lúc này. Thử cập nhật lại sau." : "Market data is temporarily unavailable. Please try again."}</p>}
    <p className="meta mt-7 max-w-3xl leading-relaxed">{lang === "vi" ? "Dữ liệu tham khảo lấy từ Yahoo Finance, có thể bị trễ hoặc không có ở một số mã; đây không phải báo giá giao dịch thời gian thực. Xăng RBOB là hợp đồng tương lai xăng tại Mỹ, không phải giá bán lẻ xăng trong nước. Dầu WTI/Brent là giá dầu thô quốc tế; vàng là hợp đồng tương lai COMEX, không phải giá vàng miếng SJC." : "Indicative data from Yahoo Finance may be delayed or unavailable for some symbols and is not an executable real-time quote. RBOB gasoline is a US gasoline futures benchmark, not Vietnamese pump prices. WTI/Brent are global crude oil benchmarks; gold is COMEX futures, not Vietnam SJC bullion."}</p>
  </div>;
}
