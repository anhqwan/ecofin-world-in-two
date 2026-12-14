import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowLeft, ArrowUpRight, RefreshCw } from "lucide-react";
import { getMarketQuotes } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

export const Route = createFileRoute("/markets")({ component: MarketsPage });

function MarketsPage() {
  const { lang } = useLang();
  const query = useQuery({ queryKey: ["market-quotes"], queryFn: () => getMarketQuotes(), staleTime: 60000, refetchInterval: 60000 });
  const quotes = query.data ?? [];
  const money = (value: number | null, currency: string) => {
    if (value === null) return lang === "vi" ? "Chưa có dữ liệu" : "No data";
    const digits = currency === "VND" ? 0 : 2;
    const amount = new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: digits }).format(value);
    return amount + (currency === "USD/oz" ? " USD/oz" : currency === "USD" ? " USD" : " VND");
  };
  return <div className="mx-auto max-w-[1120px] px-4 py-7 sm:px-8 sm:py-10">
    <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate hover:text-cobalt"><ArrowLeft className="h-3.5 w-3.5" /> EcoFin</Link>
    <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="kicker">ECOFIN / MARKET DESK</p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">{lang === "en" ? "Markets" : "Thị trường"}</h1>
      <p className="meta mt-3">{lang === "en" ? "A compact view of key market benchmarks." : "Theo dõi nhanh các chỉ số kinh tế – tài chính quan trọng."}</p></div>
      <button type="button" onClick={() => void query.refetch()} disabled={query.isFetching} className="inline-flex items-center gap-2 rounded-full border border-sky/40 bg-white/60 px-4 py-2 text-xs font-semibold text-cobalt shadow-sm backdrop-blur hover:bg-white/85 disabled:opacity-60">
        <RefreshCw className={"h-3.5 w-3.5 " + (query.isFetching ? "animate-spin" : "")} />{lang === "en" ? "Refresh" : "Cập nhật"}</button></div>
    <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{quotes.map((quote) => {
      const up = (quote.changePct ?? 0) > 0, down = (quote.changePct ?? 0) < 0;
      return <article key={quote.id} className="rounded-xl border border-white/75 bg-[rgba(255,253,249,.72)] p-5 shadow-[0_8px_26px_rgba(54,75,91,.06)] backdrop-blur-xl">
        <p className="kicker">{quote.label}</p><p className="mt-4 font-display text-3xl font-semibold tabular-nums text-ink">{money(quote.price, quote.currency)}</p>
        <p className={"mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold " + (up ? "bg-emerald-500/10 text-emerald-700" : down ? "bg-rose-500/10 text-rose-700" : "bg-slate-500/10 text-slate-600")}>
          {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : down ? <ArrowDownRight className="h-3.5 w-3.5" /> : null}{quote.changePct === null ? "—" : (quote.changePct > 0 ? "+" : "") + quote.changePct.toFixed(2) + "%"}</p>
        <p className="meta mt-4">{quote.symbol} · {quote.asOf ? new Date(quote.asOf).toLocaleString(lang === "vi" ? "vi-VN" : "en-US") : (lang === "vi" ? "Chưa có thời điểm cập nhật" : "Update time unavailable")}</p>
      </article>;
    })}</div>
    {query.isError && <p className="meta mt-6">{lang === "vi" ? "Không lấy được dữ liệu lúc này. Thử cập nhật lại sau." : "Market data is temporarily unavailable. Please try again."}</p>}
    <p className="meta mt-7 max-w-3xl leading-relaxed">{lang === "vi" ? "Dữ liệu tham khảo từ Yahoo Finance, có thể bị trễ và không phải báo giá giao dịch thời gian thực. Vàng hiển thị là hợp đồng tương lai vàng COMEX (GC), không phải giá vàng miếng SJC." : "Indicative data from Yahoo Finance may be delayed and is not an executable real-time quote. Gold refers to COMEX gold futures (GC), not Vietnam SJC bullion."}</p>
  </div>;
}