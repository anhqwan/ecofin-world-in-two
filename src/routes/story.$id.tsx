import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowUpRight, Languages, LoaderCircle } from "lucide-react";
import { StoryImage, StoryLink, StoryMeta, StoryRow } from "@/components/news/Story";
import { useImageDimensions } from "@/components/news/useImageDimensions";
import { dedupeImages } from "@/lib/imageDedupe";
import { useLang } from "@/lib/i18n/context";
import { en } from "@/lib/i18n/en";
import { COVER_IMAGE_MIN, imageMeetsSlot } from "@/lib/imageQuality";
import { formatAbsTime, formatRelTime } from "@/lib/i18n/format";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { vi } from "@/lib/i18n/vi";
import { getStory } from "@/lib/news.functions";
import { translateStory } from "@/lib/translation.functions";
import { newsQuery } from "@/lib/news/queries";
import { useNow } from "@/lib/news/time";

const storyQuery = (id: string) =>
  queryOptions({
    queryKey: ["news", "story", id],
    queryFn: () => getStory({ data: { id } }),
    staleTime: 5 * 60 * 1000,
  });

export const Route = createFileRoute("/story/$id")({
  loader: async ({ context, params }) => {
    const [r, lang] = await Promise.all([
      context.queryClient.ensureQueryData(storyQuery(params.id)),
      getLangPreference(),
    ]);
    if (!r.item) throw notFound();
    const dict = lang === "en" ? en : vi;
    return {
      title: r.item.title,
      description: r.item.description ?? dict.story.headDescription(r.item.source),
      image: r.item.image,
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: vi.story.headTitleFallback }, { name: "robots", content: "noindex" }],
      };
    const t = `${loaderData.title} — EcoFin`;
    return {
      meta: [
        { title: t },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: loaderData.title },
        { property: "og:description", content: loaderData.description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: loaderData.image ? "summary_large_image" : "summary" },
        ...(loaderData.image
          ? [
              { property: "og:image", content: loaderData.image },
              { name: "twitter:image", content: loaderData.image },
            ]
          : []),
      ],
    };
  },
  component: Story,
  notFoundComponent: StoryNotFound,
  errorComponent: StoryError,
});

function StoryNotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[720px] px-5 py-20 text-center">
      <p className="font-serif text-xl text-ink">{t.story.notFound}</p>
      <Link to="/" className="meta mt-3 inline-block underline">
        {t.common.backToLatest}
      </Link>
    </div>
  );
}

