# EcoFin — canonical project context for any AI coding tool

Last consolidated: 2026-12-09
Repository: https://github.com/anhqwan/ecofin-world-in-two
Migration branch: `migration/standalone-vercel`

> Read this file, `AGENTS.md`, `CLAUDE.md`, `MIGRATION_PLAN.md`, `MIGRATION_STATUS.md`, `MIGRATION_HANDOFF.md`, `roadmap.md`, and the relevant reports in `docs/` before changing code. The code is the source of truth for implementation; these docs explain intent, constraints, and verified status.

## 0. Read the expanded handoff pack

Read HANDOFF.md and CLAUDE_PATCH_REVIEW.md first for the latest owner-facing onboarding and review of the external Claude handoff/patch.

Before coding, also read `PRODUCT_DECISIONS.md`, `FEATURE_INVENTORY.md`, `BACKUP_AND_RECOVERY.md`, and `AI_TOOL_HANDOFF.md`. These preserve product decisions, route/feature reality, backend backup gaps, and a tool-agnostic onboarding procedure.

## 1. Product identity

**Name:** EcoFin  
**North star:** Readers keep up with today's economic and financial news from credible sources.  
**North-star metric:** Stories opened by readers each day.

EcoFin is an editorial-style economics and finance news reader. It aggregates real publisher stories from RSS feeds, presents them with publisher attribution, and helps readers browse sections and open original reporting. Trust, source transparency, freshness honesty, bilingual usability, and reader privacy are core product principles.

Do not silently turn it into a generic AI chatbot, a fabricated news site, a social network, or a financial-advice product. Earlier broad aspirations for AI analysis/learning features are not proof those features exist in the current product. Treat them as future product proposals requiring explicit approval.

## 2. Current product scope — implemented / documented

- Public homepage and editorial news sections.
- Real RSS ingestion from the source registry in `src/lib/news/sources.ts`.
- Story detail pages with publisher headline, excerpt, source, publication time, image credit and link to original reporting.
- Search using URL query state.
- Source/status information and freshness disclosures.
- Vietnamese and English UI; Vietnamese is default. UI language persists in the `ecofin_lang` cookie. Publisher headlines/excerpts remain in their original language.
- Top Stories ranking is deterministic and disclosed; it is not human curation or personalized recommendation.
- Reader account sign-in/sign-up via Supabase email magic links.
- Private saved/bookmarked stories at `/saved`, with publisher snapshot and original external link.
- Retired routes redirect to homepage (see `AGENTS.md`).
- Responsive editorial layout, publisher image safeguards and localized fallbacks.

**Not currently established as implemented:** durable public article archive; daily AI-generated analysis/briefings; AI assistant/chat; personalized For You feed; watchlists/market data; comments/social; subscriptions; scheduled background ingestion. Check roadmap and code before promising any of these.

## 3. Editorial and trust rules

1. Only real publisher content from configured feeds. Never invent stories, quotes, authors, dates, images or source attributions.
2. Do not rewrite publisher content as if it were original reporting. Keep attribution and original-story links.
3. Clearly distinguish publisher text from any future EcoFin explanation or analysis.
4. Do not claim feeds are live/current beyond the freshness evidence actually available.
5. Do not imply Top Stories are human-curated or personalized.
6. Do not add fake/demo content to production.
7. Preserve the editorial design and existing public routes unless the user approves a product change.

## 4. Technical architecture (verified from repository)

- React 19
- TanStack Start / TanStack Router
- Vite 8
- Tailwind CSS 4
- TypeScript
- Supabase JS client
- Drizzle ORM / drizzle-kit dependencies
- Vitest tests, ESLint
- Bun lockfile (`bun.lock`)
- Current Vite config imports `@lovable.dev/vite-tanstack-config`, which is a Lovable-specific coupling to remove for standalone hosting.
- Supabase integration files live under `src/integrations/supabase/`.
- Server-only admin client exists in `client.server.ts`; keep service-role credentials server-only.
- Router creates a QueryClient per request to avoid cross-request SSR cache leakage.

