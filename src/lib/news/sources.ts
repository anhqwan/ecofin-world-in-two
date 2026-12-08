// Single place to maintain feeds. Each feed is a publisher's own RSS link;
// category is a publisher-section hint; article geography can conservatively override it.
export const CATEGORIES = [
  { id: "vietnam", label: "Vietnam" },
  { id: "world", label: "World" },
  { id: "economy", label: "Economy" },
  { id: "finance", label: "Finance" },
  { id: "markets", label: "Business & Markets" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const isCategory = (v: string): v is CategoryId => CATEGORIES.some((c) => c.id === v);
export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export interface FeedSource {
  id: string;
  publisher: string;
  section: string;
  url: string;
  category: CategoryId;
  lang: "vi" | "en";
}

export const FEEDS = [
  {
    id: "vnexpress-kinh-doanh",
    publisher: "VnExpress",
    section: "Kinh doanh",
    url: "https://vnexpress.net/rss/kinh-doanh.rss",
    category: "vietnam",
    lang: "vi",
  },
  {
    id: "tuoitre-kinh-doanh",
    publisher: "Tuổi Trẻ",
    section: "Kinh doanh",
    url: "https://tuoitre.vn/rss/kinh-doanh.rss",
    category: "vietnam",
    lang: "vi",
  },
  {
    id: "thanhnien-kinh-te",
    publisher: "Thanh Niên",
    section: "Kinh tế",
    url: "https://thanhnien.vn/rss/kinh-te.rss",
    category: "vietnam",
    lang: "vi",
  },
  {
    id: "cafef-vi-mo",
    publisher: "CafeF",
    section: "Vĩ mô – Đầu tư",
    url: "https://cafef.vn/vi-mo-dau-tu.rss",
    category: "economy",
    lang: "vi",
  },
  {
    id: "fed-press",
    publisher: "Federal Reserve",
    section: "Press releases",
    url: "https://www.federalreserve.gov/feeds/press_all.xml",
    category: "economy",
    lang: "en",
  },
  {
    id: "ecb-press",
    publisher: "European Central Bank",
    section: "Press",
    url: "https://www.ecb.europa.eu/rss/press.html",
    category: "economy",
    lang: "en",
  },
  {
    id: "cafef-ngan-hang",
    publisher: "CafeF",
    section: "Tài chính – Ngân hàng",
    url: "https://cafef.vn/tai-chinh-ngan-hang.rss",
    category: "finance",
    lang: "vi",
  },
  {
    id: "vneconomy-tai-chinh",
    publisher: "VnEconomy",
    section: "Tài chính",
    url: "https://vneconomy.vn/tai-chinh.rss",
    category: "finance",
    lang: "vi",
  },
  {
    id: "cnbc-finance",
    publisher: "CNBC",
    section: "Finance",
    url: "https://www.cnbc.com/id/10000664/device/rss/rss.html",
    category: "finance",
    lang: "en",
  },
  {
    id: "cafef-chung-khoan",
    publisher: "CafeF",
    section: "Chứng khoán",
    url: "https://cafef.vn/thi-truong-chung-khoan.rss",
    category: "markets",
    lang: "vi",
  },
  {
    id: "vneconomy-chung-khoan",
    publisher: "VnEconomy",
    section: "Chứng khoán",
    url: "https://vneconomy.vn/chung-khoan.rss",
    category: "markets",
    lang: "vi",
  },
  {
    id: "cafef-doanh-nghiep",
    publisher: "CafeF",
    section: "Doanh nghiệp",
    url: "https://cafef.vn/doanh-nghiep.rss",
    category: "markets",
    lang: "vi",
  },
  {
    id: "bbc-business",
    publisher: "BBC News",
    section: "Business",
    url: "https://feeds.bbci.co.uk/news/business/rss.xml",
    category: "world",
    lang: "en",
  },
  {
    id: "cafef-quoc-te",
    publisher: "CafeF",
    section: "Tài chính quốc tế",
    url: "https://cafef.vn/tai-chinh-quoc-te.rss",
    category: "world",
    lang: "vi",
  },
  {
    id: "vneconomy-the-gioi",
    publisher: "VnEconomy",
    section: "Kinh tế thế giới",
    url: "https://vneconomy.vn/kinh-te-the-gioi.rss",
    category: "world",
    lang: "vi",
  },
] as const satisfies readonly FeedSource[];

export type FeedId = (typeof FEEDS)[number]["id"];

/** How long a fetched snapshot is served before feeds are checked again. */
export const CACHE_TTL_MS = 10 * 60 * 1000;
/** Minimum gap between manual refreshes, to stay polite to publishers. */
export const MANUAL_REFRESH_GAP_MS = 60 * 1000;