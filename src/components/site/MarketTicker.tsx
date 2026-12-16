import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, CircleDollarSign, Droplet, Fuel, Minus } from "lucide-react";
import { getMarketQuotes, type MarketQuote } from "@/lib/markets.functions";
import { useLang } from "@/lib/i18n/context";

function GoldNugget() {
  return <span className="market-gold-icon" aria-hidden="true">
    <svg viewBox="0 0 32 32" className="h-[1.35rem] w-[1.35rem]" fill="none">
      <defs>
        <linearGradient id="eco-gold" x1="5" y1="5" x2="27" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF9DC" stopOpacity=".46" /><stop offset=".38" stopColor="#F7D979" stopOpacity=".28" /><stop offset=".72" stopColor="#D9A94B" stopOpacity=".18" /><stop offset="1" stopColor="#A9782D" stopOpacity=".38" />
        </linearGradient>
        <linearGradient id="eco-gold-shine" x1="7" y1="8" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFBE0" stopOpacity=".95" /><stop offset="1" stopColor="#FFFBE0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="m3 13 8-8 15 3-8 8-15-3Z" fill="url(#eco-gold)" stroke="#B98735" strokeWidth="1"/>
      <path d="m3 13 15 3v5L3 18v-5Z" fill="#C58D37" fillOpacity=".48" stroke="#D7AE61" strokeWidth=".8"/>
      <path d="m18 16 8-8v5l-8 8v-5Z" fill="#A9762E" fillOpacity=".65" stroke="#E7C77F" strokeWidth=".8"/>
      <path d="m7 9 8-5 14 3-8 5-14-3Z" fill="url(#eco-gold)" stroke="#C99C4D" strokeWidth=".9"/>
      <path d="m7 9 14 3v5L7 14V9Z" fill="#F4D98E" fillOpacity=".56" stroke="#FFF1C7" strokeWidth=".7"/>
      <path d="m21 12 8-5v5l-8 5v-5Z" fill="#B47B2B" fillOpacity=".62" stroke="#F8E2A8" strokeWidth=".7"/>
      <path d="m5 13 11 2M9 8l10 2M12 6l9 2" stroke="#FFFCEB" strokeOpacity=".9" strokeWidth=".8" strokeLinecap="round"/>
      <path d="m24.8 4 .7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z" fill="#FFF4C7" fillOpacity=".82" />
      <path d="m4.2 5 .45 1.3L6 6.75l-1.35.45L4.2 8.5l-.45-1.3L2.4 6.75l1.35-.45L4.2 5Z" fill="#FFFFFF" fillOpacity=".85" />
    </svg>
  </span>;
}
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
  const selected = (data ?? [])
    .filter((quote) => quote.price !== null && quote.changePct !== null && Math.abs(quote.changePct) >= 0.5)
    .sort((a, b) => Math.abs(b.changePct ?? 0) - Math.abs(a.changePct ?? 0))
    .slice(0, 5);
  return <div className="market-ticker-wrap"><div className="market-ticker" aria-label={lang === "en" ? "Notable market moves" : "Biến động thị trường đáng chú ý"}>
    {selected.map((quote) => <Link key={quote.id} to="/markets" className="market-ticker-item" title={quote.label + " · " + quote.symbol}>
      <span className={"market-quote-icon market-glass-symbol market-glass-symbol--quote " + (quote.id === "gold" ? "market-glass-symbol--gold" : "")}>{quote.id === "gold" ? <GoldNugget /> : quote.id === "usdvnd" ? <CircleDollarSign aria-hidden className="market-symbol-svg market-currency-svg" /> : <ChartNoAxesCombined aria-hidden className="market-symbol-svg market-index-svg" />}</span>
      <span className="market-ticker-label">{quote.label}</span>
      <strong className="market-ticker-price">{isLoading ? "…" : formatPrice(quote)}</strong>
      <Change value={isLoading || isError ? null : quote.changePct} />
    </Link>)}
    {!isLoading && selected.length === 0 && <span className="market-ticker-label">{lang === "en" ? "No notable moves right now" : "Chưa có biến động đáng chú ý"}</span>}
  </div><span className="market-ticker-source">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm thời gián đoạn") : (lang === "en" ? "Largest daily moves · threshold ±0.5%" : "Các biến động lớn nhất trong ngày · ngưỡng ±0,5%")} · Yahoo Finance</span></div>;
}