Read `package.json`, `vite.config.ts`, `src/router.tsx`, `AGENTS.md`, and the Supabase integration modules before altering infrastructure.

## 5. Important code map

- `src/lib/news/sources.ts`: publisher feed registry.
- `src/lib/news/ingest.server.ts`: server-side RSS ingestion and in-memory snapshot.
- `src/lib/news/normalize.ts`: feed normalization, stable IDs and story normalization.
- `src/lib/news.functions.ts` / `src/lib/news.functions.ts`-related modules: server-side news data access; inspect actual route imports.
- `src/lib/ranking.ts`: Top Stories selection.
- `src/components/news/HomeFront.tsx`: homepage editorial layout.
- `src/components/news/Story.tsx`: story presentation.
- `src/components/news/SaveStory.tsx`: save action.
- `src/components/site/Header.tsx`: global navigation/account entry.
- `src/lib/reader.tsx`: reader identity/session and bookmark state.
- `src/lib/bookmarks.functions.ts`: authenticated bookmark server operations.
- `src/routes/auth.tsx`: reader auth UI.
- `src/routes/saved.tsx`: private saved-story page.
- `src/routes/story.$id.tsx`: story detail route.
- `src/lib/i18n/`: VI/EN dictionaries and language behavior.
- `drizzle/migrations/`: tracked DB migration history.

This is a navigation aid, not a complete dependency graph. Confirm imports and current file names before editing.

## 6. Data, auth and privacy

- Bookmark identity is canonical publisher URL; uniqueness is per `(user_id, canonical_url)`.
- Bookmark operations are authenticated server-side operations; row-level security is owner-only.
- Never trust client-supplied owner IDs; server context determines identity.
- Private query/cache keys include reader identity; clear private caches on identity transitions/sign-out.
- Do not expose private bookmarks across accounts.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never use a `VITE_` prefix or enter browser bundles.
- No real credentials belong in GitHub, prompts, screenshots, docs, or this file.
- Do not create test users, submit real emails, or mutate real user bookmarks without explicit permission.
- Current migration investigation previously observed Supabase enabled, tables `public.reader_bookmarks` and `drizzle.__drizzle_migrations`; Auth user count was 0 and no Storage buckets were listed at that inspection time. This is a historical point-in-time inventory, not a guarantee of current state and not a full backup.
- Full DB/Auth/Storage backup and restore verification are still outstanding.

## 7. News ingestion limitations

The documented current design uses server-side RSS ingestion with a bounded per-instance in-memory snapshot (10-minute TTL, stale-while-revalidate, max 5 concurrent fetches). The manual refresh cooldown is per instance, not globally coordinated. There is no configured scheduler/shared persistent archive. A successful feed refresh may replace a source's in-memory items; story IDs are derived from publisher URLs but story lookup searches the current snapshot. Therefore internal story links are not a durable archive. Saved publisher snapshots are more resilient and link to the original publisher.

Do not promise scheduled refresh, durable history, or globally coordinated rate limiting unless implemented and verified.

## 8. Known issues / verification debt

See `.lovable/plan.md`, `docs/phase-3-build-1-report.md`, `docs/phase-2-build-1-qa.md`, and `docs/rss-freshness-report.md` for evidence and limits. Key known items:
- Signed-out Save flow previously lost original story/pending save intent across sign-in; plan identifies this as P1. Check current source before assuming fixed.
- Real email-link delivery/callback, live signed-in bookmark save/read/remove, session expiry/refresh and cross-account behavior were not proven by mock tests.
- Story IDs resolve only against current in-memory feed snapshots; no durable archive.
- Long homepage / Latest discoverability and mobile menu focus management have documented UX debt.
- CI workflow was added on migration branch but has not yet returned a run result at last check.
- Independent build/lint/test results must be checked from current CI; historical QA in reports is not proof current migration branch builds.
- Lovable-specific Vite wrapper still requires replacement.
- No Vercel preview or production deployment has been verified.

