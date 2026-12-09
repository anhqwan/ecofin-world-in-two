# EcoFin — Master Handoff

Prepared: 2026-12-09. This is the first-read guide for any AI coding tool or developer taking over EcoFin.

## Start here

1. Read this file first.
2. Read `AI_TOOL_HANDOFF.md`, `PROJECT_CONTEXT.md`, `PRODUCT_DECISIONS.md`, `FEATURE_INVENTORY.md`, `BACKUP_AND_RECOVERY.md`, `AGENTS.md`, `CLAUDE.md`, `MIGRATION_PLAN.md`, `MIGRATION_STATUS.md`, `MIGRATION_HANDOFF.md`, `roadmap.md`, `.lovable/plan.md`, and relevant `docs/` reports.
3. Inspect the actual branch, HEAD commit, working tree, package scripts and source before making claims or edits. Documentation and previous agents can be stale.

## 1. Working with the owner

- The owner is a first-year Economics student, not a professional developer. Use Vietnamese by default and explain technical decisions in plain language: what it does, why it matters, cost, risk and rollback.
- Work in small, reversible steps. First audit and explain; ask for approval before implementing a substantive change. Do not start large refactors or new features before the owner approves the audit and plan.
- Be explicit about what was actually inspected, built, tested or deployed. Never turn a proposed change into a claim of completion.
- No paid API, new recurring cost, or cost-incurring third-party service without explicit approval.
- Do not create test accounts, send real authentication emails, change real reader accounts or mutate real user data without explicit approval. The owner has previously prohibited live-account testing.
- Never push directly to `main`, force-push, rebase or amend already-published commits. Work on an isolated branch; the owner controls merge/cutover.
- Keep the original Lovable project and current backend available as rollback until a backup and independent restore are verified.

## 2. Product identity and actual scope

EcoFin is a bilingual Vietnamese/English editorial-style economics and finance news reader. It aggregates real publisher stories from 15 configured RSS feeds and links readers to the original reporting. Current categories: Vietnam, World, Economy, Finance, and Business & Markets. Readers can browse publicly; an optional email account is used for private saved stories/bookmarks.

Core behavior and trust rules:
- Only use real stories from the configured publisher feeds. Never fabricate articles, headlines, excerpts, quotes, authors, publication times, statistics, publisher attributions or source URLs.
- No AI-generated images. Use authentic publisher/editorial images with attribution; otherwise show an appropriate typographic fallback.
- Preserve publisher attribution and links to the original article. Do not present publisher text as EcoFin's original reporting.
- Vietnamese is the default interface language, with a VI/EN switch. Publisher story text remains in its original language unless a future translation feature is explicitly approved and clearly labelled.
- Top Stories is deterministic, not human-curated and not personalized. Do not imply otherwise.
- Do not provide investment recommendations/advice. Keep any future explanations neutral and distinguish them from publisher reporting.
- Do not restore retired prototype pages or claim AI assistant, market dashboard, personalized For You, durable archive, scheduled refresh or AI analysis is implemented unless current code proves it.

## 3. Technical baseline

The source uses React 19, TanStack Start/Router, Vite 8, Tailwind CSS 4, TypeScript, Supabase JS, Drizzle, Vitest and ESLint. The package manager is Bun (`bun.lock`). The current Vite config imports `@lovable.dev/vite-tanstack-config`; this is a Lovable-specific dependency that must be audited and replaced for independent hosting while preserving TanStack Start SSR and server functions.

The Claude handoff describes a Nitro/Cloudflare-style build output and reports Node 22 + Bun working. Re-check the current configuration and actual build output before choosing the final Vercel runtime/preset. Vercel is the migration target documented by this branch; no independent Vercel Preview or production deployment is verified yet.

## 4. Project identity and branches

Repository: `https://github.com/anhqwan/ecofin-world-in-two`

