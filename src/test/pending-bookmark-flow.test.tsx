import { StrictMode, type ComponentType, type ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/lib/i18n/en";
import { bookmarkSnapshot } from "@/lib/bookmarks";
import { PENDING_BOOKMARK_KEY, readPendingBookmark } from "@/lib/pending-bookmark";

const mocks = vi.hoisted(() => ({
  save: vi.fn(), remove: vi.fn(), navigate: vi.fn(), toast: vi.fn(),
  reader: { user: null as { id: string; email: string } | null, ready: true, authError: false,
    signOut: vi.fn(), bookmarks: { data: [], isPending: false, isError: false } },
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: ComponentType }) => options,
  useNavigate: () => mocks.navigate,
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("@/lib/bookmarks.functions", () => ({ saveBookmark: mocks.save, removeBookmark: mocks.remove }));
vi.mock("@/lib/i18n/context", () => ({ useLang: () => ({ t: en, lang: "en" }), getSourceLang: () => "en" }));
vi.mock("@/lib/i18n/lang.functions", () => ({ getLangPreference: vi.fn() }));
vi.mock("@/lib/reader", () => ({ useReader: () => mocks.reader }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signInWithOtp: vi.fn() } } }));
vi.mock("sonner", () => ({ toast: { error: mocks.toast, success: mocks.toast } }));
import { SaveStory } from "@/components/news/SaveStory";
import { Route } from "@/routes/auth";

const Account = (Route as unknown as { component: ComponentType }).component;
const item = { id: "publisher-story", title: "Publisher headline", source: "BBC News",
  sourceId: "bbc-business", url: "https://example.org/report", category: "world" as const,
  publishedAt: "2026-12-08T00:00:00Z" };
let sequence = 0;
function pending(path = "/story/publisher-story") {
  sequence++;
  window.localStorage.setItem(PENDING_BOOKMARK_KEY, JSON.stringify({
    version: 1, id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(sequence).padStart(12, "0")}`,
    createdAt: Date.now(), returnPath: path, snapshot: bookmarkSnapshot(item),
  }));
}
function mount(children: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { client, ...render(<StrictMode><QueryClientProvider client={client}>{children}</QueryClientProvider></StrictMode>) };
}
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("crypto", { randomUUID: () => "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" });
  window.localStorage.clear();
  mocks.reader.user = null;
  mocks.reader.ready = true;
  mocks.reader.authError = false;
  mocks.save.mockResolvedValue({ canonical_url: item.url });
  mocks.navigate.mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("Signed-out Save through authenticated return (mocked services)", () => {
  it("stores the snapshot and current internal path before showing sign-in", () => {
    mount(<SaveStory item={item} />);
    fireEvent.click(screen.getByRole("button", { name: "Save article" }));
    expect(readPendingBookmark()).toMatchObject({ snapshot: bookmarkSnapshot(item),
      returnPath: `${window.location.pathname}${window.location.search}${window.location.hash}` });
    expect(screen.getByRole("link", { name: "Sign in to save articles" })).toHaveAttribute("href", "/auth");
    expect(mocks.save).not.toHaveBeenCalled();
  });
  it("saves once after validated sign-in, clears only after success, and returns internally", async () => {
    pending();
    mocks.reader.user = { id: "reader-a", email: "a@example.org" };
    const { client } = mount(<Account />);
    const invalidate = vi.spyOn(client, "invalidateQueries");
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ href: "/story/publisher-story", replace: true }));
    expect(mocks.save).toHaveBeenCalledExactlyOnceWith({ data: bookmarkSnapshot(item) });
    expect(readPendingBookmark()).toBeNull();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["bookmarks", "reader-a"] });
  });
  it("retains failed intent across a remount, with an explicit retry", async () => {
    pending();
    mocks.reader.user = { id: "reader-a", email: "a@example.org" };
    mocks.save.mockRejectedValueOnce(new Error("Offline"));
    const first = mount(<Account />);
    expect(await screen.findByRole("alert")).toHaveTextContent(en.reader.pendingSaveError);
    expect(readPendingBookmark()).not.toBeNull();
    expect(mocks.navigate).not.toHaveBeenCalled();
    first.unmount();
    mount(<Account />);
    await screen.findByRole("alert");
    expect(mocks.save).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledOnce());
    expect(mocks.save).toHaveBeenCalledTimes(2);
    expect(readPendingBookmark()).toBeNull();
  });
  it("saves but falls back home for a forged external return path", async () => {
    pending("//evil.example/path");
    mocks.reader.user = { id: "reader-a", email: "a@example.org" };
    mount(<Account />);
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith({ href: "/", replace: true }));
  });
  it("does not save or claim completion without local intent on another device", async () => {
    mocks.reader.user = { id: "reader-a", email: "a@example.org" };
    mount(<Account />);
    await act(async () => {});
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    expect(mocks.save).not.toHaveBeenCalled();
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("does not save while reader validation is incomplete", async () => {
    pending();
    mocks.reader.user = { id: "reader-a", email: "a@example.org" };
    mocks.reader.ready = false;
    mount(<Account />);
    await act(async () => {});
    expect(mocks.save).not.toHaveBeenCalled();
    expect(readPendingBookmark()).not.toBeNull();
  });
  it("does not navigate or invalidate another account when identity changes during the request", async () => {
    pending();
    let resolve: () => void = () => {};
    mocks.save.mockImplementation(() => new Promise<void>((done) => { resolve = done; }));
    mocks.reader.user = { id: "reader-a", email: "a@example.org" };
    const view = mount(<Account />);
    await waitFor(() => expect(mocks.save).toHaveBeenCalledOnce());
    const invalidate = vi.spyOn(view.client, "invalidateQueries");
    mocks.reader.user = { id: "reader-b", email: "b@example.org" };
    view.rerender(<QueryClientProvider client={view.client}><Account /></QueryClientProvider>);
    await act(async () => { resolve(); });
    expect(mocks.save).toHaveBeenCalledOnce();
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
    expect(readPendingBookmark()).not.toBeNull();
  });
});