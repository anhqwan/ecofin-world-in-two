import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  signOut: vi.fn(),
  list: vi.fn(),
  navigate: vi.fn(),
  invalidate: vi.fn(),
  unsubscribe: vi.fn(),
  onChange: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getUser: mocks.getUser,
      signOut: mocks.signOut,
      onAuthStateChange: mocks.onChange,
    },
  },
}));
vi.mock("@/lib/bookmarks.functions", () => ({ listBookmarks: mocks.list }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => {
  const router = { invalidate: mocks.invalidate };
  return { useNavigate: () => mocks.navigate, useRouter: () => router };
});
import { ReaderProvider, useReader } from "@/lib/reader";

let listener: (event: string) => void = () => {};
beforeEach(() => {
  vi.clearAllMocks();
  mocks.onChange.mockImplementation((callback: typeof listener) => {
    listener = callback;
    return { data: { subscription: { unsubscribe: mocks.unsubscribe } } };
  });
  mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
  mocks.signOut.mockResolvedValue({ error: null });
  mocks.list.mockResolvedValue([]);
});
function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <ReaderProvider>{children}</ReaderProvider>
    </QueryClientProvider>
  );
  return { client, ...renderHook(useReader, { wrapper }) };
}
describe("Reader sessions (fully mocked; no accounts created)", () => {
  it("keeps signed-out browsing public without private queries", async () => {
    const { result, unmount } = mount();
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.user).toBeNull();
    expect(mocks.list).not.toHaveBeenCalled();
    act(() => listener("TOKEN_REFRESHED"));
    expect(mocks.invalidate).not.toHaveBeenCalled();
    unmount();
    expect(mocks.unsubscribe).toHaveBeenCalled();
  });
  it("clears old reader snapshots before validating a changed identity", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "reader-a" } }, error: null });
    const { result, client } = mount();
    await waitFor(() => expect(result.current.user?.id).toBe("reader-a"));
    client.setQueryData(["bookmarks", "reader-a"], [{ headline: "Private A" }]);
    mocks.getUser.mockResolvedValue({ data: { user: { id: "reader-b" } }, error: null });
    act(() => listener("SIGNED_IN"));
    expect(result.current.user).toBeNull();
    await waitFor(() => expect(result.current.user?.id).toBe("reader-b"));
    expect(client.getQueryData(["bookmarks", "reader-a"])).toBeUndefined();
  });
  it("clears protected cache and replaces navigation on sign out", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: "reader-a" } }, error: null });
    const { result, client } = mount();
    await waitFor(() => expect(result.current.user?.id).toBe("reader-a"));
    client.setQueryData(["bookmarks", "reader-a"], [{ headline: "Private" }]);
    await act(async () => {
      await result.current.signOut();
    });
    expect(client.getQueryData(["bookmarks", "reader-a"])).toBeUndefined();
    expect(mocks.signOut).toHaveBeenCalledOnce();
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/auth", replace: true });
    expect(result.current.user).toBeNull();
  });
});