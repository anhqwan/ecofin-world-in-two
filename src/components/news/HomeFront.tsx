import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/i18n/context";
import { CATEGORIES, type CategoryId } from "@/lib/news/sources";
import type { NewsItem, NewsMeta } from "@/lib/news/types";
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
import { UserPickPanel } from "./UserPickPanel";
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
  StoryImage,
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
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-sky/30 pt-4">
      <div className="min-w-0">
        <p className="kicker mb-2 flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-8 rounded-full bg-sky/80 shadow-[0_0_10px_rgba(125,190,220,.35)]" />
          ECOFIN / THE DESK
        </p>
        <h2 id={id} className="font-display text-[1.95rem] font-bold leading-none tracking-[-0.045em] text-ink sm:text-[2.4rem]">
          {title}
        </h2>
      </div>
      <div className="ml-auto flex max-w-full flex-wrap items-end justify-end gap-4">
        {note && <span className="meta text-right">{note}</span>}
        {toCategory && (
          <Link
            to="/section/$category"
            params={{ category: toCategory }}
            className="mb-0.5 inline-flex items-center gap-2 border-b border-sky/50 pb-1 font-sans text-[0.68rem] font-bold uppercase tracking-[0.14em] text-cobalt transition-colors hover:border-ink hover:text-ink"
          >
            {t.home.viewAll}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function HomeFront({ items: raw, meta }: { items: NewsItem[]; meta: NewsMeta }) {
  const now = useNow();
  const { t, catLabel } = useLang();
  const selection = selectTopStories(raw);
  const displayOrder = [...selection.top, ...raw.filter((item) => !selection.topIds.has(item.id))];
  const items = dedupeImages(displayOrder, new Set(), raw);
  const displayById = new Map(items.map((item) => [item.id, item]));
  const rankedTop = selection.top.map((item) => displayById.get(item.id) ?? item);
  const leadCandidates = [
    ...rankedTop,
    ...items.filter((item) => !selection.topIds.has(item.id) && Boolean(item.image)),
  ];
  const candidateImages = leadCandidates.flatMap((item) => [item.image, item.imageOriginal]);
  const measurements = useImageDimensions(candidateImages);
  const lead = chooseAdequateLead(
    leadCandidates,
    measurements,
    LEAD_IMAGE_MIN,
    (item) => !item.sourceId.startsWith("cafef-"),
  );
  const heroItem = lead ? { ...lead } : undefined;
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
  if (lead?.id) used.add(lead.id);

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
  const dailyPicks = items
    .filter(
      (item) =>
        !selection.topIds.has(item.id) &&
        item.id !== lead?.id &&
        Boolean(item.image || item.imageOriginal),
    )
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-[1160px] px-0">
      <Freshness meta={meta} />

      {!heroItem ? (
        <div className="mt-10">
          <EmptyNews message={t.home.empty} />
        </div>
      ) : (
        <>
          {/* TOP STORIES — automatic recency ranking with a source cap */}
          <section aria-labelledby="top-stories-h" className="eco-top-stories mt-3 sm:mt-4">
            <div className="eco-feature-heading">
              <div className="eco-feature-heading-main">
                <div className="min-w-0">
                  <p className="eco-feature-kicker">ECOFIN / THE DESK</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2.5 rounded-sm border border-[#8f1422] bg-[#c51f32] px-3.5 py-2 font-sans text-[0.78rem] font-black uppercase tracking-[0.2em] text-white shadow-[0_5px_16px_rgba(197,31,50,.28)] ring-1 ring-[#c51f32]/20" aria-label="Đang cập nhật trực tiếp">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-90 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_2px_rgba(255,255,255,.25)]" />
                      </span>
                      LIVE
                    </span>
                    <h2 id="top-stories-h" className="eco-feature-title">{t.home.topStories}</h2>
                  </div>
                </div>
              </div>
            {dailyPicks.length > 0 && (
              <div className="eco-picks-strip" aria-label="Gợi ý tin đọc hôm nay">
                {dailyPicks.map((item) => (
                  <article key={item.id} className="eco-pick-card">
                    <div className="eco-pick-copy">
                      <span className="eco-pick-category">{catLabel(item.category)}</span>
                      <h3 className="eco-pick-title">
                        <StoryLink item={item}>{item.title}</StoryLink>
                      </h3>
                    </div>
                    <StoryImage
                      item={item}
                      ratio="1 / 1"
                      className="eco-pick-image"
                      minWidth={100}
                      minHeight={100}
                    />
                  </article>
                ))}
              </div>
            )}
            </div>
            <div className="eco-feature-rule" aria-hidden="true"><span>✦</span></div>
            <div className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-0 lg:divide-x lg:divide-border">
              <div className="lg:pr-10">
                <LeadStory item={heroItem} now={now} asH1 editorial showImageCredit={showLeadCredit} />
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
              className="mt-6 border-y border-cobalt/25 bg-white/75 px-5 py-5 sm:mt-7 sm:px-8 sm:py-6"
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

          <UserPickPanel candidates={rankedTop} />

          {/* VIETNAM (mosaic) + ECONOMY (text-led policy desk) */}
          {(vietnamStories.length > 0 || economyStories.length > 0) && (
            <section
              aria-label={t.home.desksHeading}
              className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-0 lg:divide-x lg:divide-border"
            >
              {vietnamStories.length > 0 && (
                <div className="lg:pr-10">
                  <SectionRule id="desk-vietnam" title={catLabel("vietnam")} toCategory="vietnam" />
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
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
                  <div className="mt-4 space-y-5">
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
            <section aria-labelledby="desk-world" className="mt-6 lg:mt-8">
              <SectionRule id="desk-world" title={catLabel("world")} toCategory="world" />
              <div className="mt-4 grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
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
            <section className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
              {financeStories.length > 0 && (
                <div className="lg:pr-10">
                  <SectionRule id="desk-finance" title={catLabel("finance")} toCategory="finance" />
                  <div className="mt-4">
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

          {/* PERSONALIZED NEWS — account-based preferences */}
          <section
            aria-labelledby="for-you-h"
            className="mt-6 border-y border-cobalt/30 bg-[#e8eef5]/85 px-5 py-5 sm:mt-8 sm:px-8 sm:py-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="kicker">ECOFIN PERSONAL</p>
                <h2 id="for-you-h" className="mt-2 font-display text-[1.75rem] font-bold italic text-ink sm:text-[2rem]">
                  Dành riêng cho bạn
                </h2>
                <p className="meta mt-2 max-w-xl">Theo dõi các chủ đề, doanh nghiệp và xu hướng bạn quan tâm — đồng bộ theo tài khoản EcoFin.</p>
              </div>
              <Link to="/for-you" className="inline-flex items-center gap-2 border border-ink px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-background">
                Cá nhân hoá bảng tin <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          {/* LATEST STREAM + SIDEBAR */}
          {latest.length > 0 && (
            <section
              aria-labelledby="latest-h"
              className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
            >
              <div>
                <SectionRule id="latest-h" title={t.home.latest} />
                <div className="mt-4">
                  {latest.map((s) => (
                    <StoryRow key={s.id} item={s} now={now} showCategory />
                  ))}
                </div>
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
