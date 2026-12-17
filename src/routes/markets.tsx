import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowLeft, ArrowUpRight, RefreshCw, Search, X } from "lucide-react";
import { getMarketQuotes, searchMarketAssets } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

export const Route = createFileRoute("/markets")({ component: MarketsPage });

const categories = ["All", "Vietnam", "Stocks", "Indices", "Commodities", "FX", "Crypto", "Bonds"] as const;

function MarketsPage() {
  const { lang } = useLang();
  const [search, setSearch] = useState("");
  const [lookupTerm, setLookupTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<(typeof categories)[number]>("All");
  const query = useQuery({ queryKey: ["market-quotes"], queryFn: () => getMarketQuotes(), staleTime: 60000, refetchInterval: 60000 });
  const lookup = useQuery({
    queryKey: ["market-lookup", lookupTerm],
    queryFn: () => searchMarketAssets({ data: { query: lookupTerm } }),
    enabled: lookupTerm.trim().length > 0,
    staleTime: 60000,
  });
  const quotes = useMemo(() => query.data ?? [], [query.data]);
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
    return ({ All: "Tất cả", Vietnam: "Việt Nam", Stocks: "Cổ phiếu", Indices: "Chỉ số", Commodities: "Hàng hóa", FX: "Ngoại hối", Crypto: "Tiền mã hóa", Bonds: "Trái phiếu" } as Record<string, string>)[category] ?? category;
  };
  const assetCategory = (category: string) => lang === "vi"
    ? ({ Vietnam: "Việt Nam", Stocks: "Cổ phiếu", Indices: "Chỉ số", Commodities: "Hàng hóa", FX: "Ngoại hối", Crypto: "Tiền mã hóa", Bonds: "Trái phiếu" } as Record<string, string>)[category] ?? category
    : category;
  const renderQuote = (quote: (typeof quotes)[number], compact = false) => {
    const up = (quote.changePct ?? 0) > 0, down = (quote.changePct ?? 0) < 0;
    return <article key={quote.id} className={"rounded-lg border border-sky/25 bg-[rgba(255,253,249,.82)] p-4 shadow-[0_5px_18px_rgba(54,75,91,.045)] backdrop-blur-xl " + (compact ? "min-w-0" : "")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="font-sans text-[0.62rem] font-medium uppercase tracking-[0.11em] text-slate">{assetCategory(quote.category)}</p><h2 className="mt-1 truncate font-sans text-[0.88rem] font-semibold leading-snug text-[#24364d]">{quote.label}</h2></div>
        <span className="shrink-0 rounded bg-sky/10 px-2 py-1 font-sans text-[0.62rem] font-medium text-cobalt">{quote.symbol}</span>
      </div>
      <p className="mt-3 break-words font-sans text-[1.55rem] font-semibold leading-tight tracking-tight tabular-nums text-[#172a45] sm:text-[1.75rem]">{money(quote.price, quote.unit)}</p>
      <p className={"mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 font-sans text-[0.68rem] font-medium " + (up ? "bg-emerald-500/10 text-emerald-700" : down ? "bg-rose-500/10 text-rose-700" : "bg-slate-500/10 text-slate-600")}>
        {up ? <ArrowUpRight className="h-3 w-3" /> : down ? <ArrowDownRight className="h-3 w-3" /> : null}{quote.changePct === null ? "—" : (quote.changePct > 0 ? "+" : "") + quote.changePct.toFixed(2) + "%"}
      </p>
      <p className="mt-3 font-sans text-[0.65rem] font-normal text-slate">{quote.asOf ? new Date(quote.asOf).toLocaleString(lang === "vi" ? "vi-VN" : "en-US") : (lang === "vi" ? "Chưa có thời điểm cập nhật" : "Update time unavailable")}</p>
    </article>;
  };
  return <div className="mx-auto max-w-[1120px] px-4 py-7 sm:px-8 sm:py-10">
    <Link to="/" className="inline-flex items-center gap-2 font-sans text-[0.7rem] font-medium uppercase tracking-wider text-slate hover:text-cobalt"><ArrowLeft className="h-3.5 w-3.5" /> EcoFin</Link>
    <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.14em] text-slate">ECOFIN / MARKET DESK</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{lang === "en" ? "Markets" : "Thị trường"}</h1>
      <p className="mt-3 max-w-2xl font-sans text-[0.78rem] font-normal leading-relaxed text-slate">{lang === "en" ? "Explore financial markets, energy, commodities and global assets. Search by name or ticker." : "Tra cứu thị trường tài chính, năng lượng, hàng hóa và tài sản toàn cầu theo tên hoặc mã giao dịch."}</p></div>
      <button type="button" onClick={() => { void query.refetch(); if (lookupTerm) void lookup.refetch(); }} disabled={query.isFetching || lookup.isFetching} className="inline-flex items-center gap-2 rounded-full border border-sky/40 bg-white/60 px-4 py-2 font-sans text-[0.7rem] font-medium text-cobalt shadow-sm backdrop-blur hover:bg-white/85 disabled:opacity-60">
        <RefreshCw className={"h-3.5 w-3.5 " + (query.isFetching || lookup.isFetching ? "animate-spin" : "")} />{lang === "en" ? "Refresh data" : "Cập nhật dữ liệu"}</button></div>

    <section className="mt-7 rounded-xl border border-sky/25 bg-white/65 p-4 sm:p-5">
      <div className="flex items-center gap-2"><Search className="h-4 w-4 text-cobalt" /><h2 className="font-sans text-sm font-semibold text-[#24364d]">{lang === "vi" ? "Tra cứu dữ liệu thị trường" : "Search market data"}</h2></div>
      <p className="mt-1 font-sans text-[0.72rem] font-normal leading-relaxed text-slate">{lang === "vi" ? "Nhập tên công ty, chỉ số, hàng hóa, tiền tệ hoặc mã giao dịch (ví dụ: Apple, AAPL, USDJPY=X, coffee futures)." : "Enter a company, index, commodity, currency or ticker (e.g. Apple, AAPL, USDJPY=X, coffee futures)."}</p>
      <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); setLookupTerm(search.trim()); }}>
        <div className="relative min-w-0 flex-1"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={lang === "vi" ? "Tìm trong danh sách hoặc nhập mã/tên bất kỳ..." : "Search listed assets or enter any name/ticker..."} className="w-full rounded-lg border border-sky/35 bg-white/90 py-2.5 pl-3.5 pr-9 font-sans text-[0.78rem] font-normal text-ink outline-none transition placeholder:text-slate/70 focus:border-cobalt focus:ring-2 focus:ring-cobalt/10" />
          {search && <button type="button" onClick={() => { setSearch(""); setLookupTerm(""); }} aria-label={lang === "vi" ? "Xóa tìm kiếm" : "Clear search"} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate hover:bg-sky/10"><X className="h-3.5 w-3.5" /></button>}</div>
        <button type="submit" disabled={!search.trim() || lookup.isFetching} className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2.5 font-sans text-[0.72rem] font-medium text-white transition hover:bg-cobalt disabled:opacity-50"><Search className="h-3.5 w-3.5" />{lang === "vi" ? "Tra cứu" : "Look up"}</button>
      </form>
      {lookupTerm && <div className="mt-4 border-t border-sky/20 pt-4">
        <div className="mb-3 flex items-center justify-between gap-2"><p className="font-sans text-[0.7rem] font-medium text-[#24364d]">{lang === "vi" ? "Kết quả tra cứu" : "Search results"} · {lookup.data?.length ?? 0}</p><p className="font-sans text-[0.64rem] font-normal text-slate">{lookup.isFetching ? (lang === "vi" ? "Đang tìm..." : "Searching...") : ""}</p></div>
        {lookup.isError && <p className="font-sans text-[0.72rem] text-rose-700">{lang === "vi" ? "Không thể tra cứu lúc này. Thử lại sau." : "Search is temporarily unavailable. Try again later."}</p>}
        {!lookup.isFetching && !lookup.isError && (lookup.data?.length ?? 0) === 0 && <p className="font-sans text-[0.72rem] font-normal text-slate">{lang === "vi" ? "Không tìm thấy mã có dữ liệu từ nhà cung cấp. Thử mã giao dịch cụ thể." : "No matching ticker was found. Try an exact symbol."}</p>}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{(lookup.data ?? []).map((quote) => renderQuote(quote, true))}</div>
      </div>}
    </section>

    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-sky/30 pb-3">
      <p className="font-sans text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-slate">{lang === "vi" ? "DỮ LIỆU THEO DÕI" : "MARKET WATCHLIST"} · {filtered.length}</p>
      <p className="font-sans text-[0.65rem] font-normal text-slate">{lang === "vi" ? "Tự động làm mới mỗi phút" : "Auto-refresh every minute"}</p>
    </div>
    <div className="mt-3 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={lang === "vi" ? "Lọc theo nhóm tài sản" : "Filter by asset class"}>
      {categories.map((category) => <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className={"shrink-0 rounded-full border px-3.5 py-1.5 font-sans text-[0.68rem] font-medium transition " + (activeCategory === category ? "border-navy bg-navy text-white" : "border-sky/35 bg-white/70 text-slate hover:border-cobalt hover:text-cobalt")}>{categoryLabel(category)}</button>)}
    </div>
    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((quote) => renderQuote(quote))}</div>
    {!query.isLoading && filtered.length === 0 && <div className="mt-6 rounded-xl border border-dashed border-sky/40 bg-white/50 px-5 py-10 text-center"><p className="font-sans text-base font-medium text-ink">{lang === "vi" ? "Không tìm thấy dữ liệu phù hợp" : "No matching market data"}</p><p className="mt-2 font-sans text-[0.72rem] font-normal text-slate">{lang === "vi" ? "Thử từ khóa khác hoặc chọn nhóm Tất cả." : "Try another search or choose All."}</p></div>}
    {query.isError && <p className="mt-6 font-sans text-[0.72rem] text-slate">{lang === "vi" ? "Không lấy được dữ liệu lúc này. Thử cập nhật lại sau." : "Market data is temporarily unavailable. Please try again."}</p>}
    <p className="mt-7 max-w-3xl font-sans text-[0.66rem] font-normal leading-relaxed text-slate">{lang === "vi" ? "Dữ liệu tham khảo lấy từ Yahoo Finance, có thể bị trễ hoặc không có ở một số mã; đây không phải báo giá giao dịch thời gian thực. Công cụ tìm kiếm phụ thuộc vào danh mục và độ phủ dữ liệu của nhà cung cấp. Xăng RBOB là hợp đồng tương lai xăng tại Mỹ, không phải giá bán lẻ xăng trong nước. Dầu WTI/Brent là giá dầu thô quốc tế; vàng là hợp đồng tương lai COMEX, không phải giá vàng miếng SJC." : "Indicative data from Yahoo Finance may be delayed or unavailable for some symbols and is not an executable real-time quote. Search coverage depends on the provider. RBOB gasoline is a US gasoline futures benchmark, not Vietnamese pump prices. WTI/Brent are global crude oil benchmarks; gold is COMEX futures, not Vietnam SJC bullion."}</p>
  </div>;
}
