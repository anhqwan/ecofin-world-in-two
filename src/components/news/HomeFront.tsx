import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useLang } from "@/lib/i18n/context";
import { CATEGORIES, type CategoryId } from "@/lib/news/sources";
import type { NewsItem, NewsMeta } from "@/lib/news/types";
import { LATEST_PAGE_SIZE, nextLatestVisibleCount } from "@/lib/news/pagination";
import { useNow } from "@/lib/news/time";
import { selectTopStories } from "@/lib/ranking";
import { dedupeImages } from "@/lib/imageDedupe";
import {
  LEAD_IMAGE_MIN,
  SECONDARY_IMAGE_MIN,
  chooseAdequateLead,
  imageMeetsSlot,
} from "@/lib/imageQuality";
import { useImageDimensions } from "./useImageDimensions";
import { Freshness } from "./Freshness";
import { EmptyNews } from "./NewsFront";
import {
  DenseNumberedRow,
  FeatureTextStory,
  LeadStory,
  NumberedStory,
  SecondaryStory,
  StoryLink,
  StoryMeta,
  StoryRow,
} from "./Story";

function SectionRule({
  id,
  title,
  note,
  toCategory,
}: {
  id?: string;
  title: string;
  note?: string;
  toCategory?: CategoryId;
}) {
  const { t } = useLang();
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t-2 border-ink pt-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={id} className="label-caps flex items-center gap-2.5">
          <span aria-hidden className="h-2 w-2 bg-cobalt" />
          {title}
        </h2>
        {note && <span className="meta">{note}</span>}
      </div>
      {toCategory && (
        <Link
          to="/section/$category"
          params={{ category: toCategory }}
          className="meta inline-flex items-center gap-1 font-semibold text-navy transition-colors hover:text-cobalt"
        >
          {t.home.viewAll}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export function HomeFront({ items: raw, meta }: { items: NewsItem[]; meta: NewsMeta }) {
  const now = useNow();
  const { t, catLabel } = useLang();
  const [latestLimit, setLatestLimit] = useState(LATEST_PAGE_SIZE);
  const selection = selectTopStories(raw);
  const displayOrder = [...selection.top, ...raw.filter((item) => !selection.topIds.has(item.id))];
  const items = dedupeImages(displayOrder, new Set(), raw);
  const displayById = new Map(items.map((item) => [item.id, item]));
  const rankedTop = selection.top.map((item) => displayById.get(item.id) ?? item);
  const candidateImages = rankedTop.flatMap((item) => [item.image, item.imageOriginal]);
  const measurements = useImageDimensions(candidateImages);
  const lead = chooseAdequateLead(
    rankedTop,
    measurements,
    LEAD_IMAGE_MIN,
    (item) => !item.sourceId.startsWith("cafef-"),
  );
  const heroItem = lead ? { ...lead } : undefined;
  if (heroItem?.sourceId.startsWith("cafef-")) {
    delete heroItem.image;
    delete heroItem.imageOriginal;
  }
  const leadSize = heroItem?.image ? measurements[heroItem.image] : undefined;
  const leadOriginalSize = heroItem?.imageOriginal
    ? measurements[heroItem.imageOriginal]
    : undefined;
  const showLeadCredit = Boolean(
    heroItem?.image &&
    (imageMeetsSlot(leadSize, LEAD_IMAGE_MIN) ||
      (leadSize === null && imageMeetsSlot(leadOriginalSize, LEAD_IMAGE_MIN))),
  );
  const orderedTop = lead ? [lead, ...rankedTop.filter((item) => item.id !== lead.id)] : rankedTop;
  const sideLead = chooseAdequateLead(orderedTop.slice(1), measurements, SECONDARY_IMAGE_MIN);
  const orderedRemainder = sideLead
    ? [sideLead, ...orderedTop.slice(1).filter((item) => item.id !== sideLead.id)]
    : orderedTop.slice(1);
  const side = orderedRemainder.slice(0, 2);
  const ranked = orderedRemainder.slice(2);
  const used = new Set<string>(selection.topIds);

  const takeCategory = (cat: CategoryId, count: number) => {
    const list = items.filter((i) => i.category === cat && !used.has(i.id)).slice(0, count);
    list.forEach((i) => used.add(i.id));
    return list;
  };

  const vietnamStories = takeCategory("vietnam", 3);
  const economyStories = takeCategory("economy", 3);
  const worldStories = takeCategory("world", 3);
  const financeStories = takeCategory("finance", 4);
  const marketStories = takeCategory("markets", 4);

  const latest = items.filter((i) => !used.has(i.id));

  // Neutral section navigation only; personalization is a separate later feature.
  const sectionShortcuts = CATEGORIES.map((c) => ({
    id: c.id,
    latestItem: raw.find((i) => i.category === c.id),
  }));

  return (
    <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
      <Freshness meta={meta} />

      {!heroItem ? (
        <div className="mt-10">
          <EmptyNews message={t.home.empty} />
        </div>
      ) : (
        <>
          {/* TOP STORIES — automatic recency ranking with a source cap */}
          <section aria-labelledby="top-stories-h" className="mt-6 sm:mt-8">
            <SectionRule
              id="top-stories-h"
              title={t.home.topStories}
              note={t.home.topStoriesNote}
            />
            <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-0 lg:divide-x lg:divide-border">
              <div className="lg:pr-10">
                <LeadStory item={heroItem} now={now} asH1 showImageCredit={showLeadCredit} />
              </div>
              {side.length > 0 && (
                <div
                  className="flex flex-col gap-7 sm:grid sm:grid-cols-2 lg:flex lg:flex-col lg:pl-10"
                  aria-label={t.home.moreTopAria}
                  role="group"
                >
                  {side[0] && (
                    <SecondaryStory item={side[0]} now={now} ratio="3 / 2" showCategory />
                  )}
                  {side[1] && (
                    <article className="border-t border-border pt-6">
                      <StoryMeta item={side[1]} now={now} showCategory />
                      <h3 className="mt-2 text-[1.4rem] font-semibold italic leading-[1.12] text-ink sm:text-[1.55rem]">
                        <StoryLink item={side[1]}>{side[1].title}</StoryLink>
                      </h3>
                      {side[1].description && (
                        <p className="mt-2.5 line-clamp-4 font-serif text-[0.96rem] leading-relaxed text-muted-foreground">
                          {side[1].description}
                        </p>
                      )}
                    </article>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ALSO LEADING NOW — 4 numbered items */}
          {ranked.length > 0 && (
            <section
              aria-labelledby="also-h"
              className="mt-12 bg-ice px-5 py-7 sm:mt-14 sm:px-8 sm:py-8"
            >
              <h2 id="also-h" className="label-caps mb-6 text-navy">
                {t.home.alsoLeading}
              </h2>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                {ranked.map((s, i) => (
                  <NumberedStory key={s.id} item={s} now={now} n={i + 1} />
                ))}
              </div>
            </section>
          )}

          {/* VIETNAM (mosaic) + ECONOMY (text-led policy desk) */}
          {(vietnamStories.length > 0 || economyStories.length > 0) && (
            <section
              aria-label={t.home.desksHeading}
              className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-0 lg:divide-x lg:divide-border"
            >
              {vietnamStories.length > 0 && (
                <div className="lg:pr-10">
                  <SectionRule id="desk-vietnam" title={catLabel("vietnam")} toCategory="vietnam" />
                  <div className="mt-6 grid gap-7 sm:grid-cols-2">
                    {vietnamStories[0] && (
                      <div className="sm:col-span-2">
                        <SecondaryStory
                          item={vietnamStories[0]}
                          now={now}
                          ratio="16 / 9"
                          showCategory={false}
                          minImageWidth={720}
                          minImageHeight={405}
                        />
                      </div>
                    )}
                    {vietnamStories.slice(1).map((s) => (
                      <SecondaryStory
                        key={s.id}
                        item={s}
                        now={now}
                        ratio="4 / 3"
                        showCategory={false}
                      />
                    ))}
                  </div>
                </div>
              )}

              {economyStories.length > 0 && (
                <div className="lg:pl-10">
                  <SectionRule id="desk-economy" title={catLabel("economy")} toCategory="economy" />
                  <div className="mt-6 space-y-6">
                    {economyStories[0] && <FeatureTextStory item={economyStories[0]} now={now} />}
                    {economyStories.slice(1).map((s) => (
                      <article key={s.id} className="border-t border-border pt-5">
                        <StoryMeta item={s} now={now} />
                        <h3 className="mt-2 text-[1.2rem] font-semibold leading-snug text-ink">
                          <StoryLink item={s}>{s.title}</StoryLink>
                        </h3>
                        {s.description && (
                          <p className="mt-2 line-clamp-2 font-serif text-[0.95rem] leading-relaxed text-muted-foreground">
                            {s.description}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* WORLD — wide visual strip */}
          {worldStories.length > 0 && (
            <section aria-labelledby="desk-world" className="mt-14 lg:mt-16">
              <SectionRule id="desk-world" title={catLabel("world")} toCategory="world" />
              <div className="mt-6 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
                {worldStories.map((s) => (
                  <div key={s.id} className="md:px-6 md:first:pl-0 md:last:pr-0">
                    <SecondaryStory item={s} now={now} ratio="16 / 10" showCategory={false} />
                    {s.description && (
                      <p className="mt-2.5 line-clamp-3 font-serif text-[0.94rem] leading-relaxed text-muted-foreground">
                        {s.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FINANCE + BUSINESS & MARKETS — dense numbered desks */}
          {(financeStories.length > 0 || marketStories.length > 0) && (
            <section className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
              {financeStories.length > 0 && (
                <div className="lg:pr-10">
                  <SectionRule id="desk-finance" title={catLabel("finance")} toCategory="finance" />
                  <div className="mt-5">
                    {financeStories.map((s, idx) => (
                      <DenseNumberedRow key={s.id} item={s} now={now} n={idx + 1} />
                    ))}
                  </div>
                </div>
              )}
              {marketStories.length > 0 && (
                <div className="lg:pl-10">
                  <SectionRule id="desk-markets" title={catLabel("markets")} toCategory="markets" />
                  <div className="mt-5">
                    {marketStories.map((s, idx) => (
                      <DenseNumberedRow key={s.id} item={s} now={now} n={idx + 1} />
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* BROWSE SECTIONS — navigation only */}
          <section
            aria-labelledby="browse-sections-h"
            className="mt-14 border-y border-ink bg-ice/55 px-5 py-7 sm:mt-16 sm:px-8 sm:py-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="browse-sections-h"
                className="font-display text-[1.5rem] font-bold italic text-ink sm:text-[1.75rem]"
              >
                {t.home.browseSectionsTitle}
              </h2>
              <p className="meta max-w-xl">{t.home.browseSectionsNote}</p>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-border">
              {sectionShortcuts.map(({ id, latestItem }) => (
                <div
                  key={id}
                  className="flex flex-col justify-between lg:px-4 lg:first:pl-0 lg:last:pr-0"
                >
                  <div>
                    <Link
                      to="/section/$category"
                      params={{ category: id }}
                      className="kicker inline-flex items-center gap-1.5 hover:text-navy"
                    >
                      {catLabel(id)}
                      <span aria-hidden>→</span>
                    </Link>
                    {latestItem && (
                      <p className="mt-2 font-display text-[0.98rem] font-semibold leading-snug text-ink">
                        <StoryLink item={latestItem}>{latestItem.title}</StoryLink>
                      </p>
                    )}
                  </div>
                  {latestItem && <p className="meta mt-2">{latestItem.source}</p>}
                </div>
              ))}
            </div>
          </section>

          {/* LATEST STREAM + SIDEBAR */}
          {latest.length > 0 && (
            <section
              aria-labelledby="latest-h"
              className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
            >
              <div>
                <SectionRule id="latest-h" title={t.home.latest} />
                <div id="latest-stream" className="mt-6">
                  {latest.slice(0, latestLimit).map((s) => (
                    <StoryRow key={s.id} item={s} now={now} showCategory />
                  ))}
                </div>
                {latest.length > LATEST_PAGE_SIZE && (
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
                    <button
                      type="button"
                      aria-controls="latest-stream"
                      aria-expanded={latestLimit >= latest.length}
                      onClick={() =>
                        setLatestLimit((current) =>
                          nextLatestVisibleCount(Math.min(current, latest.length), latest.length),
                        )
                      }
                      className="meta border border-ink px-4 py-2 font-semibold text-ink transition-colors hover:bg-ink hover:text-background"
                    >
                      {latestLimit < latest.length ? t.home.showMore : t.home.showLess}
                    </button>
                    {latestLimit < latest.length && (
                      <span className="meta">
                        {t.home.latestRemaining(latest.length - latestLimit)}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <aside className="hidden lg:block">
                <div className="sticky top-6 space-y-6">
                  <div className="bg-navy p-6 text-primary-foreground">
                    <p className="label-caps text-sky">{t.home.aboutTitle}</p>
                    <p className="mt-3 font-serif text-[1rem] leading-relaxed text-primary-foreground/85">
                      {t.home.aboutBody}
                    </p>
                    <Link
                      to="/sources"
                      className="mt-4 inline-block font-sans text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-sky hover:text-primary-foreground"
                    >
                      {t.nav.sourcesMethod} →
                    </Link>
                  </div>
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