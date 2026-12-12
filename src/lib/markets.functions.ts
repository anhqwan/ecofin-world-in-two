import { createServerFn } from "@tanstack/react-start";

export type MarketQuote = { id: "vnindex" | "sp500" | "gold" | "usdvnd"; label: string; symbol: string; price: number | null; changePct: number | null; currency: "VND" | "USD" | "USD/oz"; asOf: string | null };
const instruments = [
  { id: "vnindex", label: "VN-INDEX", symbol: "^VNINDEX.VN", currency: "VND" },
  { id: "sp500", label: "S&P 500", symbol: "^GSPC", currency: "USD" },
  { id: "gold", label: "VÀNG", symbol: "GC=F", currency: "USD/oz" },
  { id: "usdvnd", label: "USD/VND", symbol: "USDVND=X", currency: "VND" },
] as const;
let cache: { expiresAt: number; quotes: MarketQuote[] } | null = null;
async function fetchQuote(instrument: (typeof instruments)[number]): Promise<MarketQuote> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = new URL("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(instrument.symbol));
    url.searchParams.set("range", "5d"); url.searchParams.set("interval", "1d");
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json", "User-Agent": "EcoFin/1.0 market overview" } });
    if (!response.ok) throw new Error("Market provider HTTP " + response.status);
    const payload = await response.json() as { chart?: { result?: Array<{ meta?: { regularMarketPrice?: number; chartPreviousClose?: number; previousClose?: number; regularMarketTime?: number } }> } };
    const meta = payload.chart?.result?.[0]?.meta;
    const price = typeof meta?.regularMarketPrice === "number" ? meta.regularMarketPrice : null;
    const previous = meta?.chartPreviousClose ?? meta?.previousClose;
    const changePct = price !== null && typeof previous === "number" && previous > 0 ? ((price - previous) / previous) * 100 : null;
    return { id: instrument.id, label: instrument.label, symbol: instrument.symbol, price, changePct, currency: instrument.currency, asOf: typeof meta?.regularMarketTime === "number" ? new Date(meta.regularMarketTime * 1000).toISOString() : null };
  } catch (error) {
    console.error("[market-data] " + instrument.symbol + " unavailable:", error);
    return { id: instrument.id, label: instrument.label, symbol: instrument.symbol, price: null, changePct: null, currency: instrument.currency, asOf: null };
  } finally { clearTimeout(timer); }
}
export const getMarketQuotes = createServerFn({ method: "GET" }).handler(async () => {
  if (cache && cache.expiresAt > Date.now()) return cache.quotes;
  const quotes = await Promise.all(instruments.map(fetchQuote));
  cache = { quotes, expiresAt: Date.now() + 60000 };
  return quotes;
});