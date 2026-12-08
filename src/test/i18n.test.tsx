import { afterEach, describe, expect, it, vi as mock } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { vi } from "@/lib/i18n/vi";
import { en } from "@/lib/i18n/en";
import { FEEDS } from "@/lib/news/sources";
import { formatRelTime } from "@/lib/i18n/format";

const state = mock.hoisted(() => ({ lang: "vi" as "vi" | "en", failed: false, pending: false }));
mock.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: ComponentType }) => options,
  Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  useRouter: () => ({ invalidate: mock.fn() }),
}));
mock.mock("@/lib/i18n/lang.functions", () => ({ getLangPreference: mock.fn() }));
mock.mock("@/lib/i18n/context", () => ({ useLang: () => {
  const t = state.lang === "vi" ? vi : en;
  return { t, lang: state.lang, catLabel: (id: keyof typeof t.categories) => t.categories[id], sourceSection: (id: keyof typeof t.sourceSections) => t.sourceSections[id], storyLang: (id: string) => FEEDS.find((f) => f.id === id)?.lang ?? "vi" };
} }));
mock.mock("@/lib/news.functions", () => ({ getSources: mock.fn() }));
mock.mock("@/components/news/Freshness", () => ({ Freshness: () => null }));
mock.mock("@tanstack/react-query", async (original) => ({ ...await original<typeof import("@tanstack/react-query")>(), useSuspenseQuery: () => ({ data: { meta: {}, sources: FEEDS.map((f) => ({ ...f, ok: !state.failed, itemCount: 3 })) } }) }));
import { Route as SourcesRoute } from "@/routes/sources";
const Sources = (SourcesRoute as unknown as { component: ComponentType }).component;
afterEach(cleanup);

function structure(value: unknown): unknown {
  if (typeof value !== "object" || value === null) return typeof value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, structure(child)]));
}
describe("Complete dictionary and rendered source labels", () => {
  it("has identical nested keys and value types, including functions", () => {
    expect(structure(en)).toEqual(structure(vi));
  });
  it("provides localized display sections for every configured feed without editing original metadata", () => {
    expect(FEEDS.find((f) => f.id === "cafef-quoc-te")?.section).toBe("Tài chính quốc tế");
    expect(en.sourceSections["cafef-quoc-te"]).toBe("International finance");
    expect(vi.sourceSections["fed-press"]).toBe("Thông cáo báo chí");
    for (const feed of FEEDS) {
      expect(en.sourceSections[feed.id].length).toBeGreaterThan(0);
      expect(vi.sourceSections[feed.id].length).toBeGreaterThan(0);
    }
  });
  it.each(["vi", "en"] as const)("renders Sources columns, all feed sections and unavailable states in %s", (lang) => {
    state.lang = lang; state.failed = true;
    const t = lang === "vi" ? vi : en;
    render(<Sources />);
    expect(screen.getByRole("heading", { name: t.sources.title })).toBeInTheDocument();
    for (const label of [t.sources.colPublisher, t.sources.colSection, t.sources.colLang, t.sources.colLatest, t.sources.colStatus]) expect(screen.getByRole("columnheader", { name: label })).toBeInTheDocument();
    for (const feed of FEEDS) expect(screen.getAllByText(t.sourceSections[feed.id]).length).toBeGreaterThan(0);
    expect(screen.getAllByText(t.sources.unavailable)).toHaveLength(15);
    if (lang === "en") expect(screen.queryByText("Kinh doanh")).not.toBeInTheDocument();
  });
  it("localizes relative time through dictionary functions", () => {
    const now = Date.parse("2026-12-08T00:10:00Z");
    expect(formatRelTime("2026-12-08T00:00:00Z", now, "en")).toBe("10 min ago");
    expect(formatRelTime("2026-12-08T00:00:00Z", now, "vi")).toBe("10 phút trước");
  });
});