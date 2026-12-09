import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Freshness } from "@/components/news/Freshness";
import { useLang } from "@/lib/i18n/context";
import { en } from "@/lib/i18n/en";
import { formatAbsTime } from "@/lib/i18n/format";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { vi } from "@/lib/i18n/vi";
import { getSources } from "@/lib/news.functions";

const sourcesQuery = queryOptions({
  queryKey: ["news", "sources"],
  queryFn: () => getSources(),
  staleTime: 60 * 1000,
});

export const Route = createFileRoute("/sources")({
  loader: async ({ context }) => {
    const [lang] = await Promise.all([
      getLangPreference(),
      context.queryClient.ensureQueryData(sourcesQuery),
    ]);
    return { lang };
  },
  head: ({ loaderData }) => {
    const t = loaderData?.lang === "en" ? en : vi;
    return {
      meta: [
        { title: t.sources.headTitle },
        { name: "description", content: t.sources.headDesc },
        { property: "og:title", content: t.sources.headTitle },
        { property: "og:description", content: t.sources.headDesc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Sources,
  errorComponent: SourcesError,
  notFoundComponent: SourcesNotFound,
});

function SourcesNotFound() {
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

function SourcesError() {
  const router = useRouter();
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-20 text-center sm:px-8">
      <p className="font-serif text-xl text-ink">{t.sources.loadError}</p>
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

function Sources() {
  const { data } = useSuspenseQuery(sourcesQuery);
  const { lang, t, catLabel, storyLang } = useLang();
  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
      <Freshness meta={data.meta} />
      <div className="mx-auto max-w-[900px] pt-8 sm:pt-10">
        <h1 className="text-[clamp(2rem,5vw,3.1rem)] font-bold italic leading-none text-ink">
          {t.sources.title}
        </h1>
        <div className="prose-article mt-6 space-y-4 text-[1.05rem] text-foreground/85">
          <p>{t.sources.intro1}</p>
          <p>{t.sources.intro2}</p>
        </div>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full border-t-2 border-ink text-left">
            <thead className="meta">
              <tr className="border-b border-border">
                <th className="py-2.5 pr-4 font-semibold">{t.sources.colPublisher}</th>
                <th className="py-2.5 pr-4 font-semibold">{t.sources.colSection}</th>
                <th className="py-2.5 pr-4 font-semibold">{t.sources.colLang}</th>
                <th className="hidden py-2.5 pr-4 font-semibold sm:table-cell">
                  {t.sources.colLatest}
                </th>
                <th className="py-2.5 font-semibold">{t.sources.colStatus}</th>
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
                    <div className="meta font-normal">{catLabel(s.category)}</div>
                  </td>
                  <td className="py-3 pr-4">{s.section}</td>
                  <td className="py-3 pr-4">
                    <span className="lang-tag">{storyLang(s.id).toUpperCase()}</span>
                  </td>
                  <td className="meta hidden py-3 pr-4 sm:table-cell">
                    {s.latestPublishedAt ? formatAbsTime(s.latestPublishedAt, lang) : "—"}
                  </td>
                  <td className="py-3">
                    {s.ok ? (
                      <span>{t.sources.okStatus(s.itemCount)}</span>
                    ) : (
                      <div className="space-y-1">
                        <span className="text-highlight">{t.sources.unavailable}</span>
                        {s.lastSuccessAt && (
                          <div className="meta">
                            {t.sources.lastSuccess(formatAbsTime(s.lastSuccessAt, lang))}
                          </div>
                        )}
                        {s.itemCount > 0 && (
                          <div className="meta">{t.sources.retainedStatus(s.itemCount)}</div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}