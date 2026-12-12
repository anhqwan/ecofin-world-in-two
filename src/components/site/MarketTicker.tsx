import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { getMarketQuotes, type MarketQuote } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

function formatPrice(quote: MarketQuote) {
  if (quote.price === null) return "—";
  if (quote.id === "vnindex" || quote.id === "sp500" || quote.id === "gold") return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(quote.price);
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(quote.price);
}
function Change({ value }: { value: number | null }) {
  if (value === null) return <span className="market-change market-change--muted">—</span>;
  const positive = value > 0, negative = value < 0;
  const Icon = positive ? ArrowUpRight : negative ? ArrowDownRight : Minus;
  return <span className={"market-change " + (positive ? "market-change--up" : negative ? "market-change--down" : "market-change--muted")}><Icon aria-hidden className="h-3 w-3" />{value > 0 ? "+" : ""}{value.toFixed(2)}%</span>;
}
export function MarketTicker() {
  const { lang } = useLang();
  const { data, isLoading, isError } = useQuery({ queryKey: ["market-quotes"], queryFn: () => getMarketQuotes(), staleTime: 60000, refetchInterval: 60000, retry: 1 });
  const fallback: MarketQuote[] = [
    { id: "vnindex", label: "VN-INDEX", symbol: "^VNINDEX.VN", price: null, changePct: null, currency: "VND", asOf: null },
    { id: "sp500", label: "S&P 500", symbol: "^GSPC", price: null, changePct: null, currency: "USD", asOf: null },
    { id: "gold", label: lang === "en" ? "GOLD" : "VÀNG", symbol: "GC=F", price: null, changePct: null, currency: "USD/oz", asOf: null },
    { id: "usdvnd", label: "USD/VND", symbol: "USDVND=X", price: null, changePct: null, currency: "VND", asOf: null },
  ];
  return <div className="market-ticker-wrap"><div className="market-ticker" aria-label={lang === "en" ? "Market snapshot" : "Tóm tắt thị trường"}>
    {(data ?? fallback).map((quote) => <Link key={quote.id} to="/markets" className="market-ticker-item" title={quote.label + " · " + quote.symbol}>
      <span className="market-ticker-label">{quote.label}</span><strong className="market-ticker-price">{isLoading ? "…" : formatPrice(quote)}</strong>
      <Change value={isLoading || isError ? null : quote.changePct} />{quote.id === "gold" && <span className="market-unit">USD/oz</span>}
    </Link>)}
  </div><span className="market-ticker-source">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm thời gián đoạn") : "Market data · Yahoo Finance · có thể trễ"}</span></div>;
}