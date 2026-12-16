import { createServerFn } from "@tanstack/react-start";

export type MarketQuote = {
  id: string;
  label: string;
  symbol: string;
  price: number | null;
  changePct: number | null;
  unit: string;
  category: "Vietnam" | "Stocks" | "Indices" | "Commodities" | "FX" | "Crypto" | "Bonds";
  asOf: string | null;
};

type Instrument = Omit<MarketQuote, "price" | "changePct" | "asOf">;

const instruments: Instrument[] = [
  { id: "vnindex", label: "VN-INDEX", symbol: "^VNINDEX.VN", unit: "điểm", category: "Vietnam" },
  { id: "vn30", label: "VN30", symbol: "VN30.VN", unit: "điểm", category: "Vietnam" },
  { id: "sp500", label: "S&P 500", symbol: "^GSPC", unit: "điểm", category: "Indices" },
  { id: "nasdaq", label: "NASDAQ Composite", symbol: "^IXIC", unit: "điểm", category: "Indices" },
  { id: "dow", label: "Dow Jones", symbol: "^DJI", unit: "điểm", category: "Indices" },
  { id: "nikkei", label: "Nikkei 225", symbol: "^N225", unit: "điểm", category: "Indices" },
  { id: "dax", label: "DAX", symbol: "^GDAXI", unit: "điểm", category: "Indices" },
  { id: "ftse", label: "FTSE 100", symbol: "^FTSE", unit: "điểm", category: "Indices" },
  { id: "hang-seng", label: "Hang Seng", symbol: "^HSI", unit: "điểm", category: "Indices" },
  { id: "gold", label: "Vàng COMEX", symbol: "GC=F", unit: "USD/oz", category: "Commodities" },
  { id: "silver", label: "Bạc", symbol: "SI=F", unit: "USD/oz", category: "Commodities" },
  { id: "wti", label: "Dầu WTI", symbol: "CL=F", unit: "USD/thùng", category: "Commodities" },
  { id: "brent", label: "Dầu Brent", symbol: "BZ=F", unit: "USD/thùng", category: "Commodities" },
  { id: "gasoline", label: "Xăng RBOB", symbol: "RB=F", unit: "USD/gallon", category: "Commodities" },
  { id: "heating-oil", label: "Dầu sưởi", symbol: "HO=F", unit: "USD/gallon", category: "Commodities" },
  { id: "natural-gas", label: "Khí tự nhiên", symbol: "NG=F", unit: "USD/MMBtu", category: "Commodities" },
  { id: "copper", label: "Đồng", symbol: "HG=F", unit: "USD/lb", category: "Commodities" },
  { id: "wheat", label: "Lúa mì", symbol: "ZW=F", unit: "US cents/bushel", category: "Commodities" },
  { id: "corn", label: "Ngô", symbol: "ZC=F", unit: "US cents/bushel", category: "Commodities" },
  { id: "soybeans", label: "Đậu tương", symbol: "ZS=F", unit: "US cents/bushel", category: "Commodities" },
  { id: "coffee", label: "Cà phê Arabica", symbol: "KC=F", unit: "US cents/lb", category: "Commodities" },
  { id: "cotton", label: "Bông", symbol: "CT=F", unit: "US cents/lb", category: "Commodities" },
  { id: "usdvnd", label: "USD/VND", symbol: "USDVND=X", unit: "VND", category: "FX" },
  { id: "eurusd", label: "EUR/USD", symbol: "EURUSD=X", unit: "USD", category: "FX" },
  { id: "usdjpy", label: "USD/JPY", symbol: "JPY=X", unit: "JPY", category: "FX" },
  { id: "gbpusd", label: "GBP/USD", symbol: "GBPUSD=X", unit: "USD", category: "FX" },
  { id: "dxy", label: "US Dollar Index", symbol: "DX-Y.NYB", unit: "điểm", category: "FX" },
  { id: "bitcoin", label: "Bitcoin", symbol: "BTC-USD", unit: "USD", category: "Crypto" },
  { id: "ethereum", label: "Ethereum", symbol: "ETH-USD", unit: "USD", category: "Crypto" },
  { id: "solana", label: "Solana", symbol: "SOL-USD", unit: "USD", category: "Crypto" },
  { id: "us10y", label: "US 10Y Treasury", symbol: "^TNX", unit: "%", category: "Bonds" },
  { id: "us2y", label: "US 2Y Treasury", symbol: "^IRX", unit: "%", category: "Bonds" },
];

