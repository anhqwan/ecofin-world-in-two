import { createServerFn } from "@tanstack/react-start";
import { XMLParser } from "fast-xml-parser";
import { z } from "zod";
import { forceRefresh, getSnapshot, type Snapshot } from "./news/ingest.server";
import { dedupeAndSort, itemsFromFeed, normalizeTitle } from "./news/normalize";
import { isCategory, type FeedSource } from "./news/sources";
import type { NewsMeta } from "./news/types";

const meta = (s: Snapshot): NewsMeta => ({
  checkedAt: s.checkedAt,
  okSources: s.sources.filter((x) => x.ok).length,
  totalSources: s.sources.length,
});

const searchParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  trimValues: true,
});

// Small bounded cache: repeat searches are fast and do not hit the publisher on every visit.
const searchCache = new Map<string, { expiresAt: number; items: Awaited<ReturnType<typeof fetchNewsSearch>> }>();
const SEARCH_CACHE_MS = 3 * 60 * 1000;
const SEARCH_TIMEOUT_MS = 8000;

async function fetchNewsSearch(q: string) {
  const feeds: FeedSource[] = [
    {
      id: "google-news-en-search",
      publisher: "News search",
      section: "Search",
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`,
      category: "world",
      lang: "en",
    },
    {
      id: "google-news-vi-search",
      publisher: "News search",
      section: "Tìm kiếm",
      url: `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=vi&gl=VN&ceid=VN:vi`,
      category: "world",
      lang: "vi",
    },
  ];

  const results = await Promise.all(
    feeds.map(async (feed) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), SEARCH_TIMEOUT_MS);
      try {
        const response = await fetch(feed.url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "EcoFin/1.0 (news reader; links to original articles)",
            Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
          },
        });
        if (!response.ok) throw new Error(`News search HTTP ${response.status}`);
        const xml = await response.text();
        const parsed = searchParser.parse(xml) as Record<string, unknown>;
        return itemsFromFeed(parsed, feed, 30);
      } catch (error) {
        console.error("[news-search] provider failed:", error);
        return [];
      } finally {
        clearTimeout(timer);
      }
    }),
  );

  return dedupeAndSort(results.flat());
}

async function getExternalSearch(q: string) {
  const key = normalizeTitle(q);
  const cached = searchCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.items;

  const items = await fetchNewsSearch(q);
  searchCache.set(key, { items, expiresAt: Date.now() + SEARCH_CACHE_MS });
  if (searchCache.size > 40) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  return items;
}

export const getNews = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        category: z.string().optional(),
        q: z.string().max(200).optional(),
        limit: z.number().int().min(1).max(120).optional(),
        offset: z.number().int().min(0).max(50000).optional(),
      })
      .parse(d ?? {}),
  )
  .handler(async ({ data }) => {
    const s = await getSnapshot();
    let localItems = s.items;
    if (data.category && isCategory(data.category))
      localItems = localItems.filter((i) => i.category === data.category);

    const rawQuery = data.q?.trim() ?? "";
    const q = normalizeTitle(rawQuery);
    let items = localItems;
    if (q) {
      const terms = q.split(" ").filter(Boolean);
      localItems = localItems.filter((i) => {
        const hay = normalizeTitle(`${i.title} ${i.description ?? ""} ${i.content ?? ""} ${i.source}`);
        return terms.every((term) => hay.includes(term));
      });

      // Search the wider news web as well as EcoFin's curated RSS snapshot.
      // If the external provider is temporarily unavailable, local results still work.
      const externalItems = await getExternalSearch(rawQuery);
      items = dedupeAndSort([...externalItems, ...localItems]);
    }

    const offset = data.offset ?? 0;
    const limit = data.limit ?? 60;
    return { items: items.slice(offset, offset + limit), total: items.length, meta: meta(s) };
  });

export const getStory = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ id: z.string().min(1).max(40) }).parse(d))
  .handler(async ({ data }) => {
    const s = await getSnapshot();
    const item = s.items.find((i) => i.id === data.id) ?? null;
    const related = item
      ? s.items.filter((i) => i.category === item.category && i.id !== item.id).slice(0, 6)
      : [];
    return { item, related, meta: meta(s) };
  });

export const getSources = createServerFn({ method: "GET" }).handler(async () => {
  const s = await getSnapshot();
  return { sources: s.sources, meta: meta(s) };
});

export const refreshNews = createServerFn({ method: "POST" }).handler(async () => {
  const { snapshot, refreshed } = await forceRefresh();
  return { refreshed, meta: meta(snapshot) };
});
