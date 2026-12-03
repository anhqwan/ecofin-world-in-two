import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { StoryImage, StoryRow, dedupeImages } from "@/components/news/Story";
import { getStory } from "@/lib/news.functions";
import { categoryLabel } from "@/lib/news/sources";
import { absTime, relTime, useNow } from "@/lib/news/time";

const storyQuery = (id: string) =>
  queryOptions({
    queryKey: ["news", "story", id],
    queryFn: () => getStory({ data: { id } }),
    staleTime: 5 * 60 * 1000,
  });

export const Route = createFileRoute("/story/$id")({
  loader: async ({ context, params }) => {
    const r = await context.queryClient.ensureQueryData(storyQuery(params.id));
    if (!r.item) throw notFound();
    return {
      title: r.item.title,
      description: r.item.description ?? `${r.item.source} report`,
      image: r.item.image,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ title: "Story — EcoFin" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.title} — EcoFin`;
    return {
      meta: [
        { title: t },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: loaderData.title },
        { property: "og:description", content: loaderData.description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: loaderData.image ? "summary_large_image" : "summary" },
        ...(loaderData.image
          ? [
              { property: "og:image", content: loaderData.image },
              { name: "twitter:image", content: loaderData.image },
            ]
          : []),
      ],
    };
  },
  component: Story,
  notFoundComponent: () => (
    <div className="mx-auto max-w-[720px] px-5 py-20 text-center">
      <p className="font-serif text-xl text-ink">
        This story is no longer in the publishers' current feeds.
      </p>
      <Link to="/" className="meta mt-3 inline-block underline">
        Back to latest news
      </Link>
    </div>
  ),
  errorComponent: StoryError,
});

function StoryError() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-[720px] px-5 py-20 text-center">
      <p className="font-serif text-xl text-ink">This story couldn't be loaded.</p>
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

function Story() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(storyQuery(id));
  const now = useNow();
  const item = data.item;
  if (!item) return null;
  return (
    <article className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <header className="mx-auto max-w-[880px] pt-12 text-center rise">
        <Link
          to="/section/$category"
          params={{ category: item.category }}
          className="kicker inline-flex items-center gap-3 hover:text-navy"
        >
          <span aria-hidden className="h-px w-8 bg-cobalt" />
          {categoryLabel(item.category)}
          <span aria-hidden className="h-px w-8 bg-cobalt" />
        </Link>
        <h1 className="mt-5 text-[2.4rem] font-bold leading-[1.04] tracking-[-0.025em] text-ink sm:text-[3.6rem]">
          {item.title}
        </h1>
        <div className="meta mx-auto mt-7 flex max-w-[640px] flex-wrap justify-center gap-x-6 gap-y-1 border-y border-ink py-3">
          <span>
            Source <strong className="font-semibold text-navy">{item.source}</strong>
          </span>
          <span>
            Published <time dateTime={item.publishedAt}>{absTime(item.publishedAt)}</time>
            {now ? ` (${relTime(item.publishedAt, now)})` : ""}
          </span>
        </div>
      </header>
      {item.image && (
        <figure className="mx-auto mt-10 max-w-[1040px]">
          <StoryImage item={item} ratio="2 / 1" priority fallback={false} />
          <figcaption className="meta mt-2 text-right">Image: {item.source}</figcaption>
        </figure>
      )}
      <div className="mx-auto max-w-[680px]">
        {item.description ? (
          <section aria-label="Excerpt from the source" className="mt-12">
            <p className="label-caps text-slate">Excerpt from {item.source}'s feed</p>
            <blockquote className="relative mt-5 pl-10">
              <span
                aria-hidden
                className="absolute -top-4 left-0 font-display text-[5rem] leading-none text-sky"
              >
                “
              </span>
              <p className="font-display text-[1.55rem] font-medium italic leading-[1.4] text-navy sm:text-[1.75rem]">
                {item.description}
              </p>
            </blockquote>
          </section>
        ) : (
          <p className="meta mt-12">{item.source} did not include an excerpt with this story.</p>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-12 flex items-center justify-between gap-4 bg-navy px-6 py-5 font-sans font-semibold text-primary-foreground transition-colors hover:bg-cobalt"
        >
          <span>Read the full story at {item.source}</span>
          <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
        <p className="meta mt-3">
          EcoFin shows the publisher's headline and excerpt only. The full article, and its author,
          are on the publisher's site.
        </p>
      </div>
      {data.related.length > 0 && (
        <section
          aria-labelledby="related-h"
          className="mx-auto mt-20 max-w-[1040px] bg-ice px-6 py-8 sm:px-10"
        >
          <h2 id="related-h" className="label-caps mb-6 text-navy">
            More in {categoryLabel(item.category)}
          </h2>
          <div className="grid gap-x-10 md:grid-cols-2">
            {dedupeImages(data.related, new Set(item.image ? [item.image] : [])).map((r) => (
              <StoryRow key={r.id} item={r} now={now} showCategory={false} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