- Current migration work branch: `migration/standalone-vercel`.
- Separate Lovable source checkpoint branch reported by Claude: `backup/lovable-2026-12-09-19513d8`, associated in its handoff with Lovable checkpoint `19513d866769e4c629cf2ddd15eb8c04c736d12b`.
- Another earlier source snapshot branch exists: `transfer/lovable-source-19513d8`.
- `main` was previously observed to be an older state. Never assume it is the best migration baseline.

Project identity is not fully reconciled: platform metadata previously identified Lovable project `18e16a8c-14d2-4c29-bba3-21b96ea454b8`, while the repository README points to `d3ffac6c-9987-4179-9ad8-d361d0be2743`. Do not rewrite the README or configure integrations based on the latter until the owner confirms the relationship. Do not assume a named branch, preview URL or published URL is current without checking.

## 5. Features and limitations

Implemented/documented in source: RSS ingestion, editorial homepage and sections, story views backed by the current feed snapshot, search, source/freshness status, VI/EN interface, deterministic ranking, reader email-link auth UI and private saved bookmarks with per-user RLS.

Not verified end-to-end: real email-link delivery/callback, live signed-in save/read/remove, sign-out/session transitions and cross-account RLS isolation. Only mocked/unit evidence exists for some flows. The feed cache is in-memory and per server instance; there is no durable public article archive or configured background scheduler. Story pages can therefore depend on a story remaining in the current snapshot.

## 6. Verification evidence — do not overstate it

Claude's `HANDOFF.md` reports a clean clone of `backup/lovable-2026-12-09-19513d8` with:
- `bun install --frozen-lockfile`: success (553 packages).
- Vitest: 85/85 passed.
- `tsc --noEmit`: no errors reported.
- `bun run build`: success.
- `bun run lint`: 200 errors and 9 warnings, described as 198 Prettier issues plus 2 `no-control-regex` errors.

The supplied stabilization patch later claims that 20 files were formatted and lint reached 0 errors / 9 warnings. Those two reports are not reconciled, and the patch's base does not match the named backup branch's current file blobs (see `CLAUDE_PATCH_REVIEW.md`). Treat the 85/85, typecheck and build results as Claude-reported evidence for that clean clone, not as verification of this migration branch or of the patch. Re-run all checks on the exact branch/commit being used.

This branch now includes an explicit `typecheck` script and CI steps for lint, typecheck, tests and build. The first GitHub Actions run on HEAD `f86233cbde1a2d6d6f00a15d4c824812ea2833bf` (run #25) installed 553 packages successfully, then failed at lint with 200 errors and 9 warnings. The 200 errors comprise 198 Prettier-formatting errors and two `no-control-regex` findings in `src/lib/pending-bookmark.ts` lines 23 and 28. Typecheck, tests and production build were skipped because lint failed. Do not call CI green. See [workflow run](https://github.com/anhqwan/ecofin-world-in-two/actions/runs/48277405456).

## 7. Data, secrets and migration safety

The repository is not a full backup of EcoFin. A complete Supabase database dump, fresh Auth settings/user export, Storage object export, Edge Functions/schedules inventory, secret values, hosting configuration and a restore test remain outstanding. Do not put database dumps, user data, passwords, access tokens or secrets in this public repository. Keep real credentials in a password manager or secure deployment secret store.

Do not modify schema, migrations, Auth settings, production data, DNS, domains, deployment or the original Lovable/Supabase project without the owner's explicit approval and a backup/rollback plan.

## 8. First task for a new AI agent

Do not start coding. Audit the exact checkout and report in Vietnamese:
1. branch, commit, working-tree state and files that differ from the handoff baseline;
2. actual runtime/build target and every Lovable-specific dependency;
3. implemented routes/features vs retired or planned items;
4. scripts and actual lint/typecheck/test/build results;
5. Supabase/client/server environment requirements and missing backup items;
6. mismatches among README, project IDs, branches and handoff notes;
7. one short, low-risk next step with benefits, risks and rollback.

Wait for the owner's approval before implementing that step.
