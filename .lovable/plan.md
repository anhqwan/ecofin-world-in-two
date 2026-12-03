# EcoFin — pivot to an economics & finance news publication

## Goal
Turn the app into "EcoFin": a reader-only news site with a homepage, category pages, article pages and headline search. All content comes from real publisher RSS feeds, refreshed on the server. Everything else (AI assistant, markets, ticker, glossary, saved items, profile) is removed.

## Verified feed sources (tested today, all returned live items)

| Category | Source | Feed URL |
|---|---|---|
| Việt Nam | VnExpress Kinh doanh | https://vnexpress.net/rss/kinh-doanh.rss |
| Việt Nam | Tuổi Trẻ Kinh doanh | https://tuoitre.vn/rss/kinh-doanh.rss |
| Việt Nam | Thanh Niên Kinh tế | https://thanhnien.vn/rss/kinh-te.rss |
| Kinh tế vĩ mô | CafeF Vĩ mô – Đầu tư | https://cafef.vn/vi-mo-dau-tu.rss |
| Kinh tế vĩ mô | Federal Reserve press releases | https://www.federalreserve.gov/feeds/press_all.xml |
| Kinh tế vĩ mô | ECB press releases | https://www.ecb.europa.eu/rss/press.html |
| Tài chính & Thị trường | CafeF Chứng khoán | https://cafef.vn/thi-truong-chung-khoan.rss |
| Tài chính & Thị trường | VnEconomy Chứng khoán | https://vneconomy.vn/chung-khoan.rss |
| Tài chính & Thị trường | CNBC Finance | https://www.cnbc.com/id/10000664/device/rss/rss.html |
| Ngân hàng | CafeF Tài chính – Ngân hàng | https://cafef.vn/tai-chinh-ngan-hang.rss |
| Ngân hàng | VnEconomy Tài chính | https://vneconomy.vn/tai-chinh.rss |
| Doanh nghiệp | CafeF Doanh nghiệp | https://cafef.vn/doanh-nghiep.rss |
| Quốc tế | CafeF Tài chính quốc tế | https://cafef.vn/tai-chinh-quoc-te.rss |
| Quốc tế | VnEconomy Kinh tế thế giới | https://vneconomy.vn/kinh-te-the-gioi.rss |
| Quốc tế | BBC Business | https://feeds.bbci.co.uk/news/business/rss.xml |

Feeds that failed testing and are left out: IMF news (403 blocked), VnEconomy doanh-nghiep / kinh-te-vi-mo / ngan-hang (return empty feeds).
Category comes from the feed it was published in, not from guesswork. These are the publishers' own RSS links, used as intended: headline, short description, image and link back. Nothing is scraped from article pages.

## Architecture (lowest complexity, no database)

```text
Browser ──► page loader ──► server function getNews()
                               │
                               ├─ in-memory cache (fresh < 10 min) ─► return
                               └─ stale/empty ─► fetch all feeds in parallel
                                                 (8s timeout each, allSettled)
                                                 parse ► normalize ► dedupe ► sort
                                                 store cache + per-source status
```

- Server-only fetching with a TanStack server function; no keys needed, nothing secret in the browser.
- No database. Lovable Cloud is already on but is not needed for this; using it would be a later, separate decision (see Optional ideas).
- Small XML parser package (fast-xml-parser), the only new dependency.

## Refresh and cache
- Cache lifetime 10 minutes. A request after that triggers a refetch; readers during the refetch get the previous copy (stale-while-revalidate), so pages never wait on a slow feed if a copy exists.
- Honest limitation: the server is serverless, so its memory is not guaranteed to persist between requests or instances. A cold instance fetches feeds on the first request (a few seconds). There is no background job in this plan; news refreshes when someone visits. A scheduled job would need storage to put results in (see Optional ideas). The site will never claim to update on a schedule.
- Header shows "Cập nhật lúc HH:mm" from the last successful refresh.

## Failure behavior
- Each feed fails independently; the rest still show.
- Per-source status kept (ok / error, item count, last success time) and shown on a small "Nguồn tin" page.
- If every feed fails and there is no cached copy: a plain message "Không tải được tin, thử lại sau" — never sample or old fictional content.
- Items without a valid publish date are dropped rather than given a made-up time.

## Normalization rules
- Keep the original title exactly (only decode HTML entities and trim).
- Excerpt = the feed's description with HTML stripped, labelled as from the source. No AI summaries (no model is wired in; option kept for later).
- Image only from enclosure / media:content / an image inside the feed description. Otherwise no image; layout handles it.
- Canonical URL: strip tracking parameters and fragments. Dedupe on canonical URL and on normalized title (lowercase, no accents/punctuation).
- Article id = short hash of canonical URL, used in the article page address.

## Pages (all others deleted)
- `/` Homepage: masthead "EcoFin", date and freshness line, compact category nav, one lead story (largest image + headline + excerpt), 3–4 secondary stories, then a chronological "Mới nhất" list with a simple Việt Nam / Quốc tế filter.
- `/chuyen-muc/$category` category page: same editorial layout, items from that category.
- `/bai/$id` article page: headline, source, absolute time + relative time, image if present, excerpt clearly marked "Trích từ nguồn [publisher]", prominent "Đọc bài gốc tại [publisher] ↗" link, more from the same category. No bylines, no invented body text.
- `/tim-kiem?q=` search over titles and excerpts of cached items.
- `/nguon-tin` source list and status.
- Removed: assistant, markets, knowledge, saved routes; data files assistant/concepts/markets/articles; store.ts; ticker and other unused site components.

## Editorial design
- Typography-led: a serif display face for headlines (e.g. Source Serif / Newsreader), clean sans for metadata, both with full Vietnamese support.
- Warm off-white paper, near-black ink, one restrained accent (deep red) used only for category labels and the masthead rule.
- Strong 12-column grid on desktop, single column on mobile; thin hairline rules between stories instead of cards; no rounded cards, gradients, glows or badge clutter.
- Fixed image crops (16:9 lead, 3:2 secondary), no image = text-only treatment.
- Nav: six categories in one horizontal row, scrollable on mobile.

## Brand cleanup
Replace every "Economy AI" mention in titles, meta, header and footer with EcoFin; footer credits that content belongs to each publisher.

## Checks
- Unit tests for normalizing, dedupe and date handling (fixtures from real feed shapes).
- Typecheck, lint, tests, and a browser check of homepage, a category page, an article and search.

## Technical details
- `src/lib/news/sources.ts` (feed list), `parse.server.ts`, `normalize.ts`, `cache.server.ts`, `news.functions.ts` (`getNews`, `getArticle`, `searchNews`, `getSourceStatus`).
- Fetch with a polite User-Agent identifying EcoFin, 8s AbortController timeout, cap 30 items per feed.
- Route loaders call server functions; each page sets its own title/description.

## Optional ideas (not in this plan)
- Store items in Lovable Cloud plus a scheduled refresh every 10 minutes, for guaranteed freshness and an archive beyond the feeds' recent items.
- Short AI summaries via the built-in AI service, clearly labelled.
