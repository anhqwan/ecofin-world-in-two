import { FEEDS } from "@/lib/news/sources";
import type { NewsItem } from "@/lib/news/types";

const SOURCE_LANG = new Map<string, "vi" | "en">(FEEDS.map((f) => [f.id, f.lang]));
const itemLang = (item: NewsItem): "vi" | "en" => SOURCE_LANG.get(item.sourceId) ?? "vi";

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
const MAX_PER_SOURCE = 2;
const TOP_COUNT = 7;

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
 * - Balance: alternates VI and EN stories and guarantees both Vietnam and World
 *   categories appear when available in the candidate pool.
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
      return { item, score: recency + imgBonus + excerptBonus, lang: itemLang(item) };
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

  // 1. Lead: highest-scoring item with an image, else highest-scoring overall.
  const leadCand = scored.find((s) => s.item.image) ?? scored[0];
  if (leadCand) take(leadCand.item);

  // 2. Remaining slots (up to TOP_COUNT): alternate VI / EN languages while respecting cap.
  const pickNext = (predicate: (s: (typeof scored)[number]) => boolean) => {
    const found = scored.find((s) => canTake(s.item) && predicate(s));
    if (found) {
      take(found.item);
      return true;
    }
    return false;
  };

  while (picked.length < TOP_COUNT) {
    const prev = picked[picked.length - 1];
    const wantLang: "vi" | "en" = prev && itemLang(prev) === "vi" ? "en" : "vi";
    const preferImage = picked.length === 1;

    const took =
      (preferImage && pickNext((s) => s.lang === wantLang && Boolean(s.item.image))) ||
      pickNext((s) => s.lang === wantLang) ||
      (preferImage && pickNext((s) => Boolean(s.item.image))) ||
      pickNext(() => true);

    if (!took) break;
  }

  // 3. Guarantee both "vietnam" and "world" appear in top 7 when available in pool.
  const ensureCategory = (cat: "vietnam" | "world") => {
    if (picked.some((i) => i.category === cat)) return;
    const cand = scored.find((s) => s.item.category === cat && canTake(s.item));
    if (!cand) return;
    if (picked.length < TOP_COUNT) {
      take(cand.item);
      return;
    }
    // Replace the last slot that does not break the other guaranteed category.
    const other = cat === "vietnam" ? "world" : "vietnam";
    for (let idx = picked.length - 1; idx >= 2; idx--) {
      const victim = picked[idx];
      if (!victim) continue;
      if (victim.category === other && picked.filter((i) => i.category === other).length <= 1) {
        continue;
      }
      usedIds.delete(victim.id);
      perSource.set(victim.source, Math.max(0, (perSource.get(victim.source) ?? 1) - 1));
      picked[idx] = cand.item;
      usedIds.add(cand.item.id);
      perSource.set(cand.item.source, (perSource.get(cand.item.source) ?? 0) + 1);
      break;
    }
  };

  ensureCategory("vietnam");
  ensureCategory("world");

  const [lead, s1, s2, ...ranked] = picked;
  const side = [s1, s2].filter((x): x is NewsItem => Boolean(x));
  const topIds = new Set(picked.map((i) => i.id));

  return {
    ...(lead ? { lead } : {}),
    side,
    ranked,
    top: picked,
    topIds,
  };
}
