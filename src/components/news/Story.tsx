import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n/context";
import { formatAbsTime, formatRelTime } from "@/lib/i18n/format";
import { SECONDARY_IMAGE_MIN, imageMeetsSlot } from "@/lib/imageQuality";
import type { NewsItem } from "@/lib/news/types";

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
  const { lang, t, catLabel } = useLang();
  const dark = tone === "navy";
  return (
    <div
      aria-hidden
      style={{ aspectRatio: ratio }}
      className={`@container relative overflow-hidden ${
        dark ? "bg-navy text-primary-foreground" : "bg-ice text-navy"
      } ${className}`}
    >
      {/* fine editorial rules */}
      <span
        className={`absolute inset-3 border ${dark ? "border-sky/20" : "border-cobalt/15"} @md:inset-5`}
      />
      <span
        className={`absolute inset-x-3 top-[38%] h-px ${dark ? "bg-sky/15" : "bg-cobalt/10"} @md:inset-x-5`}
      />
      <span
        className={`pointer-events-none absolute -bottom-[0.2em] right-3 font-display text-[clamp(3rem,45cqw,16rem)] font-bold italic leading-none ${
          dark ? "text-sky/20" : "text-sky/55"
        }`}
      >
        {item.source.charAt(0)}
      </span>
      <div className="relative flex h-full flex-col justify-between p-5 @md:p-9 @2xl:p-12">
        <span className={`kicker ${dark ? "text-sky" : ""}`}>{t.story.noImage}</span>
        <p
          className={`hidden font-display text-[clamp(1.4rem,9cqw,4.5rem)] font-bold italic leading-[0.95] tracking-[-0.02em] @xs:block ${
            dark ? "text-primary-foreground/90" : "text-navy/80"
          }`}
        >
          {catLabel(item.category)}
        </p>
        <span className="flex items-end justify-between gap-3">
          <span>
            <span className={`block h-px w-10 ${dark ? "bg-sky" : "bg-cobalt"}`} />
            <span className="mt-2 block font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em]">
              {item.source}
            </span>
          </span>
          <time
            dateTime={item.publishedAt}
            className="hidden font-sans text-[0.68rem] uppercase tracking-[0.12em] opacity-70 @sm:block"
          >
            {formatAbsTime(item.publishedAt, lang)}
          </time>
        </span>
      </div>
    </div>
  );
}

