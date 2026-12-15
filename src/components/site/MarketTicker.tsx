import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, CircleDollarSign, Coins, Droplet, Fuel, Minus } from "lucide-react";
import { getMarketQuotes, type MarketQuote } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

function formatPrice(quote: MarketQuote) {
  if (quote.price === null) return "—";
  if (quote.id === "vnindex" || quote.id === "sp500" || quote.id === "gold") {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(quote.price);
  }
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(quote.price);
}

function Change({ value, unavailable = false }: { value: number | null; unavailable?: boolean }) {
  if (unavailable || value === null) return <span className="market-change market-change--muted">—</span>;
  const positive = value > 0;
  const negative = value < 0;
  const Icon = positive ? ArrowUpRight : negative ? ArrowDownRight : Minus;
  return (
    <span className={"market-change " + (positive ? "market-change--up" : negative ? "market-change--down" : "market-change--muted")}>
      <Icon aria-hidden className="h-3 w-3" />
      {value > 0 ? "+" : ""}{value.toFixed(2)}%
    </span>
  );
}

function QuoteIcon({ id }: { id: string }) {
  const normalized = id.toLowerCase();
  if (normalized.includes("gold")) return <Coins aria-hidden className="market-ticker-icon market-ticker-icon--gold" />;
  if (normalized.includes("oil") || normalized.includes("crude") || normalized.includes("brent") || normalized.includes("wti")) return <Droplet aria-hidden className="market-ticker-icon market-ticker-icon--oil" />;
  if (normalized.includes("usd") || normalized.includes("currency") || normalized.includes("fx")) return <CircleDollarSign aria-hidden className="market-ticker-icon market-ticker-icon--currency" />;
  return <ChartNoAxesCombined aria-hidden className="market-ticker-icon market-ticker-icon--index" />;
}

type FuelPrice = { id: string; label: string; price: number; change: number };
const fuelPrices: FuelPrice[] = [
  { id: "e5", label: "E5 RON92", price: 17920, change: 80 },
  { id: "e10", label: "E10 RON95", price: 18730, change: 150 },
  { id: "diesel", label: "DIESEL", price: 23800, change: -980 },
];

function FuelChange({ value }: { value: number }) {
  const increased = value > 0;
  const Icon = increased ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  return (
    <span className={"market-change " + (increased ? "market-change--down" : value < 0 ? "market-change--up" : "market-change--muted")}>
      <Icon aria-hidden className="h-3 w-3" />
      {value > 0 ? "+" : ""}{new Intl.NumberFormat("vi-VN").format(value)}đ
    </span>
  );
}

export function MarketTicker() {
  const { lang } = useLang();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["market-quotes"],
    queryFn: () => getMarketQuotes(),
    staleTime: 60000,
    refetchInterval: 60000,
    retry: 1,
  });

  const fallback: MarketQuote[] = [
    { id: "vnindex", label: "VN-INDEX", symbol: "^VNINDEX.VN", price: null, changePct: null, currency: "VND", asOf: null },
    { id: "sp500", label: "S&P 500", symbol: "^GSPC", price: null, changePct: null, currency: "USD", asOf: null },
    { id: "gold", label: lang === "en" ? "GOLD" : "VÀNG", symbol: "GC=F", price: null, changePct: null, currency: "USD/oz", asOf: null },
    { id: "usdvnd", label: "USD/VND", symbol: "USDVND=X", price: null, changePct: null, currency: "VND", asOf: null },
  ];

  return (
    <section className="market-ticker-wrap" aria-label={lang === "en" ? "Market data" : "Dữ liệu thị trường"}>
      <div className="market-ticker-heading">
        <span>{lang === "en" ? "MARKET DATA" : "THỊ TRƯỜNG"}</span>
        <span>{lang === "en" ? "LATEST SNAPSHOT" : "CẬP NHẬT THỊ TRƯỜNG"}</span>
      </div>
      <div className="market-ticker" aria-label={lang === "en" ? "Market snapshot" : "Tóm tắt thị trường"}>
        {(data ?? fallback).map((quote) => (
          <Link key={quote.id} to="/markets" className="market-ticker-item" title={quote.label + " · " + quote.symbol}>
            <span className="market-ticker-label"><QuoteIcon id={quote.id} />{quote.label}</span>
            <span className="market-ticker-reading">
              <strong className="market-ticker-price">{isLoading ? "…" : formatPrice(quote)}</strong>
              <Change value={quote.changePct} unavailable={isLoading || isError} />
            </span>
            <span className="market-unit">{quote.id === "gold" ? "USD / oz" : quote.id === "usdvnd" ? "VND" : quote.id === "sp500" ? "INDEX · USD" : "INDEX"}</span>
          </Link>
        ))}
        {fuelPrices.map((item) => (
          <Link key={item.id} to="/markets" className="market-ticker-item" title={item.label + " · Giá bán lẻ Petrolimex vùng 1, áp dụng từ 10/12/2026"}>
            <span className="market-ticker-label"><span className="market-ticker-icon-wrap">{item.id === "diesel" ? <Droplet aria-hidden className="market-ticker-icon market-ticker-icon--oil" /> : <Fuel aria-hidden className="market-ticker-icon market-ticker-icon--fuel" />}</span>{item.label}</span>
            <span className="market-ticker-reading">
              <strong className="market-ticker-price">{new Intl.NumberFormat("vi-VN").format(item.price)}</strong>
              <FuelChange value={item.change} />
            </span>
            <span className="market-unit">VND / L</span>
          </Link>
        ))}
      </div>
      <div className="market-ticker-source">
        {isError
          ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm thời gián đoạn")
          : (lang === "en" ? "Market data · Yahoo Finance · may be delayed" : "Dữ liệu tài chính · Yahoo Finance · có thể trễ")}
        <span aria-hidden="true"> · </span>
        {lang === "en" ? "Retail fuel · Petrolimex Zone 1" : "Giá xăng dầu · Petrolimex vùng 1"}
      </div>
    </section>
  );
}
