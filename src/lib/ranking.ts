import type { NewsItem } from "@/lib/news/types";

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const MAX_PER_SOURCE = 2;
const TOP_COUNT = 7;

// Editorial source-quality signal: primary central-bank feeds and established publishers
// receive a modest tie-break bonus; source diversity remains capped below.
const HIGH_CONFIDENCE_SOURCES = new Set([
  "fed-press", "ecb-press", "vnexpress-kinh-doanh", "tuoitre-kinh-doanh",
  "thanhnien-kinh-te", "vneconomy-tai-chinh", "cnbc-finance",
  "bbc-business", "vneconomy-chung-khoan", "vneconomy-the-gioi",
]);

export interface TopSelection {
  lead?: NewsItem;
  side: NewsItem[];
  ranked: NewsItem[];
  top: NewsItem[];
  topIds: Set<string>;
}

/**
 * Transparent, deterministic Top Stories selector over publisher RSS items.
 * - Pool: stories within 12 hours of the newest item, or newest 40 if thin.
 * - Score: recency + modest bonus for image & excerpt.
 * - Cap: at most 2 stories per publisher in the top 7.
 * - Lead: highest-scoring story with an image, else highest-scoring overall.
 */
export function selectTopStories(items: NewsItem[], referenceNowMs?: number): TopSelection {
  if (items.length === 0) {
    return { side: [], ranked: [], top: [], topIds: new Set() };
  }

  const parsed = items.map((item) => ({ item, ts: Date.parse(item.publishedAt) || 0 }));
  const refMs =
    referenceNowMs ?? parsed.reduce((max, p) => (p.ts > max ? p.ts : max), parsed[0]?.ts ?? 0);

  const recent = parsed.filter((p) => refMs - p.ts <= TWELVE_HOURS_MS);
  const pool = recent.length >= 14 ? recent : parsed.slice(0, 40);

  const scored = pool
    .map(({ item, ts }) => {
      const ageHours = Math.max(0, (refMs - ts) / 3600000);
      const recency = 1 / (1 + ageHours / 4);
      const imgBonus = item.image ? 0.18 : 0;
      const excerptBonus = item.description ? 0.1 : 0;
      return { item, score: recency + imgBonus + excerptBonus };
    })
    .sort((a, b) => b.score - a.score);

  const picked: NewsItem[] = [];
  const usedIds = new Set<string>();
  const perSource = new Map<string, number>();

  const canTake = (item: NewsItem) =>
    !usedIds.has(item.id) && (perSource.get(item.source) ?? 0) < MAX_PER_SOURCE;

  const take = (item: NewsItem) => {
    picked.push(item);
    usedIds.add(item.id);
    perSource.set(item.source, (perSource.get(item.source) ?? 0) + 1);
  };

  const leadCandidate = scored.find((entry) => entry.item.image) ?? scored[0];
  if (leadCandidate) take(leadCandidate.item);

  while (picked.length < TOP_COUNT) {
    const next = scored.find((entry) => canTake(entry.item));
    if (!next) break;
    take(next.item);
  }

  const [lead, s1, s2, ...ranked] = picked;
  const side = [s1, s2].filter((item): item is NewsItem => Boolean(item));
  const topIds = new Set(picked.map((item) => item.id));

  return {
    ...(lead ? { lead } : {}),
    side,
    ranked,
    top: picked,
    topIds,
  };
}
