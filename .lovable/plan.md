# EcoFin Phase 2 — Audit and design direction

No code changes until this plan is approved.

## Step 1 — Audit

**Routes.** Live: `/` (index), `/section/$category`, `/story/$id`, `/search`, `/sources`. Redirect stubs to `/`: `/article/$slug`, `/assistant`, `/knowledge`, `/knowledge/$slug`, `/markets`, `/news/$category`, `/saved`. All must keep working.

**Components.**
- `site/Header.tsx`: date line, tagline, wordmark, section nav, search button, footer.
- `site/Wordmark.tsx`: gradient "EcoFin" text.
- `news/NewsFront.tsx`: one layout for both the homepage and section pages (lead + side column, "Also leading now", "From the sections", Latest + sidebar).
- `news/Story.tsx`: ImageFallback, StoryImage, StoryMeta, LeadStory, SecondaryStory, NumberedStory, StoryRow, dedupeImages, StorySkeleton.
- `news/Freshness.tsx`: last-checked bar with a "Check now" button.
- Data comes from `newsQuery` (`lib/news/queries.ts`) → `news.functions.ts` → `ingest.server.ts`. The shadcn `ui/*` kit is installed but mostly unused.

**Tokens and type.** `styles.css`: oklch ivory, navy, cobalt and ice palette, plus utilities (kicker, meta, label-caps, headline-link, img-zoom, skeleton, rise, wordmark-text) and a reduced-motion switch. Fonts: Playfair Display, Source Serif 4 and Be Vietnam Pro, loaded with `<link>` in `__root.tsx`.

**Images.** Only publisher feed images are used, with no-referrer. StoryImage falls back to ImageFallback on error, including errors that happen before the page loads. dedupeImages removes repeat images per page.

**Language.** There are no translations yet. `<html lang="en">` is hard-coded, and UI strings are hard-coded in English. Category labels are English strings in `sources.ts`. Every source already has a `lang: "vi" | "en"` field, which is useful for labelling story language.

**Responsive.** Desktop was checked in Phase 1. On a 390px phone:
- The nav is a horizontally scrolling row that clips "ECONOMY".
- The masthead and status bar take about half the first screen.
- The lead headline breaks into four lines.
- The sidebar stacks at full length.

**Must preserve:**
- Real-time RSS ingestion with its cache and "Check now".
- Search with the query kept in the URL.
- The Sources status page and the redirects.
- Hydration-safe times (`useNow`, Asia/Ho_Chi_Minh).
- Image de-duplication and fallback.
- The 11 tests.

**Main weaknesses:**
1. Homepage and section pages share one composition, so sections feel like a filtered homepage.
2. Every category gets the same treatment, so there is no editorial rhythm by subject.
3. The article page is thin: excerpt, button, related stories. There is little contextual navigation (no more from the same publisher or section, no previous/next).
4. The ranking is simply "newest with an image", so one busy feed can dominate the top.
5. The phone layout problems above.
6. The UI is English-only, while about half the content is Vietnamese.

## Rule conflicts and how to resolve them

| Brief asks | Constraint | Resolution |
|---|---|---|
| Authentic Reuters/AP-quality photos | Only feed images are available | Use feed images only, with better crops; use the typographic fallback otherwise. No sourcing beyond the feeds. |
| Subtitle, author, body, analysis label | Not in the data | Use the publisher excerpt as the deck; show no author; give no analysis/breaking label; treat stories differently by category and shape (see below). |
| "Editorially prioritized" top stories | No human editor | Rank by a transparent rule and label it honestly ("Selected automatically by recency and source balance"). |
| "For You" | No profiles (Phase 3) | Show a clearly labelled browsing section (see below). |
| Translate everything | Headlines and excerpts stay original | Translate the UI only; mark the story language with a VI/EN tag. |

## Step 2 — Design direction

**Identity.** Keep ivory, navy and cobalt. EcoFin should read as a bilingual Vietnam-and-world desk: the two worlds appear side by side by design, with the language tag as a visible identity element. Add a disciplined "column rule" grid (12 columns with hairline rules), oversized italic Playfair for the lead only, and Be Vietnam Pro small caps for structure. No cards, no shadows.

**(a) Top Stories ranking.** Pure function over the stories, in the UI layer only:
- Candidates are stories from the last 12 hours, or the newest 40 if that window is too thin.
- Score = recency, a small bonus for having an image and for having an excerpt, and a cap of 2 stories per source in the top 7.
- Positions alternate Vietnamese-language and English-language stories, with Vietnam and World both guaranteed a place, so neither region dominates.
- Label: "Chọn tự động theo thời gian và cân bằng nguồn" / "Selected automatically by recency and source balance".
- Unit tests cover the balance and the per-source cap.

**(b) Distinct treatments without fake labels.** The treatment is chosen by category and story shape:
- **Economy/policy:** text-led, large serif headline plus excerpt.
- **Finance and Business & Markets:** a compact numbered dense list.
- **World:** a wide image strip.
- **Vietnam:** a mosaic.
- **By shape:** stories with an image and excerpt get a feature slot; stories with neither go into a headline list.

**(c) Article page.**
- Kicker (category · VI/EN tag), headline, publisher excerpt as the deck, publisher and published time (absolute and relative), and the cover image with "Ảnh: {source}".
- A "Đọc toàn bộ tại {source}" button and an honesty note.
- Contextual navigation from existing data: more from this section, more from this publisher, and the latest across EcoFin.
- Reading measure of about 65ch. No author line, no body.

**(d) i18n.**
- Strings live in `src/lib/i18n/{vi,en}.ts` (UI only, so not inside `lib/news`), with a small `t()` and `useLang()` context. No new dependency.
- Vietnamese is the default. The preference is stored in a cookie, so the server renders the right language with no hydration flash, with localStorage as a mirror.
- No URL prefix: the routes stay the same and old links keep working.
- `<html lang>` is set from the preference. Category labels are translated in the UI layer. The VI | EN switch sits in the masthead and the mobile menu.
- Dates use the locale format.
- Technical note: reading the cookie on the server needs a small server function (outside `lib/news`). This is the only non-UI change.

**(e) "For You" placeholder.** Title "Dành cho bạn — sắp ra mắt" / "For You — coming soon", with the note "Chưa có cá nhân hoá. Mục này hiện chỉ là các chuyên mục để bạn duyệt nhanh." / "Not personalized yet. For now this is a quick way to browse sections." It shows section shortcuts with the newest story each. No recommendation wording.

**(f) Mobile navigation.**
- A compact sticky header: wordmark, language switch, search, and a menu button that opens a full-height sheet with sections, Sources and language.
- Below the header, a short swipeable section strip with fade edges and the active item scrolled into view.
- The date line and tagline are hidden on phones. Freshness collapses to a single line.
- The lead headline scales with `clamp()`.

**Components to redesign:** Header (masthead and mobile menu), NewsFront (split into a HomeFront plus a SectionFront), Story variants (feature, mosaic, strip, dense list), the story page, Freshness, Footer, and the search and sources pages (restyled and translated).

## (g) Recommended passes

1. **i18n foundation:** dictionary, cookie, switch, translating every page, `<html lang>`, language tags.
2. **Homepage art direction:** Top Stories ranking with tests, category treatments, the For You placeholder.
3. **Section and article pages:** section intro, featured stories, contextual navigation, reading typography.
4. **Responsive and QA:** mobile menu, tablet and phone compositions, browser QA in both languages at 4 widths, tests, lint.

Pass 1 and pass 4 can merge if credits are tight; 3 passes is the minimum.
