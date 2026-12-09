# EcoFin — read-only audit, 9 December 2026

This is an audit report, not approval to implement changes. Preserve the existing publication, public routes, editorial design, publisher attribution, language cookie, image safeguards, ranking and private bookmarks.

## Evidence and limits

- Inspected current source, tests, configuration, route metadata, README, route documentation, roadmap and Phase 2/3 reports. Current HEAD: `dd6872b` (`Restricted overly broad RLS grants`); checkout was clean.
- Observed the local preview signed out: homepage in VI/EN at 1000, 1024, 1180 and 390px; real story; Save → sign-in; search `bank` and reload; Saved signed-out state; sources; mobile menu and Escape.
- Read actual bookmark schema, constraints, policies, effective role privileges and migration history. No private bookmark records or account records were queried.
- No application files, database records/policies, secrets or publishing settings were changed. No accounts created, emails submitted, bookmark writes, manual refresh requests, migrations, tests, lint or builds executed.
- Real magic-link delivery/callback, signed-in bookmarking, session expiry/refresh and cross-account behavior remain unverified. No current observability directory was available. Browser observations reported no page-level runtime exceptions; this was not a comprehensive console/network audit.
- No P0 defect is established by this audit. P1 means a core journey/durability problem; P2 means discoverability, clarity or verification debt.

## Findings

### 1. Save loses the original story and pending action
**Status: confirmed · P1**

**Location:** `src/components/news/SaveStory.tsx`, `SaveStory`; `src/routes/auth.tsx`, `ReaderAccount.submit`.

Signed-out Save reveals an accessible sign-in link, so that part is implemented. But it links to plain `/auth`; there is no destination or pending bookmark intent. Both email modes set `emailRedirectTo` to the origin's `/auth`. In the preview, Save on `/story/tbwhjamf9l2c` settled on the sign-in page with zero story-return links. A successful session only reveals account/Saved/sign-out controls; it does not resume saving.

**Impact:** the student loses context and must locate the story and save again.

**Smallest safe fix:** carry a validated same-origin return path and explicit save intent through the email round trip; after session validation offer a clear return-and-save action, retaining the minimal snapshot if the feed changes. Handle expired intent and failed save; do not treat sending email as completion.

**Changes:** application code/tests; no schema change required.

### 2. Magic-link setup is present, but live callback success is not proven
**Status: partially fixed / needs live test · P1 verification priority**

**Location:** `src/routes/auth.tsx`, `ReaderAccount`; `src/integrations/supabase/client.ts`, `createSupabaseClient`; `src/lib/reader.tsx`, `useReaderState`.

Sign-in uses `shouldCreateUser: false`; sign-up explicitly uses `true`. The sent-email state correctly says the reader is not yet signed in. The generated client persists sessions and auto-refreshes tokens; the installed auth library defaults to URL-session detection and implicit flow. Therefore absence of a custom callback route is not itself proof of broken login. App-owned callback error/recovery handling and return-intent handling are absent. Actual email templates, delivery and redirect allowlist were not independently verified here.

**Impact:** delivery, rejected/expired links and real session establishment remain release uncertainties.

**Smallest safe fix:** first verify existing configuration without changing it; add localized callback failure/retry states and integrate item 1. Exercise live email only with an authorized account/explicit permission.

**Changes:** code/tests if gaps are confirmed; auth configuration only if verification establishes a mismatch; no bookmark schema change.

### 3. Session isolation and Saved shell are implemented
**Status: partially fixed / needs live test · P1 verification priority**

**Location:** `src/lib/reader.tsx`, `useReaderState`, `signOut`; `src/start.ts`; `src/routes/saved.tsx`, `SavedArticles`; `src/lib/bookmarks.functions.ts`.

One ReaderProvider is mounted inside QueryClientProvider. Bookmark keys include user ID; identity transitions hide previous snapshots and remove private caches. Sign-out cancels queries, clears caches and replaces navigation. Token-refresh events are filtered from unnecessary router invalidation; the client handles token renewal. Authenticated RPCs receive bearer middleware. Saved has loading, signed-out, error/retry, empty and snapshot states; URL-keyed image mapping avoids the previous index mismatch. The signed-out prompt rendered in this audit.

