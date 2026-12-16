import { createServerFn } from "@tanstack/react-start";

export type MarketQuote = {
  id: string;
  label: string;
  symbol: string;
  price: number | null;
  changePct: number | null;
  unit: string;
  category: "Vietnam" | "Indices" | "Commodities" | "FX" | "Crypto" | "Bonds";
  asOf: string | null;
};

const instruments: Array<Omit<MarketQuote, "price" | "changePct" | "asOf">> = [
  { id: "vnindex", label: "VN-INDEX", symbol: "^VNINDEX.VN", unit: "điểm", category: "Vietnam" },
  { id: "vn30", label: "VN30", symbol: "VN30.VN", unit: "điểm", category: "Vietnam" },
  { id: "sp500", label: "S&P 500", symbol: "^GSPC", unit: "USD", category: "Indices" },
  { id: "nasdaq", label: "NASDAQ Composite", symbol: "^IXIC", unit: "USD", category: "Indices" },
  { id: "dow", label: "Dow Jones", symbol: "^DJI", unit: "USD", category: "Indices" },
  { id: "gold", label: "Vàng COMEX", symbol: "GC=F", unit: "USD/oz", category: "Commodities" },
  { id: "wti", label: "Dầu WTI", symbol: "CL=F", unit: "USD/thùng", category: "Commodities" },
  { id: "brent", label: "Dầu Brent", symbol: "BZ=F", unit: "USD/thùng", category: "Commodities" },
  { id: "gasoline", label: "Xăng RBOB", symbol: "RB=F", unit: "USD/gallon", category: "Commodities" },
  { id: "heating-oil", label: "Dầu sưởi", symbol: "HO=F", unit: "USD/gallon", category: "Commodities" },
  { id: "natural-gas", label: "Khí tự nhiên", symbol: "NG=F", unit: "USD/MMBtu", category: "Commodities" },
  { id: "copper", label: "Đồng", symbol: "HG=F", unit: "USD/lb", category: "Commodities" },
  { id: "usdvnd", label: "USD/VND", symbol: "USDVND=X", unit: "VND", category: "FX" },
  { id: "dxy", label: "US Dollar Index", symbol: "DX-Y.NYB", unit: "điểm", category: "FX" },
  { id: "bitcoin", label: "Bitcoin", symbol: "BTC-USD", unit: "USD", category: "Crypto" },
  { id: "us10y", label: "US 10Y Treasury", symbol: "^TNX", unit: "%", category: "Bonds" },
];

let cache: { expiresAt: number; quotes: MarketQuote[] } | null = null;

async function fetchQuote(instrument: (typeof instruments)[number]): Promise<MarketQuote> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const url = new URL("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(instrument.symbol));
    url.searchParams.set("range", "5d");
    url.searchParams.set("interval", "1d");
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json", "User-Agent": "EcoFin/1.0 market overview" } });
    if (!response.ok) throw new Error("Market provider HTTP " + response.status);
    const payload = await response.json() as { chart?: { result?: Array<{ meta?: { regularMarketPrice?: number; chartPreviousClose?: number; previousClose?: number; regularMarketTime?: number } }> } };
    const meta = payload.chart?.result?.[0]?.meta;
    const price = typeof meta?.regularMarketPrice === "number" ? meta.regularMarketPrice : null;
    const previous = meta?.chartPreviousClose ?? meta?.previousClose;
    const changePct = price !== null && typeof previous === "number" && previous > 0 ? ((price - previous) / previous) * 100 : null;
    return { ...instrument, price, changePct, asOf: typeof meta?.regularMarketTime === "number" ? new Date(meta.regularMarketTime * 1000).toISOString() : null };
  } catch (error) {
    console.error("[market-data] " + instrument.symbol + " unavailable:", error);
    return { ...instrument, price: null, changePct: null, asOf: null };
  } finally {
    clearTimeout(timer);
  }
}

export const getMarketQuotes = createServerFn({ method: "GET" }).handler(async () => {
  if (cache && cache.expiresAt > Date.now()) return cache.quotes;
  const quotes = await Promise.all(instruments.map(fetchQuote));
  cache = { quotes, expiresAt: Date.now() + 60000 };
  return quotes;
});
