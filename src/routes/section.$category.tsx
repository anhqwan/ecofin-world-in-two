import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { SectionFront } from "@/components/news/SectionFront";
import { useLang } from "@/lib/i18n/context";
import { en } from "@/lib/i18n/en";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { vi } from "@/lib/i18n/vi";
import { isCategory } from "@/lib/news/sources";
import { newsQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/section/$category")({
  loader: async ({ context, params }) => {
    if (!isCategory(params.category)) throw notFound();
    const [lang] = await Promise.all([
      getLangPreference(),
      context.queryClient.ensureQueryData(newsQuery(params.category)),
    ]);
    const dict = lang === "en" ? en : vi;
    const label = dict.categories[params.category];
    return {
      title: dict.section.headTitle(label),
      description: dict.section.headDesc(label),
    };
  },
  head: ({ loaderData }) => {
    const title = loaderData?.title ?? vi.section.headTitle(vi.section.kicker);
    const description = loaderData?.description ?? vi.siteDescription;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Section,
  notFoundComponent: SectionNotFound,
  errorComponent: SectionError,
});

function SectionNotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">{t.section.notFound}</p>
      <Link to="/" className="meta mt-3 inline-block underline">
        {t.common.backToLatest}
      </Link>
    </div>
  );
}

function SectionError() {
  const router = useRouter();
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">{t.section.loadError}</p>
      <button
        type="button"
        onClick={() => void router.invalidate()}
        className="meta mt-4 border border-ink px-4 py-2 font-semibold text-ink hover:bg-ink hover:text-background"
      >
        {t.common.tryAgain}
      </button>
    </div>
  );
}

function Section() {
  const { category } = Route.useParams();
  const { data } = useSuspenseQuery(newsQuery(category));
  if (!isCategory(category)) return null;
  return <SectionFront category={category} items={data.items} meta={data.meta} />;
}
