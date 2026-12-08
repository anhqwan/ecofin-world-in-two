import { z } from "zod";
import { canonicalUrl } from "@/lib/news/normalize";
import type { NewsItem } from "@/lib/news/types";
import { FEEDS } from "@/lib/news/sources";
import { classifiedStory } from "@/lib/news/classification";

const webUrl = z
  .string()
  .trim()
  .max(4096)
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
    } catch {
      return false;
    }
  });
const imageUrl = webUrl.refine((value) => value.startsWith("https://"));
export const bookmarkSchema = z
  .object({
    story_id: z.string().min(1).max(128),
    headline: z.string().trim().min(1).max(2000),
    publisher: z.string().trim().min(1).max(200),
    source_id: z.string().min(1).max(100),
    original_url: webUrl,
    image_url: imageUrl.nullable(),
    image_original_url: imageUrl.nullable(),
    category: z.enum(["vietnam", "world", "economy", "finance", "markets"]),
    language: z.enum(["vi", "en"]),
    published_at: z.string().datetime({ offset: true }),
  })
  .strict();
export type BookmarkSnapshot = z.infer<typeof bookmarkSchema>;

/** Canonical publisher URL, not a mutable headline or a short hash, is the unique key. */
export function bookmarkIdentity(raw: string): string {
  webUrl.parse(raw);
  const canonical = canonicalUrl(raw);
  if (!canonical) throw new Error("Invalid article URL");
  const url = new URL(canonical);
  url.searchParams.sort();
  return url.toString();
}

export function bookmarkSnapshot(item: NewsItem): BookmarkSnapshot {
  return bookmarkSchema.parse({
    story_id: item.id,
    headline: item.title,
    publisher: item.source,
    source_id: item.sourceId,
    original_url: item.url,
    image_url: item.image ?? null,
    image_original_url: item.imageOriginal ?? null,
    category: classifiedStory(item).category,
    language: FEEDS.find((feed) => feed.id === item.sourceId)?.lang ?? "vi",
    published_at: item.publishedAt,
  });
}

/** Ownership can only come from the validated server context, never the submitted snapshot. */
export function ownedBookmark(userId: string, input: unknown) {
  const owner = z.string().uuid().parse(userId);
  const snapshot = bookmarkSchema.parse(input);
  return { ...snapshot, user_id: owner, canonical_url: bookmarkIdentity(snapshot.original_url) };
}

export function bookmarkStory(snapshot: BookmarkSnapshot): NewsItem {
  return classifiedStory({
    id: snapshot.story_id,
    title: snapshot.headline,
    source: snapshot.publisher,
    sourceId: snapshot.source_id,
    url: snapshot.original_url,
    category: snapshot.category,
    publishedAt: snapshot.published_at,
    ...(snapshot.image_url ? { image: snapshot.image_url } : {}),
    ...(snapshot.image_original_url ? { imageOriginal: snapshot.image_original_url } : {}),
  });
}