Do not repeat historical issues as current defects without checking current source; docs date their observations.

## 9. Migration target and safe sequence

Target architecture: Claude Code (or another repository-aware coding agent) + GitHub + Vercel + Supabase.

Preferred low-risk approach:
1. Work only on `migration/standalone-vercel` until migration is validated.
2. Preserve original Lovable project and current Supabase project untouched.
3. Audit all Lovable-specific packages, runtime assumptions, generated files, preview auth/session broker, server functions and secrets.
4. Replace Lovable-specific Vite config with standard TanStack Start + Vite + React + Tailwind + Nitro/Vercel config, based on current official documentation.
5. Keep existing Supabase backend initially if it remains accessible and correctly configured; this avoids unnecessary data migration.
6. Create a safe `.env.example` with variable names/placeholders only. Configure real secrets directly in local secret storage/Vercel settings, never commit them.
7. Run frozen install, lint, tests, production build and typecheck where supported; record exact output.
8. Deploy a Preview environment, then test public routes, SSR, language persistence, RSS/news, search, auth, saved bookmarks, server API/AI integrations if present, image delivery and mobile layout.
9. Complete and privately store a full backend backup; test restore if a new Supabase project is required.
10. Only cut over production/domain after user approval and verified rollback plan.

Do not create a new Supabase project, alter production DB, change DNS, merge to main, delete Lovable resources, or disable the original service without explicit user approval.

## 10. How any AI coding tool must work

At the start of a new tool/session, read this file plus:
- `AGENTS.md`
- `CLAUDE.md`
- `MIGRATION_PLAN.md`
- `MIGRATION_STATUS.md`
- `MIGRATION_HANDOFF.md`
- `roadmap.md`
- `.lovable/plan.md`
- `docs/phase-3-build-1-report.md`
- `docs/phase-2-build-1-qa.md`
- `docs/rss-freshness-report.md`

Then:
1. Inspect git branch/status and current files before edits.
2. Summarize what exists, what is broken/unverified, and proposed next small step.
3. Do not assume a prior agent's claim is true; verify it in code, logs or tool output.
4. Make minimal, reversible changes on the migration branch.
5. Run relevant checks and report exact commands/results; distinguish historical evidence from current results.
6. Update `MIGRATION_STATUS.md` and this context document when verified architecture/scope changes.
7. Never claim completion without evidence; never invent tool results.


## 11. External Claude handoff evidence reviewed 2026-12-09

Claude supplied a separate handoff for branch backup/lovable-2026-12-09-19513d8 and a stabilization patch. The handoff reports a clean-clone run of 85/85 tests, clean tsc --noEmit, successful bun run build, and 200 lint errors / 9 warnings before its proposed formatting changes. These results are historical, apply to that reported checkout, and have not been independently reproduced on this migration branch.

Only src/lib/bookmarks.ts was reportedly compared byte-for-byte with Lovable; a full byte-for-byte audit of every source file was not completed. The handoff also reports that the file list matched except for .env being excluded and three backup-only files. Do not interpret this as proof of complete source equivalence or a full backend export.

The patch's Git blob expectations do not match the retrieved backup/lovable-2026-12-09-19513d8 branch for key files, and it expects src/lib/news/classification.ts which was not found on that branch. See CLAUDE_PATCH_REVIEW.md; do not apply the patch wholesale.

A manual, narrow port from Claude's proposal was made on this migration branch: package.json now exposes typecheck: tsc --noEmit, and CI runs Node 22 + Bun 1.4.5 with lint, typecheck, tests and build. This change has not yet been run locally. The first GitHub Actions run on HEAD f86233cbde1a2d6d6f00a15d4c824812ea2833bf (run #25) installed 553 packages, then failed at lint with 200 errors / 9 warnings: 198 Prettier errors and two no-control-regex findings in src/lib/pending-bookmark.ts lines 23 and 28. Typecheck, tests and build were skipped. The application-code patch, README changes and .env claims were not ported.
