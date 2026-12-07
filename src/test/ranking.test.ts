import { describe, expect, it } from "vitest";
import { selectTopStories } from "@/lib/ranking";
import type { NewsItem } from "@/lib/news/types";

const BASE = Date.parse("2026-12-04T06:00:00Z");

function makeItem(overrides: Partial<NewsItem> & { id: string }): NewsItem {
  return {
    title: `Story ${overrides.id}`,
    url: `https://example.com/${overrides.id}`,
    source: "VnExpress",
    sourceId: "vnexpress-kinh-doanh",
    category: "vietnam",
    publishedAt: new Date(BASE - 10 * 60 * 1000).toISOString(),
    description: "Short excerpt from publisher feed.",
    image: `https://example.com/${overrides.id}.jpg`,
    ...overrides,
  };
}

describe("selectTopStories", () => {
  it("caps any single publisher to at most 2 stories in the top 7", () => {
    const items: NewsItem[] = [
      ...Array.from({ length: 8 }, (_, i) =>
        makeItem({
          id: `cafef-${i}`,
          source: "CafeF",
          sourceId: "cafef-chung-khoan",
          category: "markets",
          publishedAt: new Date(BASE - i * 60_000).toISOString(),
        }),
      ),
      makeItem({ id: "vne-1", source: "VnExpress", sourceId: "vnexpress-kinh-doanh" }),
      makeItem({ id: "tt-1", source: "Tuổi Trẻ", sourceId: "tuoitre-kinh-doanh" }),
      makeItem({ id: "bbc-1", source: "BBC News", sourceId: "bbc-business", category: "world" }),
      makeItem({ id: "cnbc-1", source: "CNBC", sourceId: "cnbc-finance", category: "finance" }),
      makeItem({
        id: "fed-1",
        source: "Federal Reserve",
        sourceId: "fed-press",
        category: "economy",
      }),
    ];

    const { top } = selectTopStories(items, BASE);
    expect(top).toHaveLength(7);
    expect(top.filter((item) => item.source === "CafeF")).toHaveLength(2);
  });

  it("orders equally composed stories by recency without language or region balancing", () => {
    const items = [
      makeItem({
        id: "older",
        source: "BBC News",
        sourceId: "bbc-business",
        category: "world",
        publishedAt: new Date(BASE - 120_000).toISOString(),
      }),
      makeItem({
        id: "newest",
        source: "VnExpress",
        sourceId: "vnexpress-kinh-doanh",
        publishedAt: new Date(BASE - 30_000).toISOString(),
      }),
      makeItem({
        id: "middle",
        source: "Tuổi Trẻ",
        sourceId: "tuoitre-kinh-doanh",
        publishedAt: new Date(BASE - 60_000).toISOString(),
      }),
    ];

    const { top } = selectTopStories(items, BASE);
    expect(top.map((item) => item.id)).toEqual(["newest", "middle", "older"]);
  });

  it("returns deterministic output for the same snapshot", () => {
    const items = ["one", "two", "three", "four"].map((id, index) =>
      makeItem({
        id,
        source: `Publisher ${id}`,
        sourceId: `source-${id}`,
        publishedAt: new Date(BASE - index * 60_000).toISOString(),
      }),
    );
    const first = selectTopStories(items, BASE);
    const second = selectTopStories(items, BASE);
    expect(second.top.map((item) => item.id)).toEqual(first.top.map((item) => item.id));
  });

  it("prefers a story with an image for the lead slot", () => {
    const noImg = makeItem({ id: "no-img", publishedAt: new Date(BASE - 30_000).toISOString() });
    delete noImg.image;
    const withImg = makeItem({
      id: "with-img",
      publishedAt: new Date(BASE - 600_000).toISOString(),
    });

    const { lead } = selectTopStories([noImg, withImg], BASE);
    expect(lead?.id).toBe("with-img");
  });

  it("handles empty input without throwing", () => {
    const result = selectTopStories([], BASE);
    expect(result.lead).toBeUndefined();
    expect(result.top).toEqual([]);
  });
});