**Impact:** prior missing wiring should not be reported as still missing; live expiry, read/save/remove and account switching are not proven by mocks.

**Smallest safe fix:** preserve this implementation; verify pending operations, refresh/expiry and signed-in Saved with authorized non-destructive checks. Do not create users or modify accounts without permission.

**Changes:** tests/QA first; code only for demonstrated regressions; no database change established.

### 4. Story pages have source excerpts, not a learning layer
**Status: confirmed · P2 product gap, not a broken feature**

**Location:** `src/routes/story.$id.tsx`, `Story`; `src/lib/news/normalize.ts`, `itemsFromFeed`.

The inspected real story displayed source, publication time, language notice, image credit, publisher excerpt and original-report link. Excerpts are stripped publisher text, capped at 420 characters; no explanation, economic implications or learning content is generated. This matches the current source-honesty/news-only contract.

**Impact:** a student must understand the terminology independently or leave EcoFin.

**Smallest safe fix:** if the publication scope is explicitly expanded, add a clearly separated, attributed, editorially verified explanation supplied by an approved source. Do not invent a brief or revive an AI assistant/dictionary silently.

**Changes:** content/product approval, then code; no database change inherently required.

### 5. Internal story URLs are not durable archives
**Status: confirmed · P1**

**Location:** `src/lib/news.functions.ts`, `getStory`; `src/lib/news/ingest.server.ts`, `snapshot`, `buildSnapshot`; `src/lib/news/normalize.ts`, `hashId`; `src/routes/story.$id.tsx`, loader/`StoryNotFound`.

IDs are derived from publisher URLs, but lookup searches only the current in-memory snapshot. Each successful feed refresh replaces that source's items; old stories can disappear. A restart loses the snapshot. Missing IDs produce the honest “no longer in current feeds” page. This was confirmed from the lookup path, not by restarting the preview. Saved snapshots remain usable because `/saved` links directly to the publisher, not the internal story URL.

**Impact:** shared links and a delayed login-return journey can lose the story despite stable IDs.

**Smallest safe fix:** preserve publisher-link fallback and bookmark snapshots; make item 1 tolerate feed churn. A genuinely durable public story permalink requires an approved persistent article archive, not merely a longer client cache.

**Changes:** code for graceful return/fallback; database/schema plus approved ingestion/storage work for true public durability.

### 6. Homepage is long and has no compact brief
**Status: confirmed · P2**

**Location:** `src/components/news/HomeFront.tsx`, `HomeFront`; `src/lib/news/queries.ts`, `newsQuery`; `src/lib/news.functions.ts`, `getNews`.

The homepage receives up to 60 stories and distributes them across Top Stories, section desks and an uncapped remainder rendered as Latest. In this live sample there were 60 unique stories and 65 story links: five topic shortcuts repeat existing stories. Measured height was about 11,418px at 1180px desktop and 15,872–16,088px at 390px. There is no concise daily briefing. These are sample measurements, not fixed heights/counts for every feed state.

**Impact:** Latest is far down the page; students lack a quick orientation.

**Smallest safe fix:** shorten the initial Latest slice with an explicit continuation, and provide compact top-headline navigation using real headlines/source/time rather than fabricated summaries. Preserve existing editorial sections.

**Changes:** presentation code/tests; no database change.

### 7. Top Stories honesty is implemented; For You still advertises a future feature
**Status: partially fixed · P2**

**Location:** `src/lib/ranking.ts`, `selectTopStories`; `src/components/news/HomeFront.tsx`; `src/lib/i18n/en.ts`, `src/lib/i18n/vi.ts`, `home`.

Top Stories uses recency plus image/excerpt bonuses (0.18/0.1), at most two stories per publisher, top seven, and an image-capable lead. The 12-hour window is anchored to the newest available story, not wall-clock time; a thin pool falls back to newest 40. No forced regional/language alternation remains. The localized disclosure is honest. Image suitability can promote the displayed lead within the selected set. “For You — coming soon” explicitly says it is not personalized; it is five section shortcuts, not an implemented recommendation service. No literal “Explore Topics” heading exists in current HomeFront.

**Impact:** no false human-curation claim; the future-feature heading still distracts from current browsing, and ranking does not prove news is recent today.

