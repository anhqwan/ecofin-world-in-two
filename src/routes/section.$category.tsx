import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { NewsFront } from "@/components/news/NewsFront";
import { categoryLabel, isCategory } from "@/lib/news/sources";
import { newsQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/section/$category")({
  loader: async ({ context, params }) => {
    if (!isCategory(params.category)) throw notFound();
    await context.queryClient.ensureQueryData(newsQuery(params.category));
    return { label: categoryLabel(params.category) };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.label} — EcoFin` : "Section — EcoFin";
    const d = loaderData
      ? `Latest ${loaderData.label} news from Vietnamese and international publishers.`
      : "EcoFin news section.";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Section,
  notFoundComponent: () => (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl">This section doesn't exist.</p>
      <Link to="/" className="meta mt-3 inline-block underline">
        Back to latest news
      </Link>
    </div>
  ),
  errorComponent: SectionError,
});

function SectionError() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">This section couldn't be loaded.</p>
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

function Section() {
  const { category } = Route.useParams();
  const { label } = Route.useLoaderData();
  const { data } = useSuspenseQuery(newsQuery(category));
  return <NewsFront items={data.items} meta={data.meta} title={label} showCategory={false} />;
}
