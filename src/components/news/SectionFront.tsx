import { Link } from "@tanstack/react-router";
import { useLang } from "@/lib/i18n/context";
import { CATEGORIES, type CategoryId } from "@/lib/news/sources";
import type { NewsItem, NewsMeta } from "@/lib/news/types";
import { useNow } from "@/lib/news/time";
import { dedupeImages } from "@/lib/imageDedupe";
import { chooseAdequateLead } from "@/lib/imageQuality";
import { Freshness } from "./Freshness";
import { useImageDimensions } from "./useImageDimensions";
import { EmptyNews } from "./NewsFront";
import {
  DenseNumberedRow,
  FeatureTextStory,
  LeadStory,
  SecondaryStory,
  StoryLink,
  StoryMeta,
  StoryRow,
} from "./Story";

export function SectionFront({
  category,
  items: raw,
  meta,
}: {
  category: CategoryId;
  items: NewsItem[];
  meta: NewsMeta;
}) {
  const now = useNow();
  const { t, catLabel, catIntro } = useLang();
  const items = dedupeImages(raw);

  const initialLead = items.find((i) => i.image) ?? items[0];
  const leadOptions = initialLead
    ? [initialLead, ...items.filter((i) => i.id !== initialLead.id && i.image).slice(0, 7)]
    : [];
  const leadImageUrls = leadOptions.map((item) => item.image);
  const measurements = useImageDimensions(leadImageUrls);
  const lead = chooseAdequateLead(leadOptions, measurements);
  const rest = items.filter((i) => i.id !== lead?.id);
  const isDense = category === "finance" || category === "markets";
  const isPolicy = category === "economy";
  const sideCount = isDense ? 4 : 3;
  const side = rest.slice(0, sideCount);
  const remaining = rest.slice(sideCount);

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
      <Freshness meta={meta} />

      <header className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-b border-ink/25 pb-2.5 sm:mt-4">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="kicker text-[0.58rem]">{t.section.kicker}</p>
          <h1 className="text-[1.15rem] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[1.25rem]">
            {catLabel(category)}
          </h1>
          <p className="max-w-2xl text-[0.78rem] leading-snug text-slate sm:text-[0.84rem]">
            {catIntro(category)}
          </p>
        </div>
        <p className="meta text-[0.62rem] sm:text-right">
          {t.section.count(raw.length)} · {t.section.newestFirst}
        </p>
      </header>

      {!lead ? (
        <div className="mt-5">
          <EmptyNews message={t.home.empty} />
        </div>
      ) : (
        <>
          {/* Section lead + category-specific secondary treatment */}
          <section
            aria-label={t.section.featured}
            className="mt-4 grid gap-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-0 lg:divide-x lg:divide-border sm:mt-5"
          >
            <div className="lg:pr-10">
              <LeadStory item={lead} now={now} showCategory={false} />
            </div>

            {side.length > 0 && (
              <div className="lg:pl-10">
                <p className="label-caps mb-5 border-b border-border pb-2 text-navy">
                  {t.section.featured}
                </p>
                {isDense ? (
                  <div>
                    {side.map((s, idx) => (
                      <DenseNumberedRow key={s.id} item={s} now={now} n={idx + 1} />
                    ))}
                  </div>
                ) : isPolicy ? (
                  <div className="space-y-6">
                    {side[0] && <FeatureTextStory item={side[0]} now={now} />}
                    {side.slice(1).map((s) => (
                      <article key={s.id} className="border-t border-border pt-5">
                        <StoryMeta item={s} now={now} />
                        <h3 className="mt-1.5 text-[1.2rem] font-semibold leading-snug text-ink">
                          <StoryLink item={s}>{s.title}</StoryLink>
                        </h3>
                        {s.description && (
                          <p className="mt-2 line-clamp-2 font-serif text-[0.94rem] leading-relaxed text-muted-foreground">
                            {s.description}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-1">
                    {side[0] && (
                      <SecondaryStory
                        item={side[0]}
                        now={now}
                        ratio="16 / 10"
                        showCategory={false}
                      />
                    )}
                    {side.slice(1).map((s) => (
                      <article key={s.id} className="border-t border-border pt-5">
                        <StoryMeta item={s} now={now} />
                        <h3 className="mt-1.5 text-[1.18rem] font-semibold leading-snug text-ink">
                          <StoryLink item={s}>{s.title}</StoryLink>
                        </h3>
                        {s.description && (
                          <p className="mt-2 line-clamp-2 font-serif text-[0.94rem] leading-relaxed text-muted-foreground">
                            {s.description}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* All headlines in section + sidebar */}
          {remaining.length > 0 && (
            <section
              aria-labelledby="section-all-h"
              className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
            >
              <div>
                <h2
                  id="section-all-h"
                  className="label-caps flex items-center gap-2.5 border-t-2 border-ink pt-3"
                >
                  <span aria-hidden className="h-2 w-2 bg-cobalt" />
                  {t.section.allHeadlines}
                </h2>
                <div className="mt-6">
                  {remaining.map((s) => (
                    <StoryRow key={s.id} item={s} now={now} showCategory={false} />
                  ))}
                </div>
              </div>
              <aside className="hidden lg:block">
                <div className="sticky top-6 space-y-6">
                  <nav aria-label={t.home.browseAria} className="border-t-2 border-ink pt-3">
                    <p className="label-caps">{t.home.browse}</p>
                    <ul className="mt-2">
                      {CATEGORIES.map((c) => (
                        <li key={c.id} className="border-b border-border">
                          <Link
                            to="/section/$category"
                            params={{ category: c.id }}
                            className="flex justify-between py-2.5 font-display text-[1.1rem] text-ink transition-colors hover:text-cobalt"
                            activeProps={{ className: "italic text-cobalt" }}
                          >
                            {catLabel(c.id)} <span aria-hidden>→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </aside>
            </section>
          )}
        </>
      )}
    </div>
  );
}
