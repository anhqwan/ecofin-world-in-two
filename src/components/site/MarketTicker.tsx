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
function Change({ quote }: { quote: MarketQuote }) {
  if (quote.changePct === null) return <span className="market-change market-change--muted">—</span>;
  const isFuel = quote.id.startsWith("vn-fuel-");
  const amount = isFuel && quote.price !== null
    ? Math.round(quote.price * quote.changePct / (100 + quote.changePct))
    : null;
  const positive = isFuel ? (amount ?? 0) < 0 : quote.changePct > 0;
  const negative = isFuel ? (amount ?? 0) > 0 : quote.changePct < 0;
  const Icon = positive ? ArrowUpRight : negative ? ArrowDownRight : Minus;
  const label = isFuel && amount !== null
    ? `${amount > 0 ? "+" : ""}${new Intl.NumberFormat("vi-VN").format(amount)}đ`
    : `${quote.changePct > 0 ? "+" : ""}${quote.changePct.toFixed(2)}%`;
  return <span className={"market-change " + (positive ? "market-change--up" : negative ? "market-change--down" : "market-change--muted")}><Icon aria-hidden className="h-3 w-3" />{label}</span>;
}
function QuoteIcon({ quote }: { quote: MarketQuote }) {
  if (quote.id === "gold") return <GoldNugget />;
  if (quote.id === "usdvnd") return <CircleDollarSign aria-hidden className="market-symbol-svg market-currency-svg" />;
  if (quote.id.startsWith("vn-fuel-e5") || quote.id.startsWith("vn-fuel-e10")) return <Fuel aria-hidden className="market-symbol-svg market-fuel-icon" />;
  if (quote.id.startsWith("vn-fuel-diesel")) return <Droplet aria-hidden className="market-symbol-svg market-diesel-icon" />;
  return <ChartNoAxesCombined aria-hidden className="market-symbol-svg market-index-svg" />;
}
const TICKER_ORDER = ["vnindex", "sp500", "gold", "usdvnd", "vn-fuel-e5", "vn-fuel-e10iii", "vn-fuel-diesel"];
function pickTickerQuotes(data: MarketQuote[] | undefined): MarketQuote[] {
  if (!data) return [];
  return TICKER_ORDER.map((id) => data.find((quote) => id === "vn-fuel-e10iii"
    ? quote.id === id || quote.id === "vn-fuel-e10v"
    : quote.id === id)).filter((quote): quote is MarketQuote => Boolean(quote && quote.price !== null));
}
export function MarketTicker() {
  const { lang } = useLang();
  const { data, isLoading, isError, dataUpdatedAt } = useQuery({
    queryKey: ["market-quotes"],
    queryFn: () => getMarketQuotes(),
    staleTime: 30000,
    refetchInterval: 60000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: 1,
  });
  const selected = pickTickerQuotes(data);
  return <div className="market-ticker-wrap">
    <div className="market-ticker" aria-label={lang === "en" ? "Market snapshot" : "Tóm tắt thị trường"}>
      {selected.map((quote) => {
        const label = quote.id === "gold" ? (lang === "en" ? "GOLD" : "VÀNG")
          : quote.id === "vn-fuel-e5" ? "E5 RON92"
          : quote.id.startsWith("vn-fuel-e10") ? "E10 RON95"
          : quote.id.startsWith("vn-fuel-diesel") ? "DIESEL"
          : quote.label;
        return <Link key={quote.id} to="/markets" className="market-ticker-item" title={quote.label + " · " + quote.symbol}>
          <span className={"market-quote-icon market-glass-symbol market-glass-symbol--quote " + (quote.id === "gold" ? "market-glass-symbol--gold" : "")}><QuoteIcon quote={quote} /></span>
          <span className="market-ticker-label">{label}</span>
          <strong className="market-ticker-price">{isLoading ? "…" : formatPrice(quote)}</strong>
          <Change quote={quote} />
          {quote.id === "gold" && <span className="market-unit">USD/oz</span>}
          {quote.id.startsWith("vn-fuel-") && <span className="market-unit">đ/l</span>}
        </Link>;
      })}
      {!isLoading && selected.length === 0 && <span className="market-ticker-empty">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm gián đoạn") : (lang === "en" ? "Waiting for market data…" : "Đang chờ dữ liệu thị trường…")}</span>}
    </div>
    <span className="market-ticker-source">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm gián đoạn") : (lang === "en" ? "Market data · refreshes every 60s · may be delayed" : "DỮ LIỆU THỊ TRƯỜNG · làm mới mỗi 60 giây · có thể trễ")} · {dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString(lang === "en" ? "en-US" : "vi-VN", { hour: "2-digit", minute: "2-digit" }) : ""}</span>
  </div>;
}
