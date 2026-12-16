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

function authMessage(error: { code?: string; message?: string; status?: number }, lang: "vi" | "en") {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  if (code === "over_email_send_rate_limit" || error.status === 429) {
    return lang === "vi"
      ? "Bạn đã yêu cầu gửi email quá nhiều lần. Hãy chờ một lúc rồi thử lại; đừng bấm gửi liên tục."
      : "Too many email requests. Wait before trying again; repeated requests will extend the rate limit.";
  }
  if (code === "otp_expired" || message.includes("expired") || message.includes("token not found")) {
    return lang === "vi"
      ? "Liên kết đã hết hạn hoặc đã được sử dụng. Hãy yêu cầu một email mới và chỉ mở liên kết mới nhất một lần."
      : "This link has expired or was already used. Request a fresh email and open the newest link once.";
  }
  if (code === "otp_disabled" || message.includes("signups not allowed")) {
    return lang === "vi"
      ? "Email này chưa có tài khoản hoặc hệ thống đang tắt đăng ký. Hãy chọn “Tạo tài khoản” nếu đây là lần đầu sử dụng."
      : "This email may not have an account, or sign-ups are disabled. Choose Create account if this is your first visit.";
  }
  if (message.includes("invalid") && message.includes("email")) {
    return lang === "vi" ? "Địa chỉ email không hợp lệ. Hãy kiểm tra lại." : "That email address is invalid. Please check it.";
  }
  return lang === "vi"
    ? "Chưa thể gửi liên kết đăng nhập. Hãy kiểm tra kết nối và thử lại sau."
    : "We couldn't send the sign-in link. Check your connection and try again shortly.";
}

function ReaderAccount() {
  const { t, lang } = useLang();
  const { user, ready, authError, signOut } = useReader();
  const pending = usePendingBookmark(user?.id, ready && !authError);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [callbackError, setCallbackError] = useState("");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const code = hash.get("error_code");
    const description = hash.get("error_description");
    if (code || description) {
      setCallbackError(
        code === "otp_expired"
          ? (lang === "vi"
              ? "Liên kết email đã hết hạn hoặc đã được mở trước đó. Hãy quay lại, yêu cầu liên kết mới và chỉ mở email mới nhất một lần."
              : "The email link expired or was already opened. Request a new link and open the newest email once.")
          : (description ? decodeURIComponent(description.replace(/\+/g, " ")) : (lang === "vi" ? "Xác thực email không thành công." : "Email verification failed.")),
      );
    }
  }, [lang]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = z.string().trim().email().max(254).safeParse(email);
    if (!parsed.success) {
      setError(lang === "vi" ? "Hãy nhập địa chỉ email hợp lệ." : "Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    setCallbackError("");
    try {
      const { error: failure } = await supabase.auth.signInWithOtp({
        email: parsed.data,
        options: {
          shouldCreateUser: mode === "signup",
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });
      if (failure) setError(authMessage(failure, lang));
      else setSent(true);
    } catch (caught) {
      setError(authMessage(caught as { code?: string; message?: string; status?: number }, lang));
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
        <p className="meta mt-6" role="status">{t.reader.loading}</p>
      ) : user ? (
        <div className="mt-6 space-y-6 border-t border-ink pt-6">
          <p className="break-all font-serif text-foreground">{user.email}</p>
          {pending.status === "saving" && <p role="status">{t.reader.pendingSaving}</p>}
          {pending.status === "error" && (
            <div>
              <p role="alert" className="font-serif text-destructive">{t.reader.pendingSaveError}</p>
              <Button variant="link" className="px-0" onClick={pending.retry}>{t.common.tryAgain}</Button>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button asChild className="rounded-none"><Link to="/saved"><Bookmark />{t.reader.savedArticles}</Link></Button>
            <Button asChild variant="outline" className="rounded-none"><Link to="/for-you"><Sparkles />Dành riêng cho bạn</Link></Button>
            <Button variant="outline" className="rounded-none" disabled={busy || pending.status === "saving"} onClick={async () => {
              setBusy(true);
              setError("");
              try { await signOut(); }
              catch { setError(lang === "vi" ? "Không thể đăng xuất. Hãy tải lại trang." : "Couldn't sign out. Please reload the page."); }
              finally { setBusy(false); }
            }}><LogOut />{t.reader.signOut}</Button>
          </div>
        </div>
      ) : sent ? (
        <div className="mt-6 border-t border-ink pt-6">
          <p role="status" className="font-serif text-lg text-ink">{t.reader.checkEmail}</p>
          <p className="mt-3 font-serif text-slate">{t.reader.emailSent}</p>
          <p className="mt-3 rounded-md bg-sky/10 p-3 text-sm leading-relaxed text-ink">
            {lang === "vi" ? "Mở email mới nhất trên đúng thiết bị/trình duyệt này. Liên kết chỉ dùng được một lần; không dùng email cũ sau khi đã yêu cầu gửi lại." : "Open the newest email on this same device/browser. The link works once; do not use an older email after requesting another."}
          </p>
          <Button variant="link" className="mt-4 px-0" onClick={() => { setSent(false); setError(""); }}>{t.reader.useAnotherEmail}</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-5 border-t border-ink pt-6">
          <p className="font-serif text-slate">{t.reader.emailIntro}</p>
          <div className="space-y-2">
            <Label htmlFor="reader-email">{t.reader.email}</Label>
            <Input id="reader-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} className="rounded-none" />
          </div>
          <Button type="submit" disabled={busy} className="rounded-none"><Mail />{busy ? t.reader.sending : t.reader.sendLink}</Button>
          <div><Button type="button" variant="link" className="px-0 whitespace-normal text-left" onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError("");
          }}>{mode === "signin" ? t.reader.newReader : t.reader.existingReader}</Button></div>
        </form>
      )}
      {(error || callbackError || authError) && (
        <div className="mt-5 space-y-2 rounded-md border border-destructive/25 bg-destructive/5 p-4" role="alert">
          {error && <p className="font-sans text-sm leading-relaxed text-destructive">{error}</p>}
          {callbackError && <p className="font-sans text-sm leading-relaxed text-destructive">{callbackError}</p>}
          {authError && !error && !callbackError && <p className="font-sans text-sm leading-relaxed text-destructive">{lang === "vi" ? "Không thể xác minh phiên đăng nhập. Hãy yêu cầu liên kết mới." : "Your sign-in session could not be verified. Request a new link."}</p>}
        </div>
      )}
    </section>
  );
}
