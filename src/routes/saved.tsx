import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoryImage } from "@/components/news/Story";
import { SaveStory } from "@/components/news/SaveStory";
import { useReader } from "@/lib/reader";
import { bookmarkStory } from "@/lib/bookmarks";
import { dedupeImages } from "@/lib/imageDedupe";
import { useLang } from "@/lib/i18n/context";
import { formatAbsTime } from "@/lib/i18n/format";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { en } from "@/lib/i18n/en";
import { vi } from "@/lib/i18n/vi";

// Public shell with an inline sign-in prompt; all private reads are authenticated RPCs.
export const Route = createFileRoute("/saved")({
  loader: async () => ({ lang: await getLangPreference() }),
  head: ({ loaderData }) => {
    const t = (loaderData?.lang === "en" ? en : vi).reader;
    return {
      meta: [
        { title: `${t.savedArticles} — EcoFin` },
        { name: "description", content: t.savedDescription },
        { property: "og:title", content: `${t.savedArticles} — EcoFin` },
        { property: "og:description", content: t.savedDescription },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: SavedArticles,
});

function SavedArticles() {
  const { user, ready, bookmarks } = useReader();
  const { t, lang, catLabel } = useLang();
  const rows = bookmarks.data ?? [];
  const items = dedupeImages(rows.map(bookmarkStory));
  const displayItems = new Map(items.map((item) => [item.url, item]));
  return (
    <section className="mx-auto max-w-[1000px] px-4 py-10 sm:px-8">
      <h1 className="font-display text-3xl font-semibold text-ink">{t.reader.savedArticles}</h1>
      <p className="mt-3 font-serif text-slate">{t.reader.savedDescription}</p>
      {!ready || (user && bookmarks.isPending) ? (
        <p role="status" className="meta mt-8">
          {t.reader.loading}
        </p>
      ) : !user ? (
        <Button asChild className="mt-8 rounded-none">
          <Link to="/auth">{t.reader.signInToSave}</Link>
        </Button>
      ) : bookmarks.isError ? (
        <div className="mt-8">
          <p role="alert">{t.reader.bookmarkError}</p>
          <Button
            variant="outline"
            className="mt-4 rounded-none"
            onClick={() => void bookmarks.refetch()}
          >
            {t.common.tryAgain}
          </Button>
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-8 font-serif text-lg text-ink">{t.reader.empty}</p>
      ) : (
        <div className="mt-8 border-t border-ink">
          {rows.map((row) => {
            const item = displayItems.get(row.original_url);
            if (!item) return null;
            return (
              <article
                key={row.canonical_url}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-border py-6"
              >
                <div className="min-w-0">
                  <p className="meta flex flex-wrap gap-2">
                    <span className="kicker">{catLabel(item.category)}</span>
                    <span className="lang-tag" title={t.story.originalLang(row.language)}>{row.language.toUpperCase()}</span>
                    <strong>{row.publisher}</strong>
                    <time dateTime={row.published_at}>{formatAbsTime(row.published_at, lang)}</time>
                  </p>
                  <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-ink">
                    <a
                      href={row.original_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="headline-link"
                    >
                      {row.headline}
                    </a>
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <SaveStory item={item} />
                    <a
                      href={row.original_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="meta inline-flex items-center gap-1 text-cobalt"
                    >
                      {t.story.readFull(row.publisher)}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <StoryImage item={item} ratio="1 / 1" className="w-20 sm:w-28" />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}