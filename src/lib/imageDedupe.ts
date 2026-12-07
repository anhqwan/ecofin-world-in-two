import type { NewsItem } from "@/lib/news/types";

const SIZE_SEGMENTS = /\/(?:zoom\/\d+_\d+|thumb_w\/\d+|ace\/standard\/\d+|w\d+)(?=\/)/gi;

/** Match the same publisher picture even when a feed supplies different resized URLs. */
export function normalizeImageKey(raw: string): string {
  try {
    const url = new URL(raw);
    url.hostname = url.hostname.toLowerCase();
    url.pathname = url.pathname.replace(SIZE_SEGMENTS, "");
    return url.toString();
  } catch {
    return raw.replace(SIZE_SEGMENTS, "");
  }
}

const itemImageKey = (item: NewsItem) =>
  item.image ? normalizeImageKey(item.imageOriginal ?? item.image) : null;

/**
 * Remove generic source artwork and repeated pictures in display order.
 * Generic detection uses the whole snapshot; the first prominent story keeps a unique image.
 */
export function dedupeImages(
  items: NewsItem[],
  seen = new Set<string>(),
  snapshot: NewsItem[] = items,
): NewsItem[] {
  const usage = new Map<string, number>();
  for (const item of snapshot) {
    const key = itemImageKey(item);
    if (!key) continue;
    const sourceKey = `${item.sourceId}\n${key}`;
    usage.set(sourceKey, (usage.get(sourceKey) ?? 0) + 1);
  }

  const normalizedSeen = new Set([...seen].map(normalizeImageKey));
  return items.map((item) => {
    const key = itemImageKey(item);
    if (!key) return item;
    const generic = (usage.get(`${item.sourceId}\n${key}`) ?? 0) >= 3;
    if (generic || normalizedSeen.has(key)) {
      const { image: _image, imageOriginal: _imageOriginal, ...withoutImage } = item;
      return withoutImage;
    }
    normalizedSeen.add(key);
    seen.add(item.image as string);
    return item;
  });
}
