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
      makeItem({
        id: "vne-1",
        source: "VnExpress",
        sourceId: "vnexpress-kinh-doanh",
        category: "vietnam",
      }),
      makeItem({
        id: "tt-1",
        source: "Tuổi Trẻ",
        sourceId: "tuoitre-kinh-doanh",
        category: "vietnam",
      }),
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
    expect(top.length).toBe(7);
    const cafefCount = top.filter((i) => i.source === "CafeF").length;
    expect(cafefCount).toBeLessThanOrEqual(2);
  });

  it("alternates Vietnamese and English sources and guarantees both Vietnam and World", () => {
    const items: NewsItem[] = [
      makeItem({
        id: "vi-1",
        source: "VnExpress",
        sourceId: "vnexpress-kinh-doanh",
        category: "vietnam",
        publishedAt: new Date(BASE - 60_000).toISOString(),
      }),
      makeItem({
        id: "vi-2",
        source: "Tuổi Trẻ",
        sourceId: "tuoitre-kinh-doanh",
        category: "vietnam",
        publishedAt: new Date(BASE - 120_000).toISOString(),
      }),
      makeItem({
        id: "vi-3",
        source: "Thanh Niên",
        sourceId: "thanhnien-kinh-te",
        category: "vietnam",
        publishedAt: new Date(BASE - 180_000).toISOString(),
      }),
      makeItem({
        id: "vi-4",
        source: "VnEconomy",
        sourceId: "vneconomy-tai-chinh",
        category: "finance",
        publishedAt: new Date(BASE - 240_000).toISOString(),
      }),
      makeItem({
        id: "en-1",
        source: "BBC News",
        sourceId: "bbc-business",
        category: "world",
        publishedAt: new Date(BASE - 300_000).toISOString(),
      }),
      makeItem({
        id: "en-2",
        source: "CNBC",
        sourceId: "cnbc-finance",
        category: "finance",
        publishedAt: new Date(BASE - 360_000).toISOString(),
      }),
      makeItem({
        id: "en-3",
        source: "Federal Reserve",
        sourceId: "fed-press",
        category: "economy",
        publishedAt: new Date(BASE - 420_000).toISOString(),
      }),
    ];

    const { top, lead } = selectTopStories(items, BASE);
    expect(top.length).toBe(7);
    expect(lead?.id).toBe("vi-1");
    expect(top.some((i) => i.category === "vietnam")).toBe(true);
    expect(top.some((i) => i.category === "world")).toBe(true);
    const enCount = top.filter((i) =>
      ["bbc-business", "cnbc-finance", "fed-press"].includes(i.sourceId),
    ).length;
    expect(enCount).toBe(3);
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
    const res = selectTopStories([], BASE);
    expect(res.lead).toBeUndefined();
    expect(res.top).toEqual([]);
  });
});
