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
          <stop stopColor="#FFF2A6" /><stop offset=".38" stopColor="#F7C948" /><stop offset=".72" stopColor="#D99016" /><stop offset="1" stopColor="#9C5B08" />
        </linearGradient>
        <linearGradient id="eco-gold-shine" x1="7" y1="8" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFBE0" stopOpacity=".95" /><stop offset="1" stopColor="#FFFBE0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="m5.1 13.4 4.2-6.1 8.1-2.1 7.1 3.2 3.2 7.2-3.6 8.2-8.7 3.1-8.1-4.2-3-5.5.8-3.8Z" fill="url(#eco-gold)" stroke="#B77916" strokeWidth="1.1" />
      <path d="m9.3 7.3 3.5 5.5 8.8-4.4M12.8 12.8l-5.5 10M12.8 12.8l10.4 2.8-2.1 9.2M12.8 12.8l-3.5 9.4 11.8 2.6" stroke="#FFF3B0" strokeOpacity=".72" strokeWidth="1.05" strokeLinejoin="round" />
      <path d="m7.8 12.8 5-4.1 4.8-.9-4.8 5.4-5 1.2Z" fill="url(#eco-gold-shine)" />
      <path d="m24.8 4 .7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z" fill="#F6C84B" />
      <path d="m4.2 5 .45 1.3L6 6.75l-1.35.45L4.2 8.5l-.45-1.3L2.4 6.75l1.35-.45L4.2 5Z" fill="#E8AE35" />
    </svg>
  </span>;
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
  if (quote.id === "usdvnd") return <span className="market-currency-icon">$</span>;
  if (quote.id === "sp500") return <span className="market-index-icon">S&P</span>;
  if (quote.id === "vnindex") return <span className="market-index-icon">VN</span>;
  if (quote.id.startsWith("vn-fuel-e5") || quote.id.startsWith("vn-fuel-e10")) return <Fuel aria-hidden className="market-fuel-icon" />;
  if (quote.id.startsWith("vn-fuel-diesel")) return <Droplet aria-hidden className="market-diesel-icon" />;
  return <span className="market-index-icon">•</span>;
}
export function MarketTicker() {
  const { lang } = useLang();
  const { data, isLoading, isError } = useQuery({ queryKey: ["market-quotes"], queryFn: () => getMarketQuotes(), staleTime: 60000, refetchInterval: 60000, retry: 1 });
  const order = ["vnindex", "sp500", "gold", "usdvnd", "vn-fuel-e5", "vn-fuel-e10", "vn-fuel-diesel"];
  const selected = order.map((id) => (data ?? []).find((quote) => id === "vn-fuel-e10" ? quote.id.startsWith("vn-fuel-e10") : quote.id === id)).filter((quote): quote is MarketQuote => Boolean(quote));
  return <div className="market-ticker-wrap">
    <div className="market-ticker" aria-label={lang === "en" ? "Market snapshot" : "Tóm tắt thị trường"}>
      {selected.map((quote) => {
        const fuel = quote.id.startsWith("vn-fuel-");
        const amount = fuel && quote.price !== null && quote.changePct !== null ? Math.round(quote.price * quote.changePct / (100 + quote.changePct)) : null;
        const amountLabel = amount === null ? null : `${amount > 0 ? "+" : ""}${new Intl.NumberFormat("vi-VN").format(amount)} VND`;
        const label = quote.id === "vn-fuel-e5" ? "E5 RON92" : quote.id.startsWith("vn-fuel-e10") ? "E10 RON95" : quote.id.startsWith("vn-fuel-diesel") ? "DIESEL" : quote.id === "gold" ? (lang === "en" ? "GOLD" : "VÀNG") : quote.label;
        const positive = amount !== null ? amount < 0 : (quote.changePct ?? 0) > 0;
        const negative = amount !== null ? amount > 0 : (quote.changePct ?? 0) < 0;
        const Icon = positive ? ArrowUpRight : negative ? ArrowDownRight : Minus;
        return <Link key={quote.id} to="/markets" className="market-ticker-item" title={quote.label + " · " + quote.symbol}>
          <span className={"market-quote-icon " + (quote.id === "gold" ? "market-glass-symbol--gold" : "")}><QuoteIcon quote={quote} /></span>
          <span className="market-ticker-main">
            <span className="market-ticker-heading"><span className="market-ticker-label">{label}</span><strong className="market-ticker-price">{isLoading ? "…" : formatPrice(quote)}</strong></span>
            <span className={"market-change " + (isLoading || isError ? "market-change--muted" : positive ? "market-change--up" : negative ? "market-change--down" : "market-change--muted")}>
              {isLoading || isError || quote.changePct === null ? "—" : <><Icon aria-hidden className="h-3 w-3" />{amountLabel ?? `${quote.changePct > 0 ? "+" : ""}${quote.changePct.toFixed(2)}%`}</>}
            </span>
          </span>
        </Link>;
      })}
      {!isLoading && selected.length === 0 && <span className="market-ticker-label">{lang === "en" ? "Market data unavailable" : "Dữ liệu thị trường chưa khả dụng"}</span>}
    </div>
    <span className="market-ticker-source">{isError ? (lang === "en" ? "Market data temporarily unavailable" : "Dữ liệu thị trường tạm thời gián đoạn") : (lang === "en" ? "Market data" : "NGUỒN DỮ LIỆU")} · Yahoo Finance · Petrolimex fuel prices · May be delayed</span>
  </div>;
}
