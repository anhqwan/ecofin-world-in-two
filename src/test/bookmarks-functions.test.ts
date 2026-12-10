import { beforeEach, describe, expect, it, vi } from "vitest";
import { bookmarkSnapshot } from "@/lib/bookmarks";

const mocks = vi.hoisted(() => {
  const eq = vi.fn();
  const order = vi.fn();
  const select = vi.fn();
  const insert = vi.fn();
  const remove = vi.fn();
  const from = vi.fn();
  return {
    eq,
    order,
    select,
    insert,
    remove,
    from,
    header: vi.fn(),
    authenticated: true,
    userId: "11111111-1111-4111-8111-111111111111",
    guard: Symbol("auth"),
  };
});
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: mocks.guard }));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: mocks.header }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let guarded = false;
    let validate = (input: unknown) => input;
    const builder = {
      middleware: (guards: unknown[]) => {
        guarded = guards.includes(mocks.guard);
        return builder;
      },
      inputValidator: (validator: (input: unknown) => unknown) => {
        validate = validator;
        return builder;
      },
      handler:
        (
          handler: (input: {
            data: unknown;
            context: { userId: string; supabase: { from: typeof mocks.from } };
          }) => unknown,
        ) =>
        async (input?: { data: unknown }) => {
          if (!guarded || !mocks.authenticated) throw new Error("Unauthorized");
          return handler({
            data: validate(input?.data),
            context: { userId: mocks.userId, supabase: { from: mocks.from } },
          });
        },
    };
    return builder;
  },
}));
import { listBookmarks, removeBookmark, saveBookmark } from "@/lib/bookmarks.functions";

const snapshot = bookmarkSnapshot({
  id: "publisher-id",
  title: "Publisher headline",
  source: "BBC News",
  sourceId: "bbc-business",
  url: "https://example.org/article?utm_source=rss",
  category: "world",
  publishedAt: "2026-12-08T00:00:00Z",
});
beforeEach(() => {
  vi.clearAllMocks();
  mocks.authenticated = true;
  const builder = {
    select: mocks.select,
    insert: mocks.insert,
    delete: mocks.remove,
    eq: mocks.eq,
    order: mocks.order,
  };
  mocks.from.mockReturnValue(builder);
  mocks.select.mockReturnValue(builder);
  mocks.remove.mockReturnValue(builder);
  mocks.eq.mockReturnValue(builder);
  mocks.order.mockResolvedValue({ data: [], error: null });
  mocks.insert.mockResolvedValue({ error: null });
});
describe("Bookmark authenticated server operations (mocked auth/database)", () => {
  it("requires the auth middleware on all three operations", async () => {
    mocks.authenticated = false;
    await expect(listBookmarks()).rejects.toThrow("Unauthorized");
    await expect(saveBookmark({ data: snapshot })).rejects.toThrow("Unauthorized");
    await expect(removeBookmark({ data: { url: snapshot.original_url } })).rejects.toThrow(
      "Unauthorized",
    );
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("projects owner-scoped snapshots and forbids shared caching", async () => {
    mocks.order.mockResolvedValue({
      data: [
        {
          ...snapshot,
          canonical_url: "https://example.org/article",
          saved_at: "2026-12-08T01:00:00Z",
        },
      ],
      error: null,
    });
    const rows = await listBookmarks();
    expect(rows[0]?.headline).toBe("Publisher headline");
    expect(mocks.eq).toHaveBeenCalledWith("user_id", mocks.userId);
    expect(mocks.header).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });
  it("binds insert ownership and treats unique conflicts as idempotent saves", async () => {
    mocks.insert.mockResolvedValue({ error: { code: "23505" } });
    await expect(saveBookmark({ data: snapshot })).resolves.toEqual({
      canonical_url: "https://example.org/article",
    });
    expect(mocks.insert).toHaveBeenCalledWith({
      ...snapshot,
      user_id: mocks.userId,
      canonical_url: "https://example.org/article",
    });
  });
  it("does not swallow unrelated database errors", async () => {
    mocks.insert.mockResolvedValue({ error: { code: "42501" } });
    await expect(saveBookmark({ data: snapshot })).rejects.toThrow("Unable to save bookmark");
  });
  it("rejects client ownership injection before database access", async () => {
    await expect(
      saveBookmark({ data: { ...snapshot, user_id: "other-reader" } }),
    ).rejects.toThrow();
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("scopes deletion to both authenticated owner and canonical article", async () => {
    mocks.eq.mockReturnValueOnce({ eq: mocks.eq }).mockResolvedValueOnce({ error: null });
    await removeBookmark({ data: { url: snapshot.original_url } });
    expect(mocks.eq).toHaveBeenNthCalledWith(1, "user_id", mocks.userId);
    expect(mocks.eq).toHaveBeenNthCalledWith(2, "canonical_url", "https://example.org/article");
  });
});