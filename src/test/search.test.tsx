import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/lib/i18n/en";
import type { NewsItem } from "@/lib/news/types";

const mocks = vi.hoisted(() => ({
  getNews: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: ComponentType }) => ({
    ...options,
    useSearch: () => ({ q: "the" }),
    useNavigate: () => mocks.navigate,
  }),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/news.functions", () => ({ getNews: mocks.getNews }));
vi.mock("@/lib/i18n/context", () => ({ useLang: () => ({ t: en, lang: "en" }) }));
vi.mock("@/lib/i18n/lang.functions", () => ({ getLangPreference: vi.fn() }));
vi.mock("@/lib/news/time", () => ({ useNow: () => null }));
vi.mock("@/components/news/Story", () => ({
  StoryRow: ({ item }: { item: NewsItem }) => <article>{item.title}</article>,
}));

import { Route } from "@/routes/search";

const Search = (Route as unknown as { component: ComponentType }).component;
const meta = { checkedAt: "2026-12-10T00:00:00.000Z", okSources: 1, totalSources: 1 };
const story = (n: number): NewsItem => ({
  id: `story-${n}`,
  title: `Publisher story ${n}`,
  source: "Publisher",
  sourceId: "publisher",
  url: `https://publisher.example/${n}`,
  category: "economy",
  publishedAt: "2026-12-09T00:00:00.000Z",
});

function response(offset: number, total = 85) {
  const items = Array.from({ length: Math.max(0, Math.min(40, total - offset)) }, (_, index) =>
    story(offset + index + 1),
  );
  return { items, total, meta };
}

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(<Search />, { wrapper });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getNews.mockImplementation(({ data }: { data: { offset?: number } }) =>
    Promise.resolve(response(data.offset ?? 0)),
  );
});

afterEach(() => cleanup());

describe("Search result pagination", () => {
  it("loads every reported result instead of stopping at the first page", async () => {
    mount();
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(40));
    expect(screen.getByText("85 stories for “the”")).toBeInTheDocument();
    expect(mocks.getNews).toHaveBeenLastCalledWith({
      data: { q: "the", limit: 40, offset: 0 },
    });

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(80));
    expect(mocks.getNews).toHaveBeenLastCalledWith({
      data: { q: "the", limit: 40, offset: 40 },
    });

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(85));
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("keeps loaded results visible when a later page fails and allows retry", async () => {
    mocks.getNews.mockImplementation(({ data }: { data: { offset?: number } }) => {
      const offset = data.offset ?? 0;
      if (offset === 40 && mocks.getNews.mock.calls.length === 2) {
        return Promise.reject(new Error("Offline"));
      }
      return Promise.resolve(response(offset));
    });
    mount();
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(40));

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(en.search.loadMoreError);
    expect(screen.getAllByRole("article")).toHaveLength(40);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(80));
  });

  it("does not leave a stuck Load more button when overlapping pages contain duplicates", async () => {
    mocks.getNews.mockImplementation(({ data }: { data: { offset?: number } }) => {
      if ((data.offset ?? 0) === 0) return Promise.resolve(response(0, 45));
      return Promise.resolve({
        items: [story(40), story(41), story(42), story(43), story(44)],
        total: 45,
        meta,
      });
    });
    mount();
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(40));

    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => expect(mocks.getNews).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(44));
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });
});