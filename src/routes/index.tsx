import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { HomeFront } from "@/components/news/HomeFront";
import { useLang } from "@/lib/i18n/context";
import { en } from "@/lib/i18n/en";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { vi } from "@/lib/i18n/vi";
import { newsQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [lang] = await Promise.all([
      getLangPreference(),
      context.queryClient.ensureQueryData(newsQuery()),
    ]);
    return { lang };
  },
  head: ({ loaderData }) => {
    const t = loaderData?.lang === "en" ? en : vi;
    return {
      meta: [
        { title: t.siteTitle },
        { name: "description", content: t.siteDescription },
        { property: "og:title", content: t.siteTitle },
        { property: "og:description", content: t.siteDescription },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Home,
  errorComponent: HomeError,
  notFoundComponent: HomeNotFound,
});

function HomeNotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">{t.common.notFoundTitle}</p>
      <Link to="/" className="meta mt-3 inline-block underline">
        {t.common.backToLatest}
      </Link>
    </div>
  );
}

function HomeError() {
  const router = useRouter();
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">{t.common.homeError}</p>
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

function Home() {
  const { data } = useSuspenseQuery(newsQuery());
  return <HomeFront items={data.items} meta={data.meta} />;
}
