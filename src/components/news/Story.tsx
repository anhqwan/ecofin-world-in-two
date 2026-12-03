import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { categoryLabel } from "@/lib/news/sources";
import type { NewsItem } from "@/lib/news/types";
import { absTime, relTime } from "@/lib/news/time";

export function StoryImage({
  src,
  ratio,
  priority = false,
  className = "",
}: {
  src: string;
  ratio: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div className={`overflow-hidden bg-muted ${className}`} style={{ aspectRatio: ratio }}>
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover grayscale-[15%]"
      />
    </div>
  );
}

export function StoryMeta({
  item,
  now,
  showCategory = false,
}: {
  item: NewsItem;
  now: number | null;
  showCategory?: boolean;
}) {
  return (
    <p className="meta flex flex-wrap items-center gap-x-2 gap-y-1">
      {showCategory && <span className="kicker">{categoryLabel(item.category)}</span>}
      <span className="font-semibold text-foreground/80">{item.source}</span>
      <span aria-hidden>·</span>
      <time dateTime={item.publishedAt} title={absTime(item.publishedAt)}>
        {now ? relTime(item.publishedAt, now) : absTime(item.publishedAt)}
      </time>
    </p>
  );
}

const StoryLink = ({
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
    <article
      className={`grid gap-6 ${item.image ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : ""}`}
    >
      <div className="order-2 flex flex-col justify-center lg:order-1">
        <StoryMeta item={item} now={now} showCategory />
        <Heading className="mt-3 text-[2rem] font-medium leading-[1.08] text-ink sm:text-[2.6rem]">
          <StoryLink item={item}>{item.title}</StoryLink>
        </Heading>
        {item.description && (
          <p className="mt-4 font-serif text-[1.08rem] leading-relaxed text-foreground/80">
            {item.description}
          </p>
        )}
      </div>
      {item.image && (
        <StoryImage src={item.image} ratio="3 / 2" priority className="order-1 lg:order-2" />
      )}
    </article>
  );
}

export function SecondaryStory({ item, now }: { item: NewsItem; now: number | null }) {
  return (
    <article>
      {item.image && <StoryImage src={item.image} ratio="16 / 10" className="mb-4" />}
      <StoryMeta item={item} now={now} showCategory />
      <h3 className="mt-2 text-[1.2rem] font-medium leading-snug text-ink">
        <StoryLink item={item}>{item.title}</StoryLink>
      </h3>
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
    <article className="grid grid-cols-[minmax(0,1fr)_auto] gap-5 border-b border-border py-5 first:pt-0">
      <div className="min-w-0">
        <StoryMeta item={item} now={now} showCategory={showCategory} />
        <h3 className="mt-1.5 text-[1.15rem] font-medium leading-snug text-ink sm:text-[1.25rem]">
          <StoryLink item={item}>{item.title}</StoryLink>
        </h3>
        {item.description && (
          <p className="mt-1.5 line-clamp-2 text-[0.92rem] leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
      </div>
      {item.image ? (
        <StoryImage src={item.image} ratio="1 / 1" className="w-20 shrink-0 sm:w-28" />
      ) : (
        <span />
      )}
    </article>
  );
}