function StoryError() {
  const router = useRouter();
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-[720px] px-5 py-20 text-center">
      <p className="font-serif text-xl text-ink">{t.story.loadError}</p>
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

function Story() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(storyQuery(id));
  const { data: allNews } = useQuery(newsQuery());
  const now = useNow();
  const { lang, t, catLabel, storyLang } = useLang();
  const [translation, setTranslation] = useState<{ title: string; description: string; content: string; targetLang: "vi" | "en"; provider: "ai" | "fallback" } | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const coverImages = [data.item?.image, data.item?.imageOriginal];
  const coverMeasurements = useImageDimensions(coverImages);
  const item = data.item;
  if (!item) return null;

  const origLang = storyLang(item.sourceId);
  const needsTranslation = origLang !== lang;
  const displayTitle = translation?.targetLang === lang ? translation.title : item.title;
  const displayDescription = translation?.targetLang === lang ? translation.description : item.description;
  const displayContent = translation?.targetLang === lang ? translation.content : item.content;
  const handleTranslate = async () => {
    setTranslating(true);
    setTranslationError(null);
    try {
      const result = await translateStory({ data: { id: item.id, targetLang: lang } });
      setTranslation({ ...result, targetLang: lang });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error ?? "");
      setTranslationError(message.includes("AI_GATEWAY_PAYMENT_REQUIRED") ? "AI_GATEWAY_PAYMENT_REQUIRED" : "TRANSLATION_FAILED");
    } finally {
      setTranslating(false);
    }
  };
  const coverSize = item.image ? coverMeasurements[item.image] : undefined;
  const originalCoverSize = item.imageOriginal ? coverMeasurements[item.imageOriginal] : undefined;
  const effectiveCoverSize =
    coverSize === null && item.imageOriginal ? originalCoverSize : coverSize;
  const coverUnsuitable =
    effectiveCoverSize === null ||
    (effectiveCoverSize !== undefined && !imageMeetsSlot(effectiveCoverSize, COVER_IMAGE_MIN));
  const seenImgs = new Set(item.image ? [item.image] : []);
  const related = dedupeImages(data.related, seenImgs);
  const relatedIds = new Set([item.id, ...related.map((r) => r.id)]);
  const allItems = allNews?.items ?? [];

  const samePublisher = allItems
    .filter((i) => i.source === item.source && i.id !== item.id)
    .slice(0, 4);
  const publisherIds = new Set(samePublisher.map((i) => i.id));
  const latestAcross = allItems
    .filter((i) => !relatedIds.has(i.id) && !publisherIds.has(i.id))
    .slice(0, 4);

  return (
    <article className="mx-auto max-w-[1240px] px-4 sm:px-8">
      <header className="mx-auto max-w-[860px] pt-8 text-center rise sm:pt-12">
        <div className="inline-flex flex-wrap items-center justify-center gap-3">
          <span aria-hidden className="h-px w-8 bg-cobalt" />
          <Link
            to="/section/$category"
            params={{ category: item.category }}
            className="kicker hover:text-navy"
          >
            {catLabel(item.category)}
          </Link>
          <span className="lang-tag" title={t.story.originalLang(origLang)}>
            {origLang.toUpperCase()}
          </span>
          <span aria-hidden className="h-px w-8 bg-cobalt" />
        </div>
        <h1 className="mt-4 text-[clamp(1.9rem,5vw,3.45rem)] font-bold leading-[1.06] tracking-[-0.025em] text-ink sm:mt-5">
          {displayTitle}
        </h1>
        <div className="meta mx-auto mt-6 flex max-w-[680px] flex-wrap justify-center gap-x-6 gap-y-1.5 border-y border-ink py-3 sm:mt-7">
          <span>
            {t.story.source} <strong className="font-semibold text-navy">{item.source}</strong>
          </span>
          <span>
            {t.story.published}{" "}
            <time dateTime={item.publishedAt}>{formatAbsTime(item.publishedAt, lang)}</time>
            {now ? ` (${formatRelTime(item.publishedAt, now, lang)})` : ""}
          </span>
          <span>{t.story.originalLang(origLang)}</span>
        </div>
        {needsTranslation && (
          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => void handleTranslate()}
              disabled={translating}
              className="inline-flex items-center gap-2 border border-cobalt px-4 py-2 text-sm font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-white disabled:cursor-wait disabled:opacity-60"
            >
              {translating ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
              {translating
                ? lang === "vi" ? "Đang dịch…" : "Translating…"
                : translation?.targetLang === lang
                  ? lang === "vi" ? "Đã dịch" : "Translated"
                  : lang === "vi" ? "Dịch sang tiếng Việt" : "Translate to English"}
            </button>
            {translationError && (
              <p role="alert" className="meta text-red-700">
                {translationError === "AI_GATEWAY_PAYMENT_REQUIRED"
                  ? lang === "vi"
                    ? "Vercel AI Gateway cần xác minh thanh toán để cấp AI credits miễn phí. Hãy thêm phương thức thanh toán trong Vercel."
                    : "Vercel AI Gateway requires payment verification to unlock free AI credits. Add a payment method in Vercel."
                  : lang === "vi"
                    ? "Dịch thất bại. Thử lại sau nhé."
                    : "Translation failed. Please try again."}
                {translationError === "AI_GATEWAY_PAYMENT_REQUIRED" && (
                  <>
                    {" "}
                    <a
                      href="https://vercel.com/quan-d041/~/ai-gateway?modal=add-credit-card"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold underline"
                    >
                      {lang === "vi" ? "Mở cài đặt AI Gateway" : "Open AI Gateway settings"}
                    </a>
                  </>
                )}
              </p>
            )}
            {translation?.targetLang === lang && (
              <p className="meta text-slate">
                {translation.provider === "fallback"
                  ? lang === "vi"
                    ? "Bản dịch máy dự phòng · MyMemory · Tiêu đề và đoạn trích RSS"
                    : "Fallback machine translation · MyMemory · RSS headline and excerpt"
                  : lang === "vi"
                    ? "Bản dịch AI · Tiêu đề và đoạn trích từ RSS"
                    : "AI translation · RSS headline and excerpt"}
              </p>
            )}
          </div>
        )}
      </header>
      {item.image && (
        <figure className="mx-auto mt-8 max-w-[1000px] sm:mt-10">
          <StoryImage
            item={item}
            ratio="16 / 9"
            priority
            minWidth={COVER_IMAGE_MIN.width}
            minHeight={COVER_IMAGE_MIN.height}
          />
          {!coverUnsuitable && (
            <figcaption className="meta mt-2 text-right">
              {t.story.imageCredit(item.source)}
            </figcaption>
          )}
        </figure>
      )}
      <div className="mx-auto max-w-[65ch]">
        {displayContent ? (
          <section aria-label={lang === "en" ? "Article" : "Nội dung bài viết"} className="mt-10 sm:mt-12">
            <div className="space-y-5 font-serif text-[1.08rem] leading-[1.85] text-foreground sm:text-[1.15rem]">
              {displayContent.split(/\n+/).filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <p className="meta mt-5">
              {lang === "en"
                ? "Publisher-provided feed content. Some publishers provide only an excerpt."
                : "Nội dung do nhà xuất bản cung cấp qua RSS. Một số nguồn chỉ cung cấp đoạn trích."}
            </p>
          </section>
        ) : item.description ? (
          <section aria-label={t.story.excerptAria} className="mt-10 sm:mt-12">
            <p className="label-caps text-slate">{t.story.excerptLabel(item.source)}</p>
            <blockquote className="relative mt-5 pl-8 sm:pl-10">
              <span
                aria-hidden
                className="absolute -top-4 left-0 font-display text-[4.2rem] leading-none text-sky sm:text-[5rem]"
              >
                “
              </span>
              <p className="font-display text-[1.35rem] font-medium italic leading-[1.42] text-navy sm:text-[1.65rem]">
                {displayDescription}
              </p>
            </blockquote>
          </section>
        ) : (
          <p className="meta mt-10">{t.story.noExcerpt(item.source)}</p>
        )}
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-10 flex items-center justify-between gap-4 bg-navy px-5 py-4 font-sans font-semibold text-primary-foreground transition-colors hover:bg-cobalt sm:mt-12 sm:px-6 sm:py-5"
        >
          <span>{t.story.readFull(item.source)}</span>
          <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
        <p className="meta mt-3">{t.story.honestyNote}</p>
      </div>

      {related.length > 0 && (
        <section
          aria-labelledby="related-h"
          className="mx-auto mt-16 max-w-[1040px] bg-ice px-5 py-7 sm:mt-20 sm:px-10 sm:py-8"
        >
          <h2 id="related-h" className="label-caps mb-6 text-navy">
            {t.story.moreInSection(catLabel(item.category))}
          </h2>
          <div className="grid gap-x-10 md:grid-cols-2">
            {related.map((r) => (
              <StoryRow key={r.id} item={r} now={now} showCategory={false} />
            ))}
          </div>
        </section>
      )}

      {(samePublisher.length > 0 || latestAcross.length > 0) && (
        <section
          aria-label={t.story.latestAcross}
          className="mx-auto mt-12 grid max-w-[1040px] gap-10 border-t-2 border-ink pt-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border"
        >
          {samePublisher.length > 0 && (
            <div className="md:pr-8">
              <h2 className="label-caps mb-5 text-navy">
                {t.story.moreFromPublisher(item.source)}
              </h2>
              <ul className="space-y-4">
                {samePublisher.map((s) => (
                  <li key={s.id} className="border-b border-border pb-4 last:border-b-0">
                    <StoryMeta item={s} now={now} showCategory />
                    <h3 className="mt-1.5 text-[1.08rem] font-semibold leading-snug text-ink">
                      <StoryLink item={s}>{s.title}</StoryLink>
                    </h3>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {latestAcross.length > 0 && (
            <div className={samePublisher.length > 0 ? "md:pl-8" : "md:col-span-2"}>
              <h2 className="label-caps mb-5 text-navy">{t.story.latestAcross}</h2>
              <ul className="space-y-4">
                {latestAcross.map((s) => (
                  <li key={s.id} className="border-b border-border pb-4 last:border-b-0">
                    <StoryMeta item={s} now={now} showCategory />
                    <h3 className="mt-1.5 text-[1.08rem] font-semibold leading-snug text-ink">
                      <StoryLink item={s}>{s.title}</StoryLink>
                    </h3>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </article>
  );
}