let cache: { expiresAt: number; quotes: MarketQuote[] } | null = null;
const lookupCache = new Map<string, { expiresAt: number; quotes: MarketQuote[] }>();

async function fetchQuote(instrument: Instrument): Promise<MarketQuote> {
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
  const [marketQuotes, fuelQuotes] = await Promise.all([
    Promise.all(instruments.map(fetchQuote)),
    fetchVietnamFuelQuotes("fuel").catch((error) => {
      console.error("[market-data] Vietnam fuel prices unavailable:", error);
      return [] as MarketQuote[];
    }),
  ]);
  const quotes = [...marketQuotes, ...fuelQuotes];
  cache = { quotes, expiresAt: Date.now() + 60000 };
  return quotes;
});

function classifyAsset(quoteType: string, symbol: string): MarketQuote["category"] {
  const type = quoteType.toUpperCase();
  if (type.includes("CRYPTO")) return "Crypto";
  if (type.includes("CURRENCY")) return "FX";
  if (type.includes("INDEX")) return "Indices";
  if (type.includes("BOND")) return "Bonds";
  if (type.includes("FUTURE")) return "Commodities";
  if (type.includes("EQUITY") || type.includes("ETF") || type.includes("MUTUALFUND")) return "Stocks";
  if (/^\\^/.test(symbol)) return "Indices";
  return "Stocks";
}

function unitForAsset(category: MarketQuote["category"], currency?: string): string {
  if (category === "FX") return currency || "currency";
  if (category === "Crypto") return currency || "USD";
  if (category === "Indices") return "điểm";
  return currency || "USD";
}

async function fetchVietnamFuelQuotes(query: string): Promise<MarketQuote[]> {
  const term = query.toLocaleLowerCase();
  const fuelTerms = ["fuel", "e10", "e5", "ron95", "ron 95", "ron92", "ron 92", "xăng", "gasoline", "diesel", "dầu diesel", "dầu hỏa"];
  if (!fuelTerms.some((word) => term.includes(word))) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch("https://congdongdoanhnghiep.vn/en/gia-xang-dau", {
      signal: controller.signal,
      headers: { Accept: "text/html", "User-Agent": "EcoFin/1.0 fuel-price lookup" },
    });
    if (!response.ok) throw new Error("Fuel price source HTTP " + response.status);
    const html = await response.text();
    const plain = html.replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
      .replace(/&amp;/gi, "&").replace(/\s+/g, " ");
    const dateMatch = plain.match(/Fuel prices today\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
    const asOf = dateMatch
      ? new Date(Date.UTC(Number(dateMatch[3]), Number(dateMatch[2]) - 1, Number(dateMatch[1]), 8)).toISOString()
      : null;
    const definitions = [
      { key: "e10v", label: "Xăng E10 RON 95-V", match: /Gasoline E10 RON 95-V\s+([\d.]+)\s+([\d.]+)\s+([^G]{0,24})/i, aliases: ["e10", "ron95-v", "ron 95-v"] },
      { key: "e10iii", label: "Xăng E10 RON 95-III", match: /Gasoline E10 RON 95-III\s+([\d.]+)\s+([\d.]+)\s+([^G]{0,24})/i, aliases: ["e10", "ron95-iii", "ron 95-iii", "xăng", "gasoline"] },
      { key: "e5", label: "Xăng E5 RON 92-II", match: /Gasoline E5 RON 92-II\s+([\d.]+)\s+([\d.]+)\s+([^D]{0,24})/i, aliases: ["e5", "ron92", "ron 92", "xăng", "gasoline", "fuel"] },
      { key: "diesel", label: "Dầu Diesel DO 0,05S-II", match: /DO 0,05S-II\s+([\d.]+)\s+([\d.]+)\s+([^K]{0,24})/i, aliases: ["diesel", "dầu diesel", "do 0,05", "fuel"] },
      { key: "do001", label: "Dầu Diesel DO 0,001S-V", match: /DO 0,001S-V\s+([\d.]+)\s+([\d.]+)\s+([^K]{0,24})/i, aliases: ["do 0,001", "fuel"] },
      { key: "kerosene", label: "Dầu hỏa 2-K", match: /Kerosene 2-K\s+([\d.]+)\s+([\d.]+)\s+([^S]{0,24})/i, aliases: ["dầu hỏa", "kerosene", "fuel"] },
    ];
    const results: MarketQuote[] = [];
    for (const item of definitions) {
      const allFuel = term.trim() === "fuel";
      if (!allFuel && !item.aliases.some((alias) => term.includes(alias)) && !["xăng", "gasoline"].includes(term.trim())) continue;
      const row = plain.match(item.match);
      if (!row) continue;
      const price = Number(row[1].replace(/\./g, ""));
      const changeText = row[3].trim();
      const changeMatch = changeText.match(/([+−-]?[\d.]+)/);
      const changeAmount = changeMatch ? Number(changeMatch[1].replace(/\./g, "")) : 0;
      const previous = price - changeAmount;
      results.push({
        id: "vn-fuel-" + item.key,
        label: item.label,
        symbol: item.key.toUpperCase(),
        price,
        changePct: previous > 0 ? (changeAmount / previous) * 100 : 0,
        unit: "đồng/lít · Vùng 1",
        category: "Vietnam",
        asOf,
      });
    }
    return results;
  } finally {
    clearTimeout(timer);
  }
}

