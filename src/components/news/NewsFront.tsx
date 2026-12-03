import { Link } from "@tanstack/react-router";
import { CATEGORIES } from "@/lib/news/sources";
import type { NewsItem, NewsMeta } from "@/lib/news/types";
import { useNow } from "@/lib/news/time";
import { Freshness } from "./Freshness";
import {
  LeadStory,
  NumberedStory,
  SecondaryStory,
  StoryLink,
  StoryMeta,
  StoryRow,
  dedupeImages,
} from "./Story";

export function EmptyNews({ message }: { message: string }) {
  return (
    <div className="border-y-2 border-ink bg-ice/50 py-16 text-center">
      <p className="font-display text-2xl italic text-ink">{message}</p>
      <p className="meta mt-3">
        EcoFin only shows stories it has fetched from publishers. Nothing is filled in with sample
        content.
      </p>
    </div>
  );
}

function SectionLabel({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="label-caps flex items-center gap-3 border-t-2 border-ink pt-3">
      <span aria-hidden className="h-2 w-2 bg-cobalt" />
      {children}
    </h2>
  );
}

const SECTION_RATIOS = ["1 / 1", "4 / 5", "3 / 2", "16 / 10", "5 / 4"];

export function NewsFront({
  items: raw,
  meta,
  title,
  showCategory = true,
}: {
  items: NewsItem[];
  meta: NewsMeta;
  title?: string;
  showCategory?: boolean;
}) {
  const now = useNow();
  const items = dedupeImages(raw);
  const lead = items.find((i) => i.image) ?? items[0];
  const rest = items.filter((i) => i !== lead);
  const sideImg = rest.find((i) => i.image) ?? rest[0];
  const sideText = rest.find((i) => i !== sideImg);
  const side = [sideImg, sideText].filter((i): i is NewsItem => !!i);
  const ranked = rest.filter((i) => !side.includes(i)).slice(0, 4);
  const used = new Set([lead, ...side, ...ranked].filter(Boolean).map((i) => i!.id));
  const pool = rest.filter((i) => !used.has(i.id));

  const sections = showCategory
    ? CATEGORIES.map((c) => ({
        c,
        list: pool.filter((i) => i.category === c.id).slice(0, 3),
      })).filter((s) => s.list.length > 0)
    : [];
  sections.forEach((s) => s.list.forEach((i) => used.add(i.id)));
  const latest = pool.filter((i) => !used.has(i.id));

  return (
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <Freshness meta={meta} />
      {title && (
        <header className="mt-10 grid gap-4 border-b border-ink pb-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <p className="kicker">Section</p>
            <h1 className="mt-2 text-[3.2rem] font-bold italic leading-[0.95] tracking-[-0.03em] text-ink sm:text-[4.6rem]">
              {title}
            </h1>
          </div>
          <p className="meta sm:text-right">
            {raw.length} {raw.length === 1 ? "story" : "stories"} in current feeds
            <br />
            newest first
          </p>
        </header>
      )}
      {!lead ? (
        <div className="mt-10">
          <EmptyNews message="No stories could be loaded from the feeds right now. Please check again shortly." />
        </div>
      ) : (
        <>
          <section
            aria-label="Top story"
            className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-0 lg:divide-x lg:divide-border"
          >
            <div className="lg:pr-10">
              <LeadStory item={lead} now={now} asH1={!title} />
            </div>
            {side.length > 0 && (
              <div
                className="flex flex-col gap-8 lg:pl-10"
                aria-label="More top stories"
                role="group"
              >
                <SecondaryStory
                  item={side[0]!}
                  now={now}
                  ratio="3 / 2"
                  showCategory={showCategory}
                />
                {side[1] && (
                  <article className="border-t border-border pt-6">
                    <StoryMeta item={side[1]} now={now} showCategory={showCategory} />
                    <h3 className="mt-2 text-[1.6rem] font-semibold italic leading-[1.1] text-ink">
                      <StoryLink item={side[1]}>{side[1].title}</StoryLink>
                    </h3>
                    {side[1].description && (
                      <p className="mt-3 line-clamp-4 font-serif text-[0.98rem] leading-relaxed text-muted-foreground">
                        {side[1].description}
                      </p>
                    )}
                  </article>
                )}
              </div>
            )}
          </section>

          {ranked.length > 0 && (
            <section aria-labelledby="also-h" className="mt-14 bg-ice px-6 py-8 sm:px-8">
              <h2 id="also-h" className="label-caps mb-6 text-navy">
                Also leading now
              </h2>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {ranked.map((s, i) => (
                  <NumberedStory key={s.id} item={s} now={now} n={i + 1} />
                ))}
              </div>
            </section>
          )}

          {sections.length > 0 && (
            <section aria-labelledby="sections-h" className="mt-16">
              <SectionLabel id="sections-h">From the sections</SectionLabel>
              <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-border">
                {sections.map(({ c, list }, idx) => (
                  <div key={c.id} className="lg:px-5 lg:first:pl-0 lg:last:pr-0">
                    <Link
                      to="/section/$category"
                      params={{ category: c.id }}
                      className="group/s mb-4 flex items-baseline justify-between font-display text-[1.35rem] font-bold italic text-ink"
                    >
                      {c.label}
                      <span
                        aria-hidden
                        className="text-cobalt transition-transform group-hover/s:translate-x-1"
                      >
                        →
                      </span>
                    </Link>
                    <SecondaryStory
                      item={list[0]!}
                      now={now}
                      ratio={SECTION_RATIOS[idx % SECTION_RATIOS.length] ?? "4 / 3"}
                      showCategory={false}
                    />
                    {list.slice(1).map((s) => (
                      <h3
                        key={s.id}
                        className="mt-4 border-t border-border pt-3 text-[1rem] font-semibold leading-snug text-ink"
                      >
                        <StoryLink item={s}>{s.title}</StoryLink>
                      </h3>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}

          {latest.length > 0 && (
            <section
              aria-labelledby="latest-h"
              className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
            >
              <div>
                <SectionLabel id="latest-h">Latest</SectionLabel>
                <div className="mt-6">
                  {latest.map((s) => (
                    <StoryRow key={s.id} item={s} now={now} showCategory={showCategory} />
                  ))}
                </div>
              </div>
              <aside className="hidden lg:block">
                <div className="sticky top-6 space-y-6">
                  <div className="bg-navy p-6 text-primary-foreground">
                    <p className="label-caps text-sky">About these stories</p>
                    <p className="mt-3 font-serif text-[1rem] leading-relaxed text-primary-foreground/85">
                      Every headline here is the publisher's own, with its original publication
                      time. Excerpts are taken from the publisher's feed. Follow any story to read
                      the full report at its source.
                    </p>
                    <Link
                      to="/sources"
                      className="mt-4 inline-block font-sans text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-sky hover:text-primary-foreground"
                    >
                      Sources &amp; method →
                    </Link>
                  </div>
                  <nav aria-label="Browse sections" className="border-t-2 border-ink pt-3">
                    <p className="label-caps">Browse</p>
                    <ul className="mt-2">
                      {CATEGORIES.map((c) => (
                        <li key={c.id} className="border-b border-border">
                          <Link
                            to="/section/$category"
                            params={{ category: c.id }}
                            className="flex justify-between py-2.5 font-display text-[1.1rem] text-ink transition-colors hover:text-cobalt"
                            activeProps={{ className: "italic text-cobalt" }}
                          >
                            {c.label} <span aria-hidden>→</span>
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
