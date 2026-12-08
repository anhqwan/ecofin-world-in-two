import { XMLParser } from "fast-xml-parser";
import { CACHE_TTL_MS, FEEDS, MANUAL_REFRESH_GAP_MS, type FeedSource } from "./sources";
import { dedupeAndSort, itemsFromFeed } from "./normalize";
import { classifiedStory } from "./classification";
import type { NewsItem, SourceStatus } from "./types";

export interface Snapshot {
  items: NewsItem[];
  sources: SourceStatus[];
  checkedAt: string;
}

// One bounded snapshot per server instance (replaced wholesale, never grows).
// Instances can be recycled at any time; a cold instance simply fetches again.
let snapshot: Snapshot | null = null;
let inflight: Promise<Snapshot> | null = null;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  trimValues: true,
});
const TIMEOUT_MS = 7000;
const CONCURRENCY = 5; // stays under the runtime's limit on simultaneous outbound requests
const HOST_GAP_MS = 250; // avoids tripping per-host burst limits (e.g. cafef.vn)

async function fetchFeed(feed: FeedSource): Promise<NewsItem[]> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(feed.url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "EcoFin/1.0 (news reader; links to original articles)",
        Accept:
          "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const doc = parser.parse(xml) as Record<string, unknown>;
    const items = itemsFromFeed(doc, feed);
    if (items.length === 0) throw new Error("Feed returned no usable items");
    return items;
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") throw new Error("Timed out");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchAllFeeds(feeds: readonly FeedSource[]): Promise<PromiseSettledResult<NewsItem[]>[]> {
  const results: PromiseSettledResult<NewsItem[]>[] = new Array(feeds.length);
  const byHost = new Map<string, number[]>();
  feeds.forEach((f, i) => {
    const host = new URL(f.url).hostname;
    const bucket = byHost.get(host) ?? [];
    bucket.push(i);
    byHost.set(host, bucket);
  });
  const queues = [...byHost.values()];
  let next = 0;
  const worker = async () => {
    while (next < queues.length) {
      const indices = queues[next++];
      if (!indices) continue;
      for (let k = 0; k < indices.length; k++) {
        const i = indices[k];
        if (i === undefined) continue;
        const feed = feeds[i];
        if (!feed) continue;
        if (k > 0) await sleep(HOST_GAP_MS);
        try {
          results[i] = { status: "fulfilled", value: await fetchFeed(feed) };
        } catch (reason) {
          results[i] = { status: "rejected", reason };
        }
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queues.length) }, worker));
  return results;
}

async function buildSnapshot(prev: Snapshot | null): Promise<Snapshot> {
  const now = new Date().toISOString();
  const results = await fetchAllFeeds(FEEDS);
  const all: NewsItem[] = [];
  const sources: SourceStatus[] = FEEDS.map((feed, i) => {
    const r = results[i];
    const prevStatus = prev?.sources.find((s) => s.id === feed.id);
    const base = {
      id: feed.id,
      publisher: feed.publisher,
      section: feed.section,
      url: feed.url,
      category: feed.category,
    };
    if (r?.status === "fulfilled") {
      all.push(...r.value);
      const latest = r.value.reduce((m, it) => (it.publishedAt > m ? it.publishedAt : m), "");
      return {
        ...base,
        ok: true,
        itemCount: r.value.length,
        lastSuccessAt: now,
        ...(latest ? { latestPublishedAt: latest } : {}),
      };
    }
    // Keep that source's previously fetched stories (still real, still dated) until it recovers.
    const kept = prev?.items.filter((it) => it.sourceId === feed.id).map(classifiedStory) ?? [];
    all.push(...kept);
    const reason = r?.status === "rejected" ? r.reason : new Error("Unavailable");
    console.error(`[news] feed ${feed.id} failed:`, reason);
    const status: SourceStatus = {
      ...base,
      ok: false,
      itemCount: kept.length,
      error: reason instanceof Error ? reason.message : "Unavailable",
    };
    if (prevStatus?.lastSuccessAt) status.lastSuccessAt = prevStatus.lastSuccessAt;
    if (prevStatus?.latestPublishedAt) status.latestPublishedAt = prevStatus.latestPublishedAt;
    return status;
  });
  return { items: dedupeAndSort(all), sources, checkedAt: now };
}

function refresh(): Promise<Snapshot> {
  if (!inflight) {
    inflight = buildSnapshot(snapshot)
      .then((s) => (snapshot = s))
      .finally(() => (inflight = null));
  }
  return inflight;
}

export async function getSnapshot(): Promise<Snapshot> {
  if (!snapshot) return refresh();
  snapshot = { ...snapshot, items: snapshot.items.map(classifiedStory) };
  const age = Date.now() - Date.parse(snapshot.checkedAt);
  if (snapshot.items.length === 0 && age > 30 * 1000) return refresh();
  if (age > CACHE_TTL_MS) {
    // Serve the current copy now; refresh in the background unless it is very stale.
    if (age > CACHE_TTL_MS * 3) return refresh();
    void refresh().catch(() => undefined);
  }
  return snapshot;
}

export async function forceRefresh(): Promise<{ snapshot: Snapshot; refreshed: boolean }> {
  if (
    snapshot &&
    snapshot.items.length > 0 &&
    Date.now() - Date.parse(snapshot.checkedAt) < MANUAL_REFRESH_GAP_MS
  ) {
    return { snapshot, refreshed: false };
  }
  return { snapshot: await refresh(), refreshed: true };
}