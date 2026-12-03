import { queryOptions, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { StoryRow } from "@/components/news/Story";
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
  head: () => ({
    meta: [
      { title: "Search — EcoFin" },
      { name: "description", content: "Search current economics and finance headlines on EcoFin." },
      { property: "og:title", content: "Search — EcoFin" },
      { property: "og:description", content: "Search current economics and finance headlines." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState(q);
  const now = useNow();
  useEffect(() => {
    setText(q);
  }, [q]);
  const term = q.trim();
  const { data, isFetching, isError, refetch } = useQuery({
    ...searchQuery(term),
    enabled: term.length > 1,
  });
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-12 sm:px-8">
      <h1 className="text-[2.4rem] font-medium leading-none text-ink">Search</h1>
      <form
        role="search"
        className="mt-6 flex border-b-2 border-ink"
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({ to: ".", search: { q: text.trim() } });
        }}
      >
        <label htmlFor="q" className="sr-only">
          Search headlines
        </label>
        <input
          id="q"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search headlines and excerpts"
          className="min-w-0 flex-1 bg-transparent py-3 font-serif text-xl outline-hidden placeholder:text-muted-foreground"
        />
        <button type="submit" className="shrink-0 px-2 font-sans text-sm font-semibold text-ink">
          Search
        </button>
      </form>
      <p className="meta mt-3">Searches the stories currently in the publishers' feeds.</p>
      <div className="mt-8">
        {term.length === 1 && <p className="meta">Enter at least 2 characters to search.</p>}
        {term.length > 1 && isFetching && !data && <p className="meta">Searching…</p>}
        {term.length > 1 && isError && (
          <p className="meta">
            Search couldn't reach the feeds.{" "}
            <button type="button" onClick={() => void refetch()} className="underline text-ink">
              Try again
            </button>
          </p>
        )}
        {data && (
          <>
            <p className="meta mb-6">
              {data.total} {data.total === 1 ? "story" : "stories"} for “{term}”
            </p>
            {data.items.map((i) => (
              <StoryRow key={i.id} item={i} now={now} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