**Smallest safe fix:** rename the existing shortcuts to neutral browse-sections wording; preserve ranking and freshness disclosure unless its rules are separately approved to change.

**Changes:** copy/presentation only; no database change.

### 8. Reported desktop header wrapping was not reproduced
**Status: not reproduced · P2**

**Location:** `src/components/site/Header.tsx`, `Header`, `navCls`.

At 1000/1024/1180px in VI and EN, category links had equal vertical positions, the top strip columns did not overlap and there was no horizontal page overflow. The desktop navigation is a non-wrapping, horizontally scrollable flex row. Evidence covers signed-out labels only, not every signed-in state or browser font condition.

**Impact:** no current signed-out wrap regression warrants a redesign.

**Smallest safe fix:** none now; reproduce any remaining case with its exact language/session/font/viewport before changing gaps or breakpoints.

**Changes:** QA only unless reproduced; no database change.

### 9. Mobile categories exist, but the menu lacks full dialog focus behavior
**Status: partially fixed; focus gap confirmed · P2**

**Location:** `src/components/site/Header.tsx`, `Header`; `src/styles.css`, `nav-fade`.

Mobile has a sticky horizontal category strip, edge fade, menu icon, full category sheet, Escape close and close-on-navigation. At 390px the strip's scroll width exceeded its client width (686px VI / 567px EN versus 390px), so later categories need scrolling or the menu. The menu sets `aria-modal`, but code has no focus trap, initial focus, focus restoration or body-scroll lock. In the preview, opening it left focus outside the dialog and body overflow remained visible; Escape closed it.

**Impact:** categories can be overlooked; keyboard readers can remain behind an apparently modal menu.

**Smallest safe fix:** reuse the existing accessible sheet/dialog primitives without changing visual design; add a clearer category-overflow affordance if needed.

**Changes:** frontend code; no database change.

### 10. Search persistence works; discovery and result limits remain basic
**Status: partially fixed · P2**

**Location:** `src/routes/search.tsx`, `SearchPage`, `searchQuery`, `validateSearch`; `src/lib/news.functions.ts`, `getNews`; `src/lib/news/normalize.ts`, `normalizeTitle`.

The query is stored in `?q=`, capped at 200 characters, submitted explicitly and synchronized on navigation. `bank` remained after reload and returned 38 matches in this sample. Matching is accent-insensitive AND substring matching over headline/excerpt/publisher, ordered chronologically rather than by relevance. There are no suggestions, category/publisher/language/date filters or pagination. The server returns at most 80 results while reporting the full match count.

**Impact:** broad searches can imply all counted matches are displayed; novice queries receive little help.

**Smallest safe fix:** first show displayed-versus-total count and continuation; then approved filters persisted in URL/query keys. Prefer suggestions derived from real categories/publishers, not invented trends.

**Changes:** UI and search-function code; no database change for searching current feeds.

### 11. UI/article language difference is intentional and now explained
**Status: partially fixed / expected behavior · P2**

**Location:** `src/lib/i18n/context.tsx`, `LangProvider`, `getSourceLang`; `src/components/news/Story.tsx`, `StoryMeta`; `src/routes/story.$id.tsx`, `Story`; `src/routes/saved.tsx`.

VI/EN changes interface copy, not publisher text. The inspected EN story retained its Vietnamese headline/excerpt, displayed a VI badge, “Original in Vietnamese” and “no translation yet.” Saved retains the snapshot's language; source language elsewhere derives from feed configuration. Cookie preference initializes the interface. This audit used separate language-cookie contexts, not a fresh live toggle test; prior reports record toggle/reload QA.

**Impact:** the previous missing article-language explanation is fixed; students still cannot restrict browsing to a language.

**Smallest safe fix:** preserve original text and notice; consider an original-language filter under item 10. No automatic translation without a separate approved content workflow.

**Changes:** optional frontend/search code; no database change.

### 12. Manual refresh is public and cooldown is instance-local
**Status: confirmed architecture; live feedback needs test · P1 reliability priority**

**Location:** `src/lib/news.functions.ts`, `refreshNews`; `src/lib/news/ingest.server.ts`, `forceRefresh`, `refresh`; `src/start.ts`, `csrfMiddleware`; `src/components/news/Freshness.tsx`, `Freshness`.

