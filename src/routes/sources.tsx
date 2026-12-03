import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Freshness } from "@/components/news/Freshness";
import { getSources } from "@/lib/news.functions";
import { categoryLabel } from "@/lib/news/sources";
import { absTime } from "@/lib/news/time";

const sourcesQuery = queryOptions({
  queryKey: ["news", "sources"],
  queryFn: () => getSources(),
  staleTime: 60 * 1000,
});

export const Route = createFileRoute("/sources")({
  head: () => ({
    meta: [
      { title: "Sources & method — EcoFin" },
      {
        name: "description",
        content: "Which publisher feeds EcoFin reads, how often, and whether each is responding.",
      },
      { property: "og:title", content: "Sources & method — EcoFin" },
      {
        property: "og:description",
        content: "The publisher feeds behind EcoFin and their current status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(sourcesQuery),
  component: Sources,
  errorComponent: SourcesError,
  notFoundComponent: () => (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">Page not found.</p>
      <Link to="/" className="meta mt-3 inline-block underline">
        Back to latest news
      </Link>
    </div>
  ),
});

function SourcesError() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">Source status couldn't be loaded.</p>
      <button
        type="button"
        onClick={() => void router.invalidate()}
        className="meta mt-4 border border-ink px-4 py-2 font-semibold text-ink hover:bg-ink hover:text-background"
      >
        Try again
      </button>
    </div>
  );
}

function Sources() {
  const { data } = useSuspenseQuery(sourcesQuery);
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <Freshness meta={data.meta} />
      <div className="mx-auto max-w-[860px] pt-10">
        <h1 className="text-[2.4rem] font-medium leading-none text-ink">Sources &amp; method</h1>
        <div className="prose-article mt-6 space-y-4 text-[1.05rem] text-foreground/85">
          <p>
            EcoFin reads the public RSS feeds listed below. Headlines, publication times, excerpts
            and images are shown as each publisher supplies them, and every story links to the
            original article.
          </p>
          <p>
            Feeds are checked on the server when readers visit, at most about every 10 minutes.
            There is no background schedule yet, so after a quiet period the first visit triggers a
            fresh check. If a feed fails, its most recent stories stay visible and it is marked
            below.
          </p>
        </div>
        <table className="mt-10 w-full border-t border-ink text-left">
          <thead className="meta">
            <tr className="border-b border-border">
              <th className="py-2 pr-4 font-semibold">Publisher</th>
              <th className="py-2 pr-4 font-semibold">Section</th>
              <th className="hidden py-2 pr-4 font-semibold sm:table-cell">Latest story</th>
              <th className="py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.sources.map((s) => (
              <tr key={s.id} className="border-b border-border align-top text-[0.92rem]">
                <td className="py-3 pr-4 font-semibold text-ink">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {s.publisher}
                  </a>
                  <div className="meta font-normal">{categoryLabel(s.category)}</div>
                </td>
                <td className="py-3 pr-4">{s.section}</td>
                <td className="meta hidden py-3 pr-4 sm:table-cell">
                  {s.latestPublishedAt ? absTime(s.latestPublishedAt) : "—"}
                </td>
                <td className="py-3">
                  {s.ok ? (
                    <span>OK · {s.itemCount} stories</span>
                  ) : (
                    <span className="text-highlight">
                      Unavailable{s.error ? ` (${s.error})` : ""}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
