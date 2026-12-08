import { describe, expect, it } from "vitest";
import {
  bookmarkIdentity,
  bookmarkSchema,
  bookmarkSnapshot,
  bookmarkStory,
  ownedBookmark,
} from "@/lib/bookmarks";
import { dedupeImages } from "@/lib/imageDedupe";
import type { NewsItem } from "@/lib/news/types";

const item: NewsItem = {
  id: "real-story-id",
  title: "Publisher headline",
  source: "BBC News",
  sourceId: "bbc-business",
  url: "https://example.org/report?a=1&b=2",
  category: "world",
  publishedAt: "2026-12-08T00:00:00Z",
  image: "https://example.org/photo.jpg",
};
const userId = "11111111-1111-4111-8111-111111111111";
describe("Bookmark identity and snapshot validation", () => {
  it("deduplicates tracking, fragments, host case, and query ordering", () => {
    expect(bookmarkIdentity("https://EXAMPLE.org/report?b=2&utm_source=rss&a=1#reader")).toBe(
      "https://example.org/report?a=1&b=2",
    );
  });
  it("does not merge distinct publisher URLs", () => {
    expect(bookmarkIdentity(item.url)).not.toBe(
      bookmarkIdentity("https://example.org/report?a=2&b=2"),
    );
  });
  it.each(["javascript:alert(1)", "https://name:password@example.org/report", "not a url"])(
    "rejects unsafe URL %s",
    (url) => {
      expect(() => bookmarkIdentity(url)).toThrow();
    },
  );
  it("keeps original headline, story ID, image, publisher language and time after feed expiry", () => {
    const snapshot = bookmarkSnapshot(item);
    expect(snapshot.language).toBe("en");
    expect(bookmarkStory(snapshot)).toMatchObject(item);
  });
  it("binds ownership to the validated server identity", () => {
    expect(ownedBookmark(userId, bookmarkSnapshot(item)).user_id).toBe(userId);
    expect(() => ownedBookmark("", bookmarkSnapshot(item))).toThrow();
    expect(() =>
      ownedBookmark(userId, {
        ...bookmarkSnapshot(item),
        user_id: "22222222-2222-4222-8222-222222222222",
      }),
    ).toThrow();
  });
  it("rejects invalid category, date, oversized headline and insecure image", () => {
    for (const change of [
      { category: "unknown" },
      { published_at: "tomorrow" },
      { headline: "x".repeat(2001) },
      { image_url: "http://example.org/a.jpg" },
    ]) {
      expect(bookmarkSchema.safeParse({ ...bookmarkSnapshot(item), ...change }).success).toBe(
        false,
      );
    }
  });
  it("preserves snapshot order while removing repeated images", () => {
    const snapshots = [
      bookmarkSnapshot(item),
      bookmarkSnapshot({
        ...item,
        id: "second",
        url: "https://example.org/second",
        title: "Second headline",
      }),
    ];
    const display = dedupeImages(snapshots.map(bookmarkStory));
    expect(display.map((story) => story.id)).toEqual(["real-story-id", "second"]);
    expect(display[0]?.image).toBe(item.image);
    expect(display[1]?.image).toBeUndefined();
  });
});