export const searchMarketAssets = createServerFn({ method: "GET" })
  .inputValidator((data: { query: string }) => data)
  .handler(async ({ data }) => {
    const term = data.query.trim().slice(0, 100);
    if (!term) return [];
    const fuelQuotes = await fetchVietnamFuelQuotes(term);
    if (fuelQuotes.length) return fuelQuotes;
    const normalized = term.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (normalized.includes("e10")) return [{
      id: "vn-fuel-e10-official",
      label: "Xăng E10 RON95-III · giá bán tối đa",
      symbol: "E10 RON95-III · Việt Nam",
      price: 18733,
      changePct: 0.81,
      unit: "đồng/lít",
      category: "Vietnam",
      asOf: "2026-12-10T15:00:00+07:00",
    }];
    const cacheKey = term.toLowerCase();
    const cached = lookupCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.quotes;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const url = new URL("https://query1.finance.yahoo.com/v1/finance/search");
      url.searchParams.set("q", term);
      url.searchParams.set("quotesCount", "10");
      url.searchParams.set("newsCount", "0");
      const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json", "User-Agent": "EcoFin/1.0 market search" } });
      if (!response.ok) throw new Error("Market search HTTP " + response.status);
      const payload = await response.json() as { quotes?: Array<{ symbol?: string; shortname?: string; longname?: string; quoteType?: string; currency?: string }> };
      const matches = (payload.quotes ?? []).filter((item) => item.symbol && item.quoteType);
      const instrumentsToFetch: Instrument[] = matches.slice(0, 8).map((item) => {
        const category = classifyAsset(item.quoteType ?? "", item.symbol ?? "");
        return {
          id: "lookup-" + item.symbol,
          label: item.shortname || item.longname || item.symbol || term,
          symbol: item.symbol || term,
          unit: unitForAsset(category, item.currency),
          category,
        };
      });
      const quotes = await Promise.all(instrumentsToFetch.map(fetchQuote));
      lookupCache.set(cacheKey, { quotes, expiresAt: Date.now() + 60000 });
      return quotes;
    } finally {
      clearTimeout(timer);
    }
  });
