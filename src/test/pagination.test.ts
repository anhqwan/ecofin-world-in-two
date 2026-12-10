import { describe, expect, it } from "vitest";
import {
  LATEST_PAGE_SIZE,
  nextLatestVisibleCount,
  nextPageOffset,
  uniquePageItems,
} from "@/lib/news/pagination";

describe("reader pagination", () => {
  it("advances and collapses the homepage stream at the existing page size", () => {
    expect(nextLatestVisibleCount(LATEST_PAGE_SIZE, 20)).toBe(16);
    expect(nextLatestVisibleCount(16, 20)).toBe(20);
    expect(nextLatestVisibleCount(20, 20)).toBe(LATEST_PAGE_SIZE);
  });

  it("deduplicates overlapping pages without changing their order", () => {
    const items = uniquePageItems([
      { items: [{ id: "a" }, { id: "b" }] },
      { items: [{ id: "b" }, { id: "c" }] },
    ]);
    expect(items.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("uses raw page lengths for offsets and stops at the reported total", () => {
    expect(nextPageOffset([{ items: [{ id: "a" }], total: 3 }])).toBe(1);
    expect(
      nextPageOffset([
        { items: [{ id: "a" }, { id: "b" }], total: 3 },
        { items: [{ id: "b" }, { id: "c" }], total: 3 },
      ]),
    ).toBeUndefined();
    expect(nextPageOffset([{ items: [], total: 3 }])).toBeUndefined();
  });
});