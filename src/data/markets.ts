// SAMPLE DATA ONLY — not live. Replace getAssets/getSeries with a real market API later.
export type Region = "vn" | "us" | "global";
export type Asset = {
  id: string; name: string; vi: string; region: Region; group: string;
  price: number; change: number; decimals: number; unit?: string;
};
export const SAMPLE_LABEL = "Dữ liệu mẫu — không phải thời gian thực";

const list: (Omit<Asset, "change"> & { pct: number })[] = [
  { id: "vnindex", name: "VN-Index", vi: "Chỉ số HOSE", region: "vn", group: "Chỉ số", price: 1284.6, pct: 0.62, decimals: 2 },
  { id: "vn30", name: "VN30", vi: "Rổ 30 cổ phiếu lớn", region: "vn", group: "Chỉ số", price: 1342.1, pct: 0.81, decimals: 2 },
  { id: "hnx", name: "HNX-Index", vi: "Chỉ số HNX", region: "vn", group: "Chỉ số", price: 231.4, pct: -0.27, decimals: 2 },
  { id: "vcb", name: "VCB", vi: "Vietcombank", region: "vn", group: "Cổ phiếu", price: 92.3, pct: 1.1, decimals: 1, unit: "nghìn đ" },
  { id: "fpt", name: "FPT", vi: "FPT Corp", region: "vn", group: "Cổ phiếu", price: 128.5, pct: 2.05, decimals: 1, unit: "nghìn đ" },
  { id: "hpg", name: "HPG", vi: "Hòa Phát", region: "vn", group: "Cổ phiếu", price: 26.8, pct: -0.74, decimals: 2, unit: "nghìn đ" },
  { id: "vic", name: "VIC", vi: "Vingroup", region: "vn", group: "Cổ phiếu", price: 44.1, pct: -1.23, decimals: 2, unit: "nghìn đ" },
  { id: "spx", name: "S&P 500", vi: "500 doanh nghiệp lớn Mỹ", region: "us", group: "Chỉ số", price: 5642.3, pct: 0.38, decimals: 2 },
  { id: "ndx", name: "Nasdaq", vi: "Nasdaq Composite", region: "us", group: "Chỉ số", price: 17910.4, pct: 0.71, decimals: 2 },
  { id: "dji", name: "Dow Jones", vi: "30 blue-chip Mỹ", region: "us", group: "Chỉ số", price: 41250.8, pct: -0.12, decimals: 2 },
  { id: "gold", name: "Vàng", vi: "Gold, USD/oz", region: "global", group: "Hàng hóa", price: 2398.5, pct: 0.44, decimals: 1 },
  { id: "oil", name: "Dầu Brent", vi: "Brent, USD/thùng", region: "global", group: "Hàng hóa", price: 79.4, pct: -1.05, decimals: 2 },
  { id: "usdvnd", name: "USD/VND", vi: "Tỷ giá trung tâm", region: "global", group: "Ngoại hối", price: 25410, pct: 0.06, decimals: 0 },
  { id: "eurusd", name: "EUR/USD", vi: "Euro / Đô la Mỹ", region: "global", group: "Ngoại hối", price: 1.0862, pct: -0.15, decimals: 4 },
  { id: "us10y", name: "US 10Y", vi: "Lợi suất TPCP Mỹ 10 năm (%)", region: "global", group: "Trái phiếu", price: 4.21, pct: 0.9, decimals: 2 },
  { id: "vn10y", name: "VN 10Y", vi: "Lợi suất TPCP Việt Nam 10 năm (%)", region: "global", group: "Trái phiếu", price: 2.78, pct: -0.4, decimals: 2 },
  { id: "btc", name: "Bitcoin", vi: "BTC/USD", region: "global", group: "Tiền mã hóa", price: 64250, pct: -2.1, decimals: 0 },
];
const assets: Asset[] = list.map(({ pct, ...a }) => ({ ...a, change: (a.price * pct) / (100 + pct) }));
export const pctOf = (a: Asset) => (a.change / (a.price - a.change)) * 100;
export const getAssets = () => assets;
export const getAsset = (id: string) => assets.find((a) => a.id === id);
export const TICKER_IDS = ["vnindex", "vn30", "hnx", "spx", "ndx", "dji", "gold", "usdvnd", "btc"];

export const RANGES = { "1D": 24, "1W": 35, "1M": 30, "3M": 65, "1Y": 52, ALL: 120 } as const;
export type RangeKey = keyof typeof RANGES;

// Deterministic pseudo-random walk ending at current price.
export function getSeries(a: Asset, range: RangeKey) {
  const n = RANGES[range];
  const vol = { "1D": 0.002, "1W": 0.004, "1M": 0.008, "3M": 0.012, "1Y": 0.025, ALL: 0.04 }[range];
  let seed = [...(a.id + range)].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) % 2147483647;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  const pts: number[] = [a.price];
  for (let i = 1; i < n; i++) pts.unshift(pts[0]! * (1 - rnd() * vol * 2 - vol * 0.05));
  return pts.map((v, i) => ({ i, label: `${i + 1}`, value: +v.toFixed(a.decimals + 1) }));
}

export const INDICATORS = [
  { label: "Tăng trưởng GDP Việt Nam (mẫu)", value: "6,4%", note: "So với cùng kỳ" },
  { label: "Lạm phát CPI (mẫu)", value: "3,5%", note: "Theo năm" },
  { label: "Lãi suất điều hành (mẫu)", value: "4,5%", note: "Lãi suất tái cấp vốn" },
  { label: "Lãi suất Fed (mẫu)", value: "4,25–4,50%", note: "Federal Funds Rate" },
];
