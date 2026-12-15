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

type DailyEditorialArtworkProps = { now: number | null };

function DailyEditorialArtwork({ now }: DailyEditorialArtworkProps) {
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now ?? Date.UTC(2026, 11, 15));
  const [year, month, day] = dateKey.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const scene = ((dayNumber % 5) + 5) % 5;
  const themes = ["GLOBAL TRADE", "ENERGY SHIFT", "THE CITY ECONOMY", "DIGITAL FRONTIER", "A CHANGING WORLD"];

  return (
    <div className="eco-daily-art" role="img" aria-label={`EcoFin daily editorial illustration: ${themes[scene]}`}>
      <svg className="eco-daily-artwork" viewBox="0 0 640 210" aria-hidden="true">
        <defs>
          <linearGradient id="eco-paper" x2="0" y2="1"><stop stopColor="#f2e7cf"/><stop offset="1" stopColor="#d9c8a7"/></linearGradient>
          <linearGradient id="eco-sea" x2="0" y2="1"><stop stopColor="#7ba9b0"/><stop offset="1" stopColor="#315f73"/></linearGradient>
          <pattern id="eco-grain" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".65" fill="#4c4032" opacity=".18"/><circle cx="9" cy="10" r=".5" fill="#fff" opacity=".45"/></pattern>
        </defs>
        <rect width="640" height="210" fill="url(#eco-paper)"/>
        <path d="M0 145 Q110 122 220 146 T440 139 T640 132 V210 H0Z" fill="#c6b28d"/>
        {scene === 0 && <g stroke="#293e4b" strokeWidth="2" strokeLinejoin="round">
          <path d="M0 144 L72 132 110 142 148 122 202 143 242 130 294 146 350 130 405 144 470 128 520 145 580 128 640 141 V210 H0Z" fill="url(#eco-sea)"/>
          <path d="M80 135 L510 135 474 177 124 177Z" fill="#b64c3d"/><path d="M135 135V91H211V135M219 135V75H298V135M306 135V98H380V135M388 135V83H466V135" fill="#e0a65f"/>
          <path d="M142 101h62M226 87h65M314 109h60M397 94h57" stroke="#f7e7c9" strokeWidth="4"/>
          <path d="M120 177H490L528 188H90Z" fill="#283f4a"/><path d="M80 192Q170 184 260 194T440 191T640 194" fill="none" stroke="#f6e6c9" strokeWidth="3"/>
          <path d="M500 54l25-19 26 19-8 43h-35Z" fill="#4d7181"/><path d="M526 35V14" stroke="#293e4b" strokeWidth="3"/>
        </g>}
        {scene === 1 && <g stroke="#35434a" strokeWidth="2" strokeLinejoin="round">
          <circle cx="475" cy="64" r="35" fill="#d47b45"/><path d="M0 152Q115 131 250 150T640 143V210H0Z" fill="#647f70"/>
          <path d="M72 156L110 83 150 156Z" fill="#3c5050"/><path d="M110 83V46M98 55h24" strokeWidth="4"/>
          <path d="M270 159Q310 105 350 159" fill="none" stroke="#273d47" strokeWidth="8"/><path d="M310 154V88M296 106l14-18 14 18" fill="none" stroke="#d8e0d0" strokeWidth="4"/>
          <path d="M400 158L425 112 448 158Z" fill="#bd573e"/><path d="M445 157L470 101 495 157Z" fill="#d9a35e"/>
          <path d="M535 155l-15-36 15-30 15 30-15 36" fill="#e5c18c"/><path d="M535 89V51" strokeWidth="3"/>
          <path d="M0 184Q90 172 180 186T360 184T540 183T640 188" fill="none" stroke="#e6d4af" strokeWidth="4"/>
        </g>}
        {scene === 2 && <g stroke="#34424a" strokeWidth="2" strokeLinejoin="round">
          <path d="M0 158V106H65V158M70 158V64H126V158M132 158V88H185V158M190 158V43H256V158M262 158V96H310V158M316 158V70H380V158M386 158V111H430V158" fill="#587989"/>
          <path d="M0 158H440V210H0Z" fill="#b76c4d"/><path d="M24 122h16m-16 12h16m51-53h18m-18 13h18m-18 13h18m72-45h24m-24 13h24m-24 13h24m-24 13h24m79-5h18m-18 13h18" stroke="#e8d7b8" strokeWidth="4"/>
          <path d="M470 210Q475 140 520 118Q565 140 570 210" fill="#58725f"/><path d="M520 126V48M520 90l-32-25m32 37 32-35" fill="none" stroke="#354d45" strokeWidth="5"/>
          <circle cx="520" cy="38" r="17" fill="#d9a45f"/><path d="M442 170h198" stroke="#e9d8b9" strokeWidth="4"/>
        </g>}
        {scene === 3 && <g stroke="#34434c" strokeWidth="2" strokeLinejoin="round">
          <path d="M0 164L72 145 140 161 220 132 300 159 375 136 450 156 520 126 640 150V210H0Z" fill="#6f8b8d"/>
          <rect x="210" y="38" width="220" height="130" rx="10" fill="#263e4d"/><rect x="222" y="50" width="196" height="106" rx="5" fill="#d8b878"/>
          <path d="M250 75h140M250 92h100M250 109h120" stroke="#f5e8cb" strokeWidth="5"/>
          <circle cx="360" cy="130" r="16" fill="#bd553e"/><path d="M360 114v32m-16-16h32" stroke="#f4e4c6" strokeWidth="3"/>
          <path d="M70 100l34-35 34 35v52H70Z" fill="#d18b58"/><path d="M104 65V35m-12 14h24" strokeWidth="4"/>
          <path d="M490 153V77l38-24 38 24v76Z" fill="#d8a75e"/><path d="M510 94h36m-36 17h36m-36 17h36" stroke="#f4e4c6" strokeWidth="4"/>
        </g>}
        {scene === 4 && <g stroke="#34434c" strokeWidth="2" strokeLinejoin="round">
          <circle cx="320" cy="102" r="76" fill="#6e9ca3"/><path d="M264 55l27-16 19 13-5 21-24 7-17 23-13-10 4-23Zm76-12 31 7 17 24-17 13-21-9-15-20Zm-12 65 25-9 24 16-9 33-23 20-17-18Z" fill="#d9c28f" stroke="none"/>
          <path d="M0 168Q120 146 220 166T430 164T640 163V210H0Z" fill="#b87c55"/>
          <path d="M60 157l35-51 35 51m-17-24 17-27 18 27" fill="none" stroke="#526f5d" strokeWidth="6"/>
          <path d="M500 154V91h60v63m-48-47h36m-36 15h36m-36 15h36" fill="#d6a65d"/>
        </g>}
        <rect width="640" height="210" fill="url(#eco-grain)" opacity=".65"/>
        <path d="M12 12h616v186H12Z" fill="none" stroke="#3d4140" strokeWidth="1.2" opacity=".42"/>
      </svg>
      <div className="eco-daily-art-caption"><span>ILLUSTRATION OF THE DAY</span><strong>{themes[scene]}</strong><small>{dateKey.split("-").reverse().join(".")}</small></div>
      <span className="eco-daily-art-mark">EF / DAILY</span>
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
          <section aria-labelledby="top-stories-h" className="mt-7 sm:mt-8">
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
              <DailyEditorialArtwork now={now} />
            </div>
            <div className="eco-feature-rule" aria-hidden="true"><span>✦</span></div>
            <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-0 lg:divide-x lg:divide-border">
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
              className="mt-9 border-y border-cobalt/25 bg-white/75 px-5 py-6 sm:mt-10 sm:px-8 sm:py-7"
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
              className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-0 lg:divide-x lg:divide-border"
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
            <section aria-labelledby="desk-world" className="mt-10 lg:mt-12">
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
            <section className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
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

          {/* PERSONALIZED NEWS — account-based preferences */}
          <section
            aria-labelledby="for-you-h"
            className="mt-10 border-y border-cobalt/30 bg-[#e8eef5]/85 px-5 py-6 sm:mt-12 sm:px-8 sm:py-7"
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
              className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
            >
              <div>
                <SectionRule id="latest-h" title={t.home.latest} />
                <div className="mt-6">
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
