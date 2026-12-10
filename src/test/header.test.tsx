import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { en } from "@/lib/i18n/en";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useRouterState: () => "/",
}));
vi.mock("@/lib/i18n/context", () => ({
  useLang: () => ({
    lang: "en",
    t: en,
    setLang: vi.fn(),
    catLabel: (id: keyof typeof en.categories) => en.categories[id],
  }),
}));
vi.mock("@/lib/news/time", () => ({ useNow: () => null }));
vi.mock("@/components/site/Wordmark", () => ({ Wordmark: () => <span>EcoFin</span> }));
vi.mock("@/components/site/ReaderEntry", () => ({ ReaderEntry: () => null }));

import { Header } from "@/components/site/Header";

afterEach(() => cleanup());

describe("Mobile navigation dialog", () => {
  it("moves focus inside, contains Tab navigation, and restores the trigger on close", () => {
    render(<Header />);
    const trigger = screen.getByRole("button", { name: "Open menu" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog");
    expect(document.activeElement).toHaveAttribute("aria-label", "Close menu");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");

    const controls = dialog.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    last?.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(document.activeElement).toBe(first);
    first?.focus();
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");
  });
});