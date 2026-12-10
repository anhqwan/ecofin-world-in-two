import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bookmarkSnapshot } from "@/lib/bookmarks";
import {
  completePendingBookmark, parsePendingBookmark, PENDING_BOOKMARK_KEY,
  PENDING_BOOKMARK_TTL, readPendingBookmark, safeBookmarkReturnPath,
  storePendingBookmark, type PendingBookmark,
} from "@/lib/pending-bookmark";

const snapshot = bookmarkSnapshot({
  id: "publisher-story", title: "Publisher headline", source: "BBC News",
  sourceId: "bbc-business", url: "https://example.org/report", category: "world",
  publishedAt: "2026-12-08T00:00:00Z",
});
const intent = (id = "11111111-1111-4111-8111-111111111111"): PendingBookmark => ({
  version: 1, id, createdAt: Date.now(), returnPath: "/story/publisher-story", snapshot,
});
beforeEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.stubGlobal("crypto", { randomUUID: () => "55555555-5555-4555-8555-555555555555" });
});
afterEach(() => vi.unstubAllGlobals());

describe("Pending bookmark validation and bounded storage", () => {
  it("round-trips only the validated minimal snapshot and internal path", () => {
    expect(storePendingBookmark(snapshot, "/story/publisher-story?view=reader#article")).toBe(true);
    expect(readPendingBookmark()).toMatchObject({ version: 1, snapshot, returnPath: "/story/publisher-story?view=reader#article" });
    expect(readPendingBookmark()?.snapshot).not.toHaveProperty("user_id");
  });
  it("rejects malformed, oversized, expired, future, wrong-version and owner-injected JSON", () => {
    const now = Date.now();
    for (const raw of [
      "{", "x".repeat(32_769),
      JSON.stringify({ ...intent(), createdAt: now - PENDING_BOOKMARK_TTL }),
      JSON.stringify({ ...intent(), createdAt: now + 1 }),
      JSON.stringify({ ...intent(), version: 2 }),
      JSON.stringify({ ...intent(), snapshot: { ...snapshot, user_id: "attacker" } }),
      JSON.stringify({ ...intent(), user_id: "attacker" }),
      JSON.stringify({ ...intent(), snapshot: { ...snapshot, original_url: "javascript:alert(1)" } }),
    ]) expect(parsePendingBookmark(raw, window.location.origin, now)).toBeNull();
  });
  it.each([
    "//evil.example/path", "https://evil.example/path", "\\evil.example/path",
    "/\\evil.example/path", "/%5cevil.example/path", "/%2f%2fevil.example/path",
    "/auth", "/auth?next=/story/a", "/%61uth", "/story/../auth", "/auth/callback",
    "/%252f%252fevil.example/path", "/story/\ninvalid", "javascript:alert(1)",
  ])("falls back home for unsafe destination %s without discarding the Save", (path) => {
    expect(safeBookmarkReturnPath(path, window.location.origin)).toBe("/");
    expect(parsePendingBookmark(JSON.stringify({ ...intent(), returnPath: path }), window.location.origin)?.returnPath).toBe("/");
  });
  it("treats unavailable storage as no intent, without throwing", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Blocked"); });
    expect(readPendingBookmark()).toBeNull();
    expect(storePendingBookmark(snapshot, "/story/a")).toBe(false);
  });
  it("leaves a newly stored intent untouched when an older request is pending", async () => {
    window.localStorage.setItem(PENDING_BOOKMARK_KEY, JSON.stringify(intent()));
    const save = vi.fn().mockResolvedValue(undefined);
    await completePendingBookmark(intent("22222222-2222-4222-8222-222222222222"), "reader-a", save);
    expect(readPendingBookmark()?.id).toBe("11111111-1111-4111-8111-111111111111");
  });
});

describe("Shared pending requests", () => {
  it("shares an in-flight request across remounts and rejects another owner", async () => {
    const pending = intent("33333333-3333-4333-8333-333333333333");
    const save = vi.fn().mockResolvedValue(undefined);
    const first = completePendingBookmark(pending, "reader-a", save);
    expect(completePendingBookmark(pending, "reader-a", save)).toBe(first);
    await expect(completePendingBookmark(pending, "reader-b", save)).rejects.toThrow("Reader changed");
    await first;
    expect(save).toHaveBeenCalledExactlyOnceWith(snapshot);
  });
  it("does not automatically repeat a failed request; explicit retry can complete it", async () => {
    const pending = intent("44444444-4444-4444-8444-444444444444");
    const save = vi.fn().mockRejectedValueOnce(new Error("Offline")).mockResolvedValue(undefined);
    await expect(completePendingBookmark(pending, "reader-a", save)).rejects.toThrow("Offline");
    await expect(completePendingBookmark(pending, "reader-a", save)).rejects.toThrow("Offline");
    expect(save).toHaveBeenCalledOnce();
    await completePendingBookmark(pending, "reader-a", save, true);
    expect(save).toHaveBeenCalledTimes(2);
  });
});