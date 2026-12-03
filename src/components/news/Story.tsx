import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { categoryLabel } from "@/lib/news/sources";
import type { NewsItem } from "@/lib/news/types";
import { absTime, relTime } from "@/lib/news/time";

/** Typographic stand-in when a story has no image or it fails to load. Uses only real data. */
export function ImageFallback({
  item,
  ratio,
  className = "",
  tone = "ice",
}: {
  item: NewsItem;
  ratio: string;
  className?: string;
  tone?: "ice" | "navy";
}) {
  const dark = tone === "navy";
  return (
    <div
      aria-hidden
      style={{ aspectRatio: ratio }}
      className={`relative flex flex-col justify-between overflow-hidden p-4 ${
        dark ? "bg-navy text-primary-foreground" : "bg-ice text-navy"
      } ${className}`}
    >
      <span className={`kicker ${dark ? "text-sky" : ""}`}>{categoryLabel(item.category)}</span>
      <span
        className={`pointer-events-none absolute -bottom-[0.18em] right-2 font-display text-[7rem] font-bold italic leading-none ${
          dark ? "text-sky/25" : "text-sky/60"
        }`}
      >
        {item.source.charAt(0)}
      </span>
      <span className="relative">
        <span className={`block h-px w-10 ${dark ? "bg-sky" : "bg-cobalt"}`} />
        <span className="mt-2 block font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em]">
          {item.source}
        </span>
      </span>
    </div>
  );
}

export function StoryImage({
  item,
  ratio,
  priority = false,
  className = "",
  fallback = true,
}: {
  item: NewsItem;
  ratio: string;
  priority?: boolean;
  className?: string;
  fallback?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!item.image || failed)
    return fallback ? <ImageFallback item={item} ratio={ratio} className={className} /> : null;
  return (
    <div className={`overflow-hidden bg-ice ${className}`} style={{ aspectRatio: ratio }}>
      <img
        src={item.image}
        alt=""
        referrerPolicy="no-referrer"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => setFailed(true)}
        className="img-zoom h-full w-full object-cover group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function StoryMeta({
  item,
  now,
  showCategory = false,
  className = "",
}: {
  item: NewsItem;
  now: number | null;
  showCategory?: boolean;
  className?: string;
}) {
  return (
    <p className={`meta flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      {showCategory && <span className="kicker">{categoryLabel(item.category)}</span>}
      {showCategory && <span aria-hidden className="h-2.5 w-px bg-border" />}
      <span className="font-semibold text-navy">{item.source}</span>
      <span aria-hidden>·</span>
      <time dateTime={item.publishedAt} title={absTime(item.publishedAt)}>
        {now ? relTime(item.publishedAt, now) : absTime(item.publishedAt)}
      </time>
    </p>
  );
}

export const StoryLink = ({
  item,
  children,
  className = "",
}: {
  item: NewsItem;
  children: React.ReactNode;
  className?: string;
}) => (
  <Link to="/story/$id" params={{ id: item.id }} className={`headline-link ${className}`}>
    {children}
  </Link>
);

/** Asymmetric hero: big crop with headline set beneath in display serif. */
export function LeadStory({
  item,
  now,
  asH1 = false,
}: {
  item: NewsItem;
  now: number | null;
  asH1?: boolean;
}) {
  const Heading = asH1 ? "h1" : "h2";
  return (
    <article className="group rise">
      <StoryImage item={item} ratio="16 / 10" priority />
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
        <div>
          <StoryMeta item={item} now={now} showCategory />
          <Heading className="mt-3 text-[2.2rem] font-semibold leading-[1.04] tracking-[-0.02em] text-ink sm:text-[3.2rem]">
            <StoryLink item={item}>{item.title}</StoryLink>
          </Heading>
        </div>
        {item.description && (
          <p className="border-l-2 border-cobalt pl-4 font-serif text-[1rem] italic leading-relaxed text-foreground/80 lg:mt-8 line-clamp-6">
            {item.description}
          </p>
        )}
      </div>
    </article>
  );
}

/** Image-led secondary with varying crop. */
export function SecondaryStory({
  item,
  now,
  ratio = "4 / 3",
  showCategory = true,
}: {
  item: NewsItem;
  now: number | null;
  ratio?: string;
  showCategory?: boolean;
}) {
  return (
    <article className="group">
      <StoryImage item={item} ratio={ratio} className="mb-4" />
      <StoryMeta item={item} now={now} showCategory={showCategory} />
      <h3 className="mt-2 text-[1.3rem] font-semibold leading-[1.15] text-ink">
        <StoryLink item={item}>{item.title}</StoryLink>
      </h3>
    </article>
  );
}

/** Text-only headline with index numeral, for the ranked band. */
export function NumberedStory({ item, now, n }: { item: NewsItem; now: number | null; n: number }) {
  return (
    <article className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
      <span className="font-display text-[2.6rem] font-bold italic leading-[0.8] text-cobalt/80">
        {n}
      </span>
      <div className="min-w-0">
        <h3 className="text-[1.1rem] font-semibold leading-[1.2] text-ink">
          <StoryLink item={item}>{item.title}</StoryLink>
        </h3>
        <StoryMeta item={item} now={now} className="mt-2" />
      </div>
    </article>
  );
}

export function StoryRow({
  item,
  now,
  showCategory = true,
}: {
  item: NewsItem;
  now: number | null;
  showCategory?: boolean;
}) {
  return (
    <article className="group grid grid-cols-[minmax(0,1fr)_auto] gap-5 border-b border-border py-5 first:pt-0">
      <div className="min-w-0">
        <StoryMeta item={item} now={now} showCategory={showCategory} />
        <h3 className="mt-1.5 text-[1.15rem] font-semibold leading-snug text-ink sm:text-[1.3rem]">
          <StoryLink item={item}>{item.title}</StoryLink>
        </h3>
        {item.description && (
          <p className="mt-1.5 line-clamp-2 font-serif text-[0.95rem] leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
      </div>
      {item.image ? (
        <StoryImage item={item} ratio="1 / 1" fallback={false} className="w-20 shrink-0 sm:w-28" />
      ) : (
        <span />
      )}
    </article>
  );
}

/** Drop repeated image URLs on one page (UI only; data untouched). */
export function dedupeImages(items: NewsItem[], seen = new Set<string>()): NewsItem[] {
  return items.map((i) => {
    if (!i.image) return i;
    if (seen.has(i.image)) {
      const { image: _drop, ...noImage } = i;
      return noImage;
    }
    seen.add(i.image);
    return i;
  });
}

export function StorySkeleton() {
  return (
    <div
      className="mx-auto max-w-[1240px] px-5 pt-10 sm:px-8"
      aria-busy="true"
      aria-label="Loading stories"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <div>
          <div className="skeleton aspect-[16/10]" />
          <div className="skeleton mt-5 h-10 w-4/5" />
          <div className="skeleton mt-3 h-10 w-3/5" />
        </div>
        <div className="space-y-6">
          {[0, 1, 2].map((k) => (
            <div key={k} className="skeleton h-28" />
          ))}
        </div>
      </div>
    </div>
  );
}