The POST has no reader-auth requirement; existing server-function CSRF middleware is registered. A populated snapshot checked within 60 seconds returns `refreshed: false`; empty snapshots bypass that cooldown. `inflight` combines simultaneous work only within an instance. Recycling/multiple instances reset or bypass a global cooldown. UI disables the active request, invalidates news queries and selects checked/cooldown/error toast. Manual requests and multi-instance behavior were intentionally not exercised in this read-only audit.

**Impact:** repeated requests can produce more publisher fetches than a reader expects; local cooldown is not a global traffic limit.

**Smallest safe fix:** retain public browsing; verify existing request protection through the platform scan and add an approved shared rate/cooldown mechanism if needed. Do not claim authentication alone solves global limits.

**Changes:** server code/platform configuration; shared storage only if the chosen solution requires it. No bookmark-policy change.

### 13. Feed cache/failure handling works by design, but status copy overstates timing
**Status: partially fixed; limitations confirmed · P1 durability / P2 messaging**

**Location:** `src/lib/news/ingest.server.ts`, `fetchAllFeeds`, `buildSnapshot`, `getSnapshot`; `src/lib/news/sources.ts`; `src/routes/sources.tsx`, `Sources`; both dictionaries, `sources.intro2`.

Fifteen configured feeds are grouped by host, with up to five workers, 250ms between same-host fetches and a seven-second per-feed timeout. Each feed contributes up to 30 normalized items. Failed feeds retain previous real stories only while that instance retains its snapshot. Cold failure has no retained fallback. TTL is ten minutes: ages 10–30 minutes serve stale while starting refresh; over 30 minutes awaits refresh. There is no persistent archive or scheduler in this implementation. Fire-and-forget refresh is not durable scheduled work.

The live sources page showed 15/15 responding, with normalized counts of 30 each except Federal Reserve 20 and ECB 15. These are per-feed pre-global-dedup counts, not unique homepage totals. The page says checks occur “at most about every 10 minutes,” although manual refresh permits earlier checks. `checkedAt` records check start, not successful completion. Failure metadata includes error/last success, but the table renders only Unavailable and latest publication time.

**Impact:** apparent freshness can be mistaken for successful/current publication; outages lose continuity after restart.

**Smallest safe fix:** clarify automatic versus manual timing, display last successful check/retained count on failures and separate attempt time from completion. Persistent archive/schedule needs separate approval.

**Changes:** code/copy; database/schedule only for durable persistence, not status clarity.

### 14. Bookmark protections and minimal data model are currently present
**Status: prior permissions issue fixed; live ownership tests needed · P1 verification priority**

**Location:** `drizzle/migrations/0000_reader_bookmarks_baseline_permissions.sql`; `src/lib/bookmarks.ts`, `ownedBookmark`, `bookmarkIdentity`; `src/lib/bookmarks.functions.ts`.

Read-only database inspection confirmed RLS enabled, owner-only authenticated SELECT/INSERT/DELETE policies, primary key `(user_id, canonical_url)` and minimal publisher snapshot columns. Effective anon privileges: none of SELECT/INSERT/UPDATE/DELETE/TRUNCATE. Authenticated: SELECT/INSERT/DELETE allowed; UPDATE/TRUNCATE denied. Plain user UUIDs, no added profile fields. Migration inspection reports one applied entry and consistent history. RPCs bind owner from validated context, return private/no-store and treat duplicate-key insert conflicts idempotently.

**Impact:** broad grants from the previous checkpoint are no longer an outstanding finding. Actual live cross-account enforcement is not proven by schema inspection or mocked RPC tests.

**Smallest safe fix:** preserve policies/data; obtain authorized live read-only ownership verification when possible. Do not reapply the baseline.

**Changes:** QA first; no database change established.

### 15. Bookmark list has no pagination
**Status: confirmed implementation gap; truncation not reproduced · P2**

**Location:** `src/lib/bookmarks.functions.ts`, `listBookmarks`; `src/lib/reader.tsx`, bookmark query; `src/routes/saved.tsx`, `SavedArticles`; `src/components/news/SaveStory.tsx`, `saved` calculation.

