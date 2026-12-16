import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, CircleDollarSign, Droplet, Fuel, Minus } from "lucide-react";
import { getMarketQuotes, type MarketQuote } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

function GoldNugget() {
  return <span className="market-gold-icon" aria-hidden="true"><svg viewBox="0 0 32 32" className="h-[1.35rem] w-[1.35rem]" fill="none">
    <path d="m3 13 8-8 15 3-8 8-15-3Z" fill="#E5C36F" stroke="#B98735" strokeWidth="1"/>
    <path d="m3 13 15 3v5L3 18v-5Z" fill="#C58D37" fillOpacity=".65"/><path d="m18 16 8-8v5l-8 8v-5Z" fill="#A9762E"/>
    <path d="m7 9 8-5 14 3-8 5-14-3Z" fill="#F3D98F" stroke="#C99C4D"/><path d="m5 13 11 2M9 8l10 2" stroke="#FFFCEB" strokeWidth=".8" strokeLinecap="round"/>
  </svg></span>;
}
function formatPrice(quote: MarketQuote) {
  if (quote.price === null) return "—";
  if (["vnindex", "sp500", "gold"].includes(quote.id)) return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(quote.price);
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(quote.price);
}
function Change({ value, amount, unit }: { value: number | null; amount?: number | null; unit?: string }) {
  if (value === null) return <span className="market-change market-change--muted">—</span>;
  const positive = value > 0, negative = value < 0;
  const Icon = positive ? ArrowUpRight : negative ? ArrowDownRight : Minus;
  const text = amount != null && unit === "đồng/lít" ? `${amount > 0 ? "+" : ""}${new Intl.NumberFormat("vi-VN").format(amount)} VND` : `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  return <span className={"market-change " + (positive ? "market-change--up" : negative ? "market-change--down" : "market-change--muted")}><Icon aria-hidden className="h-3 w-3" />{text}</span>;
}
function QuoteIcon({ quote }: { quote: MarketQuote }) {
  if (quote.id === "gold") return <GoldNugget />;
  if (quote.id === "usdvnd") return <CircleDollarSign aria-hidden className="market-symbol-svg" />;
  if (quote.id.startsWith("vn-fuel-e5") || quote.id.startsWith("vn-fuel-e10")) return <Fuel aria-hidden className="market-symbol-svg" />;
  if (quote.id.startsWith("vn-fuel-diesel")) return <Droplet aria-hidden className="market-symbol-svg" />;
  return <ChartNoAxesCombined aria-hidden className="market-symbol-svg" />;
}
export function MarketTicker() {
  const { lang } = useLang();
  const { data, isLoading, isError } = useQuery({ queryKey: ["market-quotes"], queryFn: () => getMarketQuotes(), staleTime: 60000, refetchInterval: 60000, retry: 1 });
  const order = ["vnindex", "sp500", "gold", "usdvnd", "vn-fuel-e5", "vn-fuel-e10iii", "vn-fuel-diesel"];
  const selected = order.map((id) => (data ?? []).find((quote) => quote.id === id)).filter((quote): quote is MarketQuote => Boolean(quote));
  return <div className="market-ticker-wrap">
    <div className="market-ticker" aria-label={lang === "en" ? "Market overview" : "Tổng quan thị trường"}>
      {selected.map((quote) => <Link key={quote.id} to="/markets" className="market-ticker-item" title={quote.label + " · " + quote.symbol}>
        <span className={"market-quote-icon market-glass-symbol market-glass-symbol--quote " + (quote.id === "gold" ? "market-glass-symbol--gold" : "")}><QuoteIcon quote={quote} /></span>
        <span className="market-ticker-main">
          <span className="market-ticker-heading"><span className="market-ticker-label">{quote.id === "vn-fuel-e5" ? "E5 RON92" : quote.id.startsWith("vn-fuel-e10") ? "E10 RON95" : quote.id === "vn-fuel-diesel" ? "DIESEL" : quote.label}</span><strong className="market-ticker-price">{isLoading ? "…" : formatPrice(quote)}</strong></span>
          <span className="market-ticker-change"><Change value={isLoading || isError ? null : quote.changePct} amount={quote.id.startsWith("vn-fuel-") && quote.price !== null && quote.changePct !== null ? Math.round(quote.price * quote.changePct / (100 + quote.changePct)) : null} unit={quote.unit} /></span>
        </span>
      </Link>)}
      {!isLoading && selected.length === 0 && <span className="market-ticker-label">{lang === "en" ? "Market data unavailable" : "Dữ liệu thị trường chưa khả dụng"}</span>}
    </div>
    <span className="market-ticker-source">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm thời gián đoạn") : (lang === "en" ? "Market data" : "NGUỒN DỮ LIỆU")} · Yahoo Finance · Petrolimex fuel prices · May be delayed</span>
  </div>;
}
