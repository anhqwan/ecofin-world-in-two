import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  feeds: [
    {
      id: "test-feed",
      publisher: "Test Publisher",
      section: "Economy",
      url: "https://publisher.example/feed.xml",
      category: "economy" as const,
      lang: "en" as const,
    },
  ],
  fetch: vi.fn(),
}));

vi.mock("@/lib/news/sources", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/news/sources")>();
  return { ...actual, FEEDS: mocks.feeds };
});

const START = "2026-12-09T00:00:00.000Z";
const COMPLETED = "2026-12-09T00:00:05.000Z";
const RSS = `<?xml version="1.0"?><rss><channel>
  <item>
    <title>Retained publisher story</title>
    <link>https://publisher.example/story</link>
    <pubDate>Tue, 08 Dec 2026 08:00:00 +0000</pubDate>
  </item>
</channel></rss>`;

const successResponse = () =>
  ({
    ok: true,
    status: 200,
    text: async () => RSS,
  }) as Response;

async function loadIngest() {
  return import("@/lib/news/ingest.server");
}

describe("RSS snapshot freshness", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(START);
    mocks.fetch.mockReset();
    vi.stubGlobal("fetch", mocks.fetch);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("records check completion and retains the previous success and stories on failure", async () => {
    mocks.fetch.mockImplementationOnce(async () => {
      vi.setSystemTime(COMPLETED);
      return successResponse();
    });
    const { getSnapshot } = await loadIngest();

    const first = await getSnapshot();
    expect(first.checkedAt).toBe(COMPLETED);
    expect(first.sources[0]).toMatchObject({
      ok: true,
      itemCount: 1,
      lastSuccessAt: COMPLETED,
      latestPublishedAt: "2026-12-08T08:00:00.000Z",
    });

    const failedAt = "2026-12-09T00:31:05.000Z";
    vi.setSystemTime(failedAt);
    mocks.fetch.mockImplementationOnce(async () => {
      throw new Error("HTTP 503 with private upstream detail");
    });
    const failed = await getSnapshot();

    expect(failed.checkedAt).toBe(failedAt);
    expect(failed.items).toEqual(first.items);
    expect(failed.sources[0]).toMatchObject({
      ok: false,
      itemCount: 1,
      lastSuccessAt: COMPLETED,
      latestPublishedAt: "2026-12-08T08:00:00.000Z",
    });
    expect(failed.sources[0]?.error).toBeUndefined();
  });

  it("applies the 60-second manual cooldown to an empty snapshot", async () => {
    mocks.fetch.mockRejectedValue(new Error("Publisher unavailable"));
    const { getSnapshot, forceRefresh } = await loadIngest();

    const empty = await getSnapshot();
    expect(empty.items).toHaveLength(0);
    expect(empty.sources[0]?.ok).toBe(false);

    expect(await forceRefresh()).toEqual({ snapshot: empty, refreshed: false });
    expect(mocks.fetch).toHaveBeenCalledTimes(1);

    vi.setSystemTime("2026-12-09T00:00:59.999Z");
    expect((await forceRefresh()).refreshed).toBe(false);
    expect(mocks.fetch).toHaveBeenCalledTimes(1);

    vi.setSystemTime("2026-12-09T00:01:00.000Z");
    expect((await forceRefresh()).refreshed).toBe(true);
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps the existing manual cooldown for a populated snapshot", async () => {
    mocks.fetch.mockResolvedValue(successResponse());
    const { getSnapshot, forceRefresh } = await loadIngest();

    const populated = await getSnapshot();
    expect(populated.items).toHaveLength(1);

    vi.setSystemTime("2026-12-09T00:00:59.999Z");
    expect(await forceRefresh()).toEqual({ snapshot: populated, refreshed: false });
    expect(mocks.fetch).toHaveBeenCalledTimes(1);

    vi.setSystemTime("2026-12-09T00:01:00.000Z");
    expect((await forceRefresh()).refreshed).toBe(true);
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
  });
});