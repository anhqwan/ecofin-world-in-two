import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Droplet, Fuel, Minus } from "lucide-react";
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
type FuelPrice = { id: string; label: string; price: number; change: number; icon: typeof Fuel };
const fuelPrices: FuelPrice[] = [
  { id: "e5", label: "E5 RON92", price: 17920, change: 80, icon: Fuel },
  { id: "e10", label: "E10 RON95", price: 18730, change: 150, icon: Fuel },
  { id: "diesel", label: "DIESEL", price: 23800, change: -980, icon: Droplet },
];
function FuelChange({ value }: { value: number }) {
  const increased = value > 0;
  const Icon = increased ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  return <span className={"market-change " + (increased ? "market-change--down" : "market-change--up")}><Icon aria-hidden className="h-3 w-3" />{value > 0 ? "+" : ""}{new Intl.NumberFormat("vi-VN").format(value)}đ</span>;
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
    {fuelPrices.map((item) => { const Icon = item.icon; return <Link key={item.id} to="/markets" className="market-ticker-item" title={item.label + " · Giá bán lẻ Petrolimex vùng 1, áp dụng từ 10/12/2026"}>
      <Icon aria-hidden className="h-3.5 w-3.5 text-amber-700" /><span className="market-ticker-label">{item.label}</span>
      <strong className="market-ticker-price">{new Intl.NumberFormat("vi-VN").format(item.price)}</strong>
      <FuelChange value={item.change} /><span className="market-unit">đ/l</span>
    </Link>; })}
  </div><span className="market-ticker-source">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm thời gián đoạn") : "Market data · Yahoo Finance · có thể trễ"} · Giá xăng dầu Petrolimex vùng 1 · 10/12/2026</span></div>;
}