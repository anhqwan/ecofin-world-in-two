import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentType, ReactNode } from "react";
import { en } from "@/lib/i18n/en";

const mocks = vi.hoisted(() => ({ otp: vi.fn(), signOut: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: { component: ComponentType }) => options,
  Link: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/lib/i18n/lang.functions", () => ({ getLangPreference: vi.fn() }));
vi.mock("@/lib/i18n/context", () => ({ useLang: () => ({ t: en, lang: "en" }) }));
vi.mock("@/lib/usePendingBookmark", () => ({
  usePendingBookmark: () => ({ status: undefined, retry: vi.fn() }),
}));
vi.mock("@/lib/reader", () => ({
  useReader: () => ({ user: null, ready: true, authError: false, signOut: mocks.signOut }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithOtp: mocks.otp } },
}));
import { Route } from "@/routes/auth";

// Runtime route mock captures the component without touching real Auth or sending emails.
const Account = (Route as unknown as { component: ComponentType }).component;
beforeEach(() => {
  vi.clearAllMocks();
  mocks.otp.mockResolvedValue({ error: null });
});
afterEach(cleanup);
describe("Reader account email flow (mocked Auth)", () => {
  it("sign-in never creates an account and waits for the email link", async () => {
    render(<Account />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "reader@example.org" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send email link" }));
    await waitFor(() =>
      expect(mocks.otp).toHaveBeenCalledWith({
        email: "reader@example.org",
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      }),
    );
    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(mocks.signOut).not.toHaveBeenCalled();
  });
  it("signup explicitly enables account creation but does not claim a session", async () => {
    render(<Account />);
    fireEvent.click(screen.getByRole("button", { name: "New reader? Create an account" }));
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "reader@example.org" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send email link" }));
    await waitFor(() =>
      expect(mocks.otp).toHaveBeenCalledWith({
        email: "reader@example.org",
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      }),
    );
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
  });
  it("handles provider rejection without showing a successful sign-in", async () => {
    mocks.otp.mockResolvedValue({ error: { message: "Rejected" } });
    render(<Account />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "reader@example.org" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send email link" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});