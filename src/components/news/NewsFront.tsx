import type { NewsItem, NewsMeta } from "@/lib/news/types";
import { useNow } from "@/lib/news/time";
import { Freshness } from "./Freshness";
import { LeadStory, SecondaryStory, StoryRow } from "./Story";

export function EmptyNews({ message }: { message: string }) {
  return (
    <div className="border-y border-border py-16 text-center">
      <p className="font-serif text-xl text-ink">{message}</p>
      <p className="meta mt-2">
        EcoFin only shows stories it has fetched from publishers. Nothing is filled in with sample
        content.
      </p>
    </div>
  );
}

export function NewsFront({
  items,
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
  const lead = items.find((i) => i.image) ?? items[0];
  const rest = items.filter((i) => i !== lead);
  const secondary = rest.slice(0, 3);
  const latest = rest.slice(3);
  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
      <Freshness meta={meta} />
      {title && (
        <h1 className="mt-10 border-b border-ink pb-3 text-[2.4rem] font-medium leading-none text-ink">
          {title}
        </h1>
      )}
      {!lead ? (
        <div className="mt-10">
          <EmptyNews message="No stories could be loaded from the feeds right now. Please check again shortly." />
        </div>
      ) : (
        <>
          <section aria-label="Top story" className="mt-10">
            <LeadStory item={lead} now={now} asH1={!title} />
          </section>
          {secondary.length > 0 && (
            <section
              aria-label="More top stories"
              className="mt-12 grid gap-8 border-t border-border pt-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border"
            >
              {secondary.map((s) => (
                <div key={s.id} className="sm:px-6 sm:first:pl-0 sm:last:pr-0">
                  <SecondaryStory item={s} now={now} />
                </div>
              ))}
            </section>
          )}
          {latest.length > 0 && (
            <section
              aria-labelledby="latest-h"
              className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]"
            >
              <div>
                <h2
                  id="latest-h"
                  className="mb-6 border-b border-ink pb-2 font-sans text-[0.75rem] font-bold uppercase tracking-[0.16em] text-ink"
                >
                  Latest
                </h2>
                {latest.map((s) => (
                  <StoryRow key={s.id} item={s} now={now} showCategory={showCategory} />
                ))}
              </div>
              <aside className="hidden lg:block">
                <div className="sticky top-6 border-t border-ink pt-3">
                  <p className="font-sans text-[0.75rem] font-bold uppercase tracking-[0.16em] text-ink">
                    About these stories
                  </p>
                  <p className="mt-3 font-serif text-[0.98rem] leading-relaxed text-muted-foreground">
                    Every headline here is the publisher's own, with its original publication time.
                    Excerpts are taken from the publisher's feed. Follow any story to read the full
                    report at its source.
                  </p>
                </div>
              </aside>
            </section>
          )}
        </>
      )}
    </div>
  );
}
