import { queryOptions, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { StoryRow } from "@/components/news/Story";
import { dedupeImages } from "@/lib/imageDedupe";
import { useLang } from "@/lib/i18n/context";
import { en } from "@/lib/i18n/en";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { vi } from "@/lib/i18n/vi";
import { getNews } from "@/lib/news.functions";
import { useNow } from "@/lib/news/time";

const searchQuery = (q: string) =>
  queryOptions({
    queryKey: ["news", "search", q],
    queryFn: () => getNews({ data: { q, limit: 80 } }),
    staleTime: 2 * 60 * 1000,
  });

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s["q"] === "string" ? s["q"].slice(0, 200) : "",
  }),
  loader: async () => ({ lang: await getLangPreference() }),
  head: ({ loaderData }) => {
    const t = loaderData?.lang === "en" ? en : vi;
    return {
      meta: [
        { title: t.search.headTitle },
        { name: "description", content: t.search.headDesc },
        { property: "og:title", content: t.search.headTitle },
        { property: "og:description", content: t.search.headDesc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(q);
  const now = useNow();
  const { t } = useLang();
  useEffect(() => {
    setText(q);
  }, [q]);
  const term = q.trim();
  const { data, isFetching, isError, refetch } = useQuery({
    ...searchQuery(term),
    enabled: term.length > 1,
  });
  return (
    <div className="mx-auto max-w-[780px] px-4 pt-8 sm:px-8 sm:pt-12">
      <h1 className="text-[clamp(2rem,5vw,3rem)] font-bold italic leading-none text-ink">
        {t.search.title}
      </h1>
      <form
        role="search"
        className="mt-6 flex border-b-2 border-ink"
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({ to: ".", search: { q: text.trim() } });
        }}
      >
        <label htmlFor="q" className="sr-only">
          {t.search.labelAria}
        </label>
        <input
          id="q"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.search.placeholder}
          className="min-w-0 flex-1 bg-transparent py-3 font-serif text-lg outline-hidden placeholder:text-muted-foreground sm:text-xl"
        />
        <button
          type="submit"
          className="shrink-0 px-3 font-sans text-xs font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:text-cobalt"
        >
          {t.search.submit}
        </button>
      </form>
      <p className="meta mt-3">{t.search.helper}</p>
      <div className="mt-8">
        {term.length === 1 && <p className="meta">{t.search.minChars}</p>}
        {term.length > 1 && isFetching && !data && <p className="meta">{t.search.searching}</p>}
        {term.length > 1 && isError && (
          <p className="meta">
            {t.search.error}{" "}
            <button type="button" onClick={() => void refetch()} className="text-ink underline">
              {t.common.tryAgain}
            </button>
          </p>
        )}
        {data && (
          <>
            <p className="meta mb-6">{t.search.resultsCount(data.total, term)}</p>
            {data.total === 0 && (
              <p className="font-serif text-lg text-slate">{t.search.noResults(term)}</p>
            )}
            {dedupeImages(data.items).map((i) => (
              <StoryRow key={i.id} item={i} now={now} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
