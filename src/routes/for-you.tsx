import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n/context";
import { getLangPreference } from "@/lib/i18n/lang.functions";

const copy = {
  vi: {
    title: "Dành riêng cho bạn",
    description: "Tính năng cá nhân hoá tin tức chưa khả dụng.",
    body: "EcoFin chưa lưu sở thích hoặc xây dựng bảng tin cá nhân. Bạn vẫn có thể đọc tin mới và lưu bài viết vào tài khoản.",
    latest: "Đọc tin mới nhất",
    saved: "Bài viết đã lưu",
  },
  en: {
    title: "For you",
    description: "Personalized news is not currently available.",
    body: "EcoFin does not yet save interests or build a personalized news feed. You can still read the latest news and save articles to your account.",
    latest: "Read the latest news",
    saved: "Saved articles",
  },
} as const;

export const Route = createFileRoute("/for-you")({
  loader: async () => ({ lang: await getLangPreference() }),
  head: ({ loaderData }) => {
    const c = copy[loaderData?.lang === "en" ? "en" : "vi"];
    return {
      meta: [
        { title: `${c.title} — EcoFin` },
        { name: "description", content: c.description },
        { property: "og:title", content: `${c.title} — EcoFin` },
        { property: "og:description", content: c.description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: ForYouPage,
});

function ForYouPage() {
  const { lang } = useLang();
  const c = copy[lang];

  return (
    <section className="mx-auto max-w-[720px] px-4 py-12 sm:px-8 sm:py-16">
      <p className="kicker flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5" /> ECOFIN PERSONAL
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold italic text-ink sm:text-5xl">
        {c.title}
      </h1>
      <div className="mt-6 border-t border-ink pt-6">
        <p className="font-serif text-lg font-semibold text-ink">{c.description}</p>
        <p className="mt-3 font-serif leading-relaxed text-slate">{c.body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="rounded-none">
            <Link to="/">
              {c.latest}
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-none">
            <Link to="/saved">{c.saved}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