export function StoryImage({
  item,
  ratio,
  priority = false,
  className = "",
  fallback = true,
  minWidth = 1,
  minHeight = 1,
}: {
  item: NewsItem;
  ratio: string;
  priority?: boolean;
  className?: string;
  fallback?: boolean;
  minWidth?: number;
  minHeight?: number;
}) {
  const [rejectedSrc, setRejectedSrc] = useState<string | null>(null);
  const [retriedImage, setRetriedImage] = useState<string | null>(null);
  const ref = useRef<HTMLImageElement>(null);
  const primarySrc = item.image || item.imageOriginal;
  const activeSrc =
    item.image && item.imageOriginal && retriedImage === item.image
      ? item.imageOriginal
      : primarySrc;

  // Catch failures that happened before hydration and reject small images for large slots.
  useEffect(() => {
    const el = ref.current;
    if (!el?.complete || !activeSrc) return;
    if (el.naturalWidth === 0) {
      if (item.image && item.imageOriginal && activeSrc === item.image) {
        setRetriedImage(item.image);
      } else {
        setRejectedSrc(activeSrc);
      }
      return;
    }
    if (
      !imageMeetsSlot(
        { width: el.naturalWidth, height: el.naturalHeight },
        { width: minWidth, height: minHeight },
      )
    ) {
      if (item.image && item.imageOriginal && activeSrc === item.image) {
        setRetriedImage(item.image);
      } else {
        setRejectedSrc(activeSrc);
      }
    }
  }, [activeSrc, item.image, item.imageOriginal, minWidth, minHeight]);

  if (!activeSrc || rejectedSrc === activeSrc)
    return fallback ? <ImageFallback item={item} ratio={ratio} className={className} /> : null;
  return (
    <div className={`overflow-hidden bg-ice ${className}`} style={{ aspectRatio: ratio }}>
      <img
        ref={ref}
        key={activeSrc}
        src={activeSrc}
        alt=""
        referrerPolicy="no-referrer"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={(event) => {
          const image = event.currentTarget;
          if (
            !imageMeetsSlot(
              { width: image.naturalWidth, height: image.naturalHeight },
              { width: minWidth, height: minHeight },
            )
          ) {
            if (item.image && item.imageOriginal && activeSrc === item.image) {
              setRetriedImage(item.image);
            } else {
              setRejectedSrc(activeSrc);
            }
          }
        }}
        onError={() => {
          if (item.image && item.imageOriginal && activeSrc === item.image) {
            setRetriedImage(item.image);
          } else {
            setRejectedSrc(activeSrc);
          }
        }}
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
  const { lang, t, catLabel, storyLang } = useLang();
  const origLang = storyLang(item.sourceId);
  return (
    <p className={`meta flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}>
      {showCategory && (
        <span
          className={`category-pill ${
            item.category === "finance" || item.category === "markets"
              ? "category-pill--sky"
              : item.category === "economy"
                ? "category-pill--indigo"
                : "category-pill--gold"
          }`}
        >
          {catLabel(item.category)}
        </span>
      )}
      {showCategory && <span aria-hidden className="h-2.5 w-px bg-border" />}
      <span className="lang-tag" title={t.story.originalLang(origLang)}>
        {origLang.toUpperCase()}
      </span>
      <span className="font-semibold text-navy">{item.source}</span>
      <span aria-hidden>·</span>
      <time dateTime={item.publishedAt} title={formatAbsTime(item.publishedAt, lang)}>
        {now ? formatRelTime(item.publishedAt, now, lang) : formatAbsTime(item.publishedAt, lang)}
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
}) =>
  item.sourceId.startsWith("google-news-") ? (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`headline-link ${className}`}
    >
      {children}
    </a>
  ) : (
    <Link to="/story/$id" params={{ id: item.id }} className={`headline-link ${className}`}>
      {children}
    </Link>
  );

/** Asymmetric hero: big crop with headline set beneath in display serif. */
export function LeadStory({
  item,
  now,
  asH1 = false,
  showCategory = true,
  showImageCredit = false,
  editorial = false,
}: {
  item: NewsItem;
  now: number | null;
  asH1?: boolean;
  showCategory?: boolean;
  showImageCredit?: boolean;
  editorial?: boolean;
}) {
  const { t } = useLang();
  const Heading = asH1 ? "h1" : "h2";
  return (
    <article className="group rise">
      <StoryImage item={item} ratio="16 / 9" priority minWidth={720} minHeight={405} className="ring-1 ring-ink/10 shadow-[0_16px_36px_rgba(23,42,64,0.10)]" />
      {showImageCredit && item.image && (
        <p className="meta mt-2 text-right">{t.story.imageCredit(item.source)}</p>
      )}
      <div className={editorial ? "mt-2.5" : "mt-4 grid gap-4 sm:mt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,14.5rem)] lg:gap-6"}>
        <div className="min-w-0">
          <StoryMeta item={item} now={now} showCategory={showCategory} />
          <Heading className={editorial
            ? "mt-2 font-sans text-[1.28rem] font-semibold leading-[1.16] tracking-[-0.025em] text-ink sm:text-[1.42rem]"
            : "mt-2.5 text-[clamp(1.85rem,5vw,3.55rem)] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:mt-3"}>
            <StoryLink item={item}>{item.title}</StoryLink>
          </Heading>
        </div>
        {item.description && (
          <p className={editorial
            ? "mt-2 line-clamp-2 font-sans text-[0.78rem] leading-[1.55] text-foreground/80"
            : "line-clamp-5 border-l-2 border-cobalt pl-4 font-serif text-[0.98rem] leading-relaxed text-foreground/85 lg:mt-8 lg:line-clamp-6"}>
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
  minImageWidth = SECONDARY_IMAGE_MIN.width,
  minImageHeight = SECONDARY_IMAGE_MIN.height,
}: {
  item: NewsItem;
  now: number | null;
  ratio?: string;
  showCategory?: boolean;
  minImageWidth?: number;
  minImageHeight?: number;
}) {
  return (
    <article className="group">
      <StoryImage
        item={item}
        ratio={ratio}
        className="mb-4"
        minWidth={minImageWidth}
        minHeight={minImageHeight}
      />
      <StoryMeta item={item} now={now} showCategory={showCategory} />
      <h3 className="mt-2 text-[1.22rem] font-semibold leading-[1.18] text-ink sm:text-[1.3rem]">
        <StoryLink item={item}>{item.title}</StoryLink>
      </h3>
    </article>
  );
}

/** Text-led feature treatment (Economy & Policy): large serif headline + excerpt, no thumbnail. */
export function FeatureTextStory({
  item,
  now,
  showCategory = false,
}: {
  item: NewsItem;
  now: number | null;
  showCategory?: boolean;
}) {
  return (
    <article className="border-l-2 border-cobalt pl-5">
      <StoryMeta item={item} now={now} showCategory={showCategory} />
      <h3 className="mt-2.5 text-[1.5rem] font-bold leading-[1.12] text-ink sm:text-[1.85rem]">
        <StoryLink item={item}>{item.title}</StoryLink>
      </h3>
      {item.description && (
        <p className="mt-3 line-clamp-4 font-serif text-[1rem] leading-relaxed text-foreground/80">
          {item.description}
        </p>
      )}
    </article>
  );
}

/** Compact numbered row for dense financial & market desks. */
export function DenseNumberedRow({
  item,
  now,
  n,
}: {
  item: NewsItem;
  now: number | null;
  n: number;
}) {
  return (
    <article className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-baseline gap-3 border-b border-border py-3.5 first:pt-0 last:border-b-0">
      <span className="num font-display text-[1.45rem] font-bold italic leading-none text-cobalt/80">
        {String(n).padStart(2, "0")}
      </span>
      <div className="min-w-0">
        <h3 className="text-[1.05rem] font-semibold leading-snug text-ink sm:text-[1.12rem]">
          <StoryLink item={item}>{item.title}</StoryLink>
        </h3>
        <StoryMeta item={item} now={now} className="mt-1.5" />
      </div>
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

export function StorySkeleton() {
  const { t } = useLang();
  return (
    <div
      className="mx-auto max-w-[1240px] px-4 pt-8 sm:px-8 sm:pt-10"
      aria-busy="true"
      aria-label={t.common.loadingStories}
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
