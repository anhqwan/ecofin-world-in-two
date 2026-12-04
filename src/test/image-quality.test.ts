import { describe, expect, it } from "vitest";
import { LEAD_IMAGE_MIN, chooseAdequateLead, imageMeetsSlot } from "@/lib/imageQuality";
import type { NewsItem } from "@/lib/news/types";

function item(id: string, image?: string): NewsItem {
  return {
    id,
    title: id,
    url: `https://example.com/${id}`,
    source: "Publisher",
    sourceId: "publisher",
    category: "vietnam",
    publishedAt: "2026-12-04T06:00:00Z",
    ...(image ? { image } : {}),
  };
}

describe("large-slot image quality", () => {
  it("rejects an image smaller than the 720 × 405 lead threshold", () => {
    expect(imageMeetsSlot({ width: 719, height: 405 }, LEAD_IMAGE_MIN)).toBe(false);
    expect(imageMeetsSlot({ width: 720, height: 404 }, LEAD_IMAGE_MIN)).toBe(false);
    expect(imageMeetsSlot({ width: 720, height: 405 }, LEAD_IMAGE_MIN)).toBe(true);
  });

  it("promotes the next ranked story with an adequate image", () => {
    const small = item("small", "https://example.com/small.jpg");
    const adequate = item("adequate", "https://example.com/adequate.jpg");
    const result = chooseAdequateLead([small, adequate], {
      "https://example.com/small.jpg": { width: 300, height: 168 },
      "https://example.com/adequate.jpg": { width: 1200, height: 675 },
    });
    expect(result?.id).toBe("adequate");
  });

  it("keeps the ranked lead while dimensions are unknown or no replacement fits", () => {
    const small = item("small", "https://example.com/small.jpg");
    const other = item("other", "https://example.com/other.jpg");
    expect(chooseAdequateLead([small, other], {})?.id).toBe("small");
    expect(
      chooseAdequateLead([small, other], {
        "https://example.com/small.jpg": { width: 300, height: 168 },
        "https://example.com/other.jpg": null,
      })?.id,
    ).toBe("small");
  });
});
