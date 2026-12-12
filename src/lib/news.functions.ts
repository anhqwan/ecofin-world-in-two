import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { forceRefresh, getSnapshot, type Snapshot } from "./news/ingest.server";
import { normalizeTitle } from "./news/normalize";
import { isCategory } from "./news/sources";
import type { NewsMeta } from "./news/types";

const meta = (s: Snapshot): NewsMeta => ({
  checkedAt: s.checkedAt,
  okSources: s.sources.filter((x) => x.ok).length,
  totalSources: s.sources.length,
});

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

      // Search only EcoFin's approved publisher feeds. Never inject open-web results
      // into the editorial feed: broad Google News queries admit unrelated advertorials.
      items = localItems;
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
