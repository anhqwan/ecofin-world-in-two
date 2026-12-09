# EcoFin — feature and route inventory

Source snapshot: migration/standalone-vercel branch, checked 2026-12-09. This is a source map, not proof that every live integration has been exercised.

## Core routes
| Route / file | Purpose | Status / evidence |
|---|---|---|
| / — src/routes/index.tsx | Editorial homepage | Core public route |
| /section/$category — src/routes/section.$category.tsx | Category news listing | Validates category and loads news query |
| /news/$category — src/routes/news.$category.tsx | Alternate category route | Inspect redirect/current implementation before changing |
| /story/$id — src/routes/story.$id.tsx | Story detail | Current story route; lookup bounded by feed snapshot |
| /search — src/routes/search.tsx | Search | URL-backed query and incremental results; inspect pagination helpers |
| /sources — src/routes/sources.tsx | Feed/source status and methodology | Exposes freshness/failure status |
| /auth — src/routes/auth.tsx | Email magic-link sign-in/sign-up | Mocked flows tested; live email round-trip not proven |
| /saved — src/routes/saved.tsx | Private saved stories | Authenticated bookmarks; live signed-in test not proven |
| root — src/routes/__root.tsx | App shell/providers | Preserve QueryClient/ReaderProvider ordering and SSR safety |

## Retired prototype routes
Route files explicitly redirect to / with 301 in this source snapshot: /assistant, /markets, /knowledge/ and /article/$slug. They are retired prototype routes, not live features. Do not revive without explicit product approval.

## Important code map
| Area | Main files | Responsibility |
|---|---|---|
| Feed registry | src/lib/news/sources.ts | Publisher RSS URLs, categories, language tags, cache/cooldown constants |
| RSS ingestion | src/lib/news/ingest.server.ts | Server-side feed fetching, snapshot, stale-while-revalidate, concurrency/failure handling |
| Feed normalization | src/lib/news/normalize.ts, types.ts, time.ts | Normalize publisher data, IDs and timestamps |
| News access | src/lib/news.functions.ts, src/lib/news/queries.ts, pagination.ts | Server functions and query patterns |
| Ranking | src/lib/ranking.ts | Deterministic Top Stories selection |
| Home | src/components/news/HomeFront.tsx | Homepage composition |
| Story UI | src/components/news/Story.tsx, SectionFront.tsx, NewsFront.tsx | Story cards, sections and listings |
| Reader identity | src/lib/reader.tsx | Auth/session and reader context |
| Bookmarks | src/lib/bookmarks.ts, bookmarks.functions.ts, pending-bookmark.ts, usePendingBookmark.ts | Authenticated save, validation and pending intent |
| Reader UI | src/components/news/SaveStory.tsx, src/routes/auth.tsx, saved.tsx | Save/sign-in/return/saved page |
| Localization | src/lib/i18n/context.tsx, vi.ts, en.ts, lang.functions.ts | VI/EN UI language and persistence |
| Database | drizzle/schema.ts, drizzle/migrations/, supabase/ | Tracked bookmark schema and migrations |
| Root/runtime | src/router.tsx, src/routes/__root.tsx, vite.config.ts | TanStack Start SSR and build/runtime configuration |

## Data and behavior boundaries
The configured feed registry includes VnExpress, Tuổi Trẻ, Thanh Niên, CafeF, VnEconomy, Federal Reserve, ECB, CNBC and BBC News. See src/lib/news/sources.ts for exact endpoints and category mappings. Five category IDs are defined: vietnam, world, economy, finance and markets.

RSS snapshots are in-memory and per server instance; this is not a persistent archive. Saved bookmarks are persisted in Supabase and intended to be private per authenticated user under RLS. UI language is cookie-persisted; article text remains in publisher language.

## Verification boundaries
Historical QA reports record 55/55 unit tests and 34/34 earlier tests, plus selected browser smoke checks. They do not establish live auth, real email delivery, signed-in cross-account RLS, successful independent build, or standalone Vercel deployment. Re-run checks on the exact branch/commit being changed.