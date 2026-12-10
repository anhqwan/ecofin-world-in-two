[stdout cut: the last 4000 of 13248 bytes]
         {!coverUnsuitable && (
            <figcaption className="meta mt-2 text-right">
              {t.story.imageCredit(item.source)}
            </figcaption>
          )}
        </figure>
      )}
      <div className="mx-auto max-w-[65ch]">
        {item.description ? (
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