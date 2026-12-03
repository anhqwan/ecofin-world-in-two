import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { StoryImage, StoryRow } from "@/components/news/Story";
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
    <article className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <div className="mx-auto max-w-[760px] pt-12">
        <Link
          to="/section/$category"
          params={{ category: item.category }}
          className="kicker hover:underline"
        >
          {categoryLabel(item.category)}
        </Link>
        <h1 className="mt-4 text-[2.1rem] font-medium leading-[1.1] text-ink sm:text-[3rem]">
          {item.title}
        </h1>
        <div className="meta mt-6 flex flex-wrap gap-x-6 gap-y-1 border-y border-border py-3">
          <span>
            Source <strong className="font-semibold text-foreground">{item.source}</strong>
          </span>
          <span>
            Published <time dateTime={item.publishedAt}>{absTime(item.publishedAt)}</time>
            {now ? ` (${relTime(item.publishedAt, now)})` : ""}
          </span>
        </div>
      </div>
      {item.image && (
        <figure className="mx-auto mt-8 max-w-[960px]">
          <StoryImage src={item.image} ratio="16 / 9" priority />
          <figcaption className="meta mt-2">Image: {item.source}</figcaption>
        </figure>
      )}
      <div className="mx-auto max-w-[760px]">
        {item.description ? (
          <section aria-label="Excerpt from the source" className="mt-8">
            <p className="kicker text-muted-foreground">Excerpt from {item.source}'s feed</p>
            <blockquote className="prose-article mt-3 border-l-2 border-highlight pl-5 text-foreground/90">
              {item.description}
            </blockquote>
          </section>
        ) : (
          <p className="meta mt-8">{item.source} did not include an excerpt with this story.</p>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 flex items-center justify-between gap-4 border border-ink px-5 py-4 font-sans font-semibold text-ink transition-colors hover:bg-ink hover:text-background"
        >
          <span>Read the full story at {item.source}</span>
          <ArrowUpRight className="h-5 w-5 shrink-0" />
        </a>
        <p className="meta mt-3">
          EcoFin shows the publisher's headline and excerpt only. The full article, and its author,
          are on the publisher's site.
        </p>
      </div>
      {data.related.length > 0 && (
        <section className="mx-auto mt-16 max-w-[760px]">
          <h2 className="mb-6 border-b border-ink pb-2 font-sans text-[0.75rem] font-bold uppercase tracking-[0.16em] text-ink">
            More in {categoryLabel(item.category)}
          </h2>
          {data.related.map((r) => (
            <StoryRow key={r.id} item={r} now={now} showCategory={false} />
          ))}
        </section>
      )}
    </article>
  );
}