One ordered SELECT loads snapshots without range/cursor; every signed-in page loads that list and Save determines state by searching it. Saved renders all returned rows. The database API's actual configured row cap and any collection exceeding it were not checked; no private collections were read.

**Impact:** collection growth increases page/cache cost; if an API cap is hit, older bookmarks may not appear and their Save state may be wrong.

**Smallest safe fix:** paginate Saved and decouple current-story bookmark membership from the paginated snapshot list; preserve owner-scoped queries and canonical identity.

**Changes:** code/tests; no schema change inherently required.

### 16. QA and documentation contain unfinished/stale evidence
**Status: confirmed · P2**

**Location:** `docs/phase-3-build-1-report.md`; `docs/phase-2-build-1-qa.md`; `roadmap.md`; `README.md`; `src/routes/README.md`; `package.json`; `src/test/*`.

Phase 3 reports 55 passing tests in 11 files and lint with zero errors/nine warnings, but lint preceded final test additions. Phase 2 reports 34 tests/zero lint errors/eight warnings. Both explicitly leave independent TypeScript and production-build commands unverified. There is no typecheck script. Existing tests cover normalization/images/ranking, routes, bookmark validation/RPCs, mocked sessions and mocked email modes; no current end-to-end magic-link-to-save or ingestion cooldown/failure tests were found. Historical managed build OK cannot be rechecked because current observability logs are absent.

Roadmap still says “Commit safe checkpoint” unchecked, although HEAD includes Phase 3 implementation, tests, report and migration. README says “Implement exactly the screenshot and nothing else,” links an older project/live app and incorrectly implies every edit is automatically committed. Route README contains generic examples rather than the actual editorial/auth/Saved/retired-redirect inventory. The old live link is not evidence this remix is published.

**Impact:** reviewers may repeat completed fixes or assume missing verification passed.

**Smallest safe fix:** reconcile documentation against HEAD; rerun permitted tests/lint after approved changes; use managed build evidence and keep independently blocked checks explicitly unchecked. Add focused tests with each corrected flow.

**Changes:** documentation/tests; no database change.

## Platform security evidence — not a new security review

The returned 8 December scan results contain no findings for the current app/database scanners; the dependency scan is marked out of date. No recent deep-scan result was returned. Run a scan from the Security tab before making a security readiness claim. This audit does not certify the app secure or replace live ownership/callback verification.

## Corrected, dependency-aware implementation order

1. **Reconcile checkpoint/QA evidence first:** preserve completed Phase 3 work and permissions; verify existing auth redirect/email configuration read-only. Do not reapply migrations or mark independent TypeScript/production checks complete.
2. **Repair the interrupted Save journey:** define safe return-path and explicit intent handling; implement callback error/recovery and session-ready return-and-save behavior together. Retain publisher snapshot/URL so feed churn cannot destroy pending intent. Test sign-in/sign-up, expired links/intent, duplicate saves and failed saves with mocks first; live email/account checks require permission.
3. **Clarify refresh and failure semantics:** separate attempts/success, automatic/manual timing and retained-source status. Add targeted cooldown/failure tests. Shared rate control and persistent cache/archive are separate approval decisions, not hidden bookmark changes.
4. **Make mobile navigation accessible:** reuse existing dialog primitives, retaining the sheet's appearance; verify focus, Escape, restoration and category discovery. Leave desktop header unchanged unless a reproducible case appears.
5. **Reduce browsing friction:** shorten initial homepage Latest; rename For You to current section browsing; show search displayed/total counts and continuation, then approved URL-persisted filters. Preserve ranking, attribution and source text.
6. **Handle bookmark scale if needed:** paginate collections with independent membership lookup before claiming unlimited saved collections. No migration is currently required.
7. **Only after explicit product/data approval:** add a verified learning layer or durable public article archive. Do not invent explanations, introduce AI, expand accounts into profiles, or create a schedule without approval.
8. **Regression QA and documentation:** check VI/EN public routes, exact header widths, mobile dialog, image fallback/deduplication, callback/return flow and private cache isolation. Keep unavailable live tests and independent commands visibly unresolved; update reports from actual results, not inherited checkboxes.

No implementation or publishing is authorized by this report.