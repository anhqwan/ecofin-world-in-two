import { infiniteQueryOptions, useInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { StoryRow } from "@/components/news/Story";
import { dedupeImages } from "@/lib/imageDedupe";
import { useLang } from "@/lib/i18n/context";
import { en } from "@/lib/i18n/en";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { vi } from "@/lib/i18n/vi";
import { getNews } from "@/lib/news.functions";
import { SEARCH_PAGE_SIZE, nextPageOffset, uniquePageItems } from "@/lib/news/pagination";
import { useNow } from "@/lib/news/time";

const searchQuery = (q: string) =>
  infiniteQueryOptions({
    queryKey: ["news", "search", q],
    queryFn: ({ pageParam }) =>
      getNews({ data: { q, limit: SEARCH_PAGE_SIZE, offset: pageParam } }),
    initialPageParam: 0,
    getNextPageParam: (_lastPage, pages) => nextPageOffset(pages),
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
  const {
    data,
    isFetching,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    ...searchQuery(term),
    enabled: term.length > 1,
  });
  const items = data ? uniquePageItems(data.pages) : [];
  const total = data?.pages.at(-1)?.total ?? 0;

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
        {term.length > 1 && isError && !data && (
          <p className="meta">
            {t.search.error}{" "}
            <button type="button" onClick={() => void refetch()} className="text-ink underline">
              {t.common.tryAgain}
            </button>
          </p>
        )}
        {data && (
          <>
            <p className="meta mb-6">{t.search.resultsCount(total, term)}</p>
            {total === 0 && (
              <p className="font-serif text-lg text-slate">{t.search.noResults(term)}</p>
            )}
            {dedupeImages(items).map((item) => (
              <StoryRow key={item.id} item={item} now={now} />
            ))}
            {hasNextPage && (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  disabled={isFetchingNextPage}
                  onClick={() => void fetchNextPage()}
                  className="meta border border-ink px-4 py-2 font-semibold text-ink transition-colors hover:bg-ink hover:text-background disabled:opacity-50"
                >
                  {isFetchingNextPage ? t.search.loadingMore : t.search.loadMore}
                </button>
                <span className="meta">{t.search.showingCount(items.length, total)}</span>
              </div>
            )}
            {isFetchNextPageError && (
              <p role="alert" className="meta mt-3">
                {t.search.loadMoreError}{" "}
                <button
                  type="button"
                  onClick={() => void fetchNextPage()}
                  className="text-ink underline"
                >
                  {t.common.tryAgain}
                </button>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}