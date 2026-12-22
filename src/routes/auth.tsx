import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Mail, LogOut, Bookmark, Sparkles } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useReader } from "@/lib/reader";
import { useLang } from "@/lib/i18n/context";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { en } from "@/lib/i18n/en";
import { vi } from "@/lib/i18n/vi";
import { usePendingBookmark } from "@/lib/usePendingBookmark";

export const Route = createFileRoute("/auth")({
  loader: async () => ({ lang: await getLangPreference() }),
  head: ({ loaderData }) => {
    const t = (loaderData?.lang === "en" ? en : vi).reader;
    return {
      meta: [
        { title: `${t.account} — EcoFin` },
        { name: "description", content: t.accountDescription },
        { property: "og:title", content: `${t.account} — EcoFin` },
        { property: "og:description", content: t.accountDescription },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ReaderAccount,
});

function ReaderAccount() {
  const { t } = useLang();
  const { user, ready, authError, signOut } = useReader();
  const pending = usePendingBookmark(user?.id, ready && !authError);

  useEffect(() => {
    if (!ready || !user) return;
    const returnTo = window.sessionStorage.getItem("ecofin_auth_return_to");
    if (!returnTo) return;
    window.sessionStorage.removeItem("ecofin_auth_return_to");
    if (returnTo.startsWith("/") && !returnTo.startsWith("//")) {
      window.location.replace(returnTo);
    }
  }, [ready, user]);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = z.string().trim().email().max(254).safeParse(email);
    if (!parsed.success) {
      setError(true);
      return;
    }
    setBusy(true);
    setError(false);
    try {
      const { error: failure } = await supabase.auth.signInWithOtp({
        email: parsed.data,
        options: {
          shouldCreateUser: mode === "signup",
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });
      if (failure) setError(true);
      else setSent(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-[620px] px-4 py-12 sm:px-8 sm:py-16">
      <p className="kicker">EcoFin</p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-ink">
        {user ? t.reader.account : mode === "signup" ? t.reader.signUp : t.reader.signIn}
      </h1>
      {!ready ? (
        <p className="meta mt-6" role="status">
          {t.reader.loading}
        </p>
      ) : user ? (
        <div className="mt-6 space-y-6 border-t border-ink pt-6">
          <p className="break-all font-serif text-foreground">{user.email}</p>
          {pending.status === "saving" && <p role="status">{t.reader.pendingSaving}</p>}
          {pending.status === "error" && (
            <div>
              <p role="alert" className="font-serif text-destructive">{t.reader.pendingSaveError}</p>
              <Button variant="link" className="px-0" onClick={pending.retry}>
                {t.common.tryAgain}
              </Button>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button asChild className="rounded-none">
              <Link to="/saved">
                <Bookmark />
                {t.reader.savedArticles}
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-none">
              <Link to="/for-you"><Sparkles />Dành riêng cho bạn</Link>
            </Button>
            <Button
              variant="outline"
              className="rounded-none"
              disabled={busy || pending.status === "saving"}
              onClick={async () => {
                setBusy(true);
                setError(false);
                try {
                  await signOut();
                } catch {
                  setError(true);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <LogOut />
              {t.reader.signOut}
            </Button>
          </div>
        </div>
      ) : sent ? (
        <div className="mt-6 border-t border-ink pt-6">
          <p role="status" className="font-serif text-lg text-ink">
            {t.reader.checkEmail}
          </p>
          <p className="mt-3 font-serif text-slate">{t.reader.emailSent}</p>
          <Button variant="link" className="mt-4 px-0" onClick={() => setSent(false)}>
            {t.reader.useAnotherEmail}
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-5 border-t border-ink pt-6">
          <p className="font-serif text-slate">{t.reader.emailIntro}</p>
          <div className="space-y-2">
            <Label htmlFor="reader-email">{t.reader.email}</Label>
            <Input
              id="reader-email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded-none"
            />
          </div>
          <Button type="submit" disabled={busy} className="rounded-none">
            <Mail />
            {busy ? t.reader.sending : t.reader.sendLink}
          </Button>
          <div>
            <Button
              type="button"
              variant="link"
              className="px-0 whitespace-normal text-left"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError(false);
              }}
            >
              {mode === "signin" ? t.reader.newReader : t.reader.existingReader}
            </Button>
          </div>
        </form>
      )}
      {(error || authError) && (
        <p className="mt-5 font-serif text-destructive" role="alert">
          {t.reader.authError}
        </p>
      )}
    </section>
  );
}