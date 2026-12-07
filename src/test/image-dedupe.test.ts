import { describe, expect, it } from "vitest";
import { dedupeImages, normalizeImageKey } from "@/lib/imageDedupe";
import type { NewsItem } from "@/lib/news/types";

function story(id: string, image?: string): NewsItem {
  return {
    id,
    title: id,
    url: `https://example.com/${id}`,
    source: "CafeF",
    sourceId: "cafef-vi-mo",
    category: "economy",
    publishedAt: "2026-12-07T01:00:00.000Z",
    ...(image ? { image } : {}),
  };
}

describe("display-order image deduplication", () => {
  it("normalizes verified publisher resize segments", () => {
    expect(normalizeImageKey("https://cdn.example.com/zoom/600_315/photo.jpg")).toBe(
      normalizeImageKey("https://cdn.example.com/thumb_w/1200/photo.jpg"),
    );
    expect(normalizeImageKey("https://ichef.bbci.co.uk/ace/standard/240/photo.jpg")).toBe(
      normalizeImageKey("https://ichef.bbci.co.uk/ace/standard/976/photo.jpg"),
    );
    expect(normalizeImageKey("https://cdn.example.com/w600/photo.jpg")).toBe(
      normalizeImageKey("https://cdn.example.com/w1200/photo.jpg"),
    );
  });

  it("keeps the prominent display-order story and removes the later duplicate", () => {
    const image = "https://cdn.example.com/zoom/600_315/photo.jpg";
    const result = dedupeImages([story("lead", image), story("later", image)]);
    expect(result[0]?.image).toBe(image);
    expect(result[1]?.image).toBeUndefined();
  });

  it("drops generic source artwork reused by three stories", () => {
    const image = "https://cdn.example.com/generic-source-image.jpg";
    const result = dedupeImages([story("one", image), story("two", image), story("three", image)]);
    expect(result.every((item) => item.image === undefined)).toBe(true);
  });
});
