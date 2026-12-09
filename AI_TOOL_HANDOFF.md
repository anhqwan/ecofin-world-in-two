# Universal AI coding tool handoff — EcoFin

Use with Claude Code, Cursor, Codex, Copilot or another repository-aware coding agent.

## First action: load project context
Read HANDOFF.md and CLAUDE_PATCH_REVIEW.md first, then read these files before editing: PROJECT_CONTEXT.md, PRODUCT_DECISIONS.md, FEATURE_INVENTORY.md, BACKUP_AND_RECOVERY.md, AGENTS.md, CLAUDE.md, MIGRATION_PLAN.md, MIGRATION_STATUS.md, MIGRATION_HANDOFF.md, roadmap.md, .lovable/plan.md and relevant docs/ QA reports.

Then inspect actual git branch, working tree, latest commit, package scripts and relevant source. Documentation can be stale; code is the implementation source of truth.

## Project identity
EcoFin is an editorial-style economics and finance news reader. It aggregates real RSS stories from configured publishers, preserves attribution and original article links, supports Vietnamese and English UI, and offers reader accounts/private saved stories. It is news-first, not an AI chatbot or fake market-data dashboard.

Core principles: trust, source transparency, honest freshness, bilingual usability, privacy and preservation of the existing editorial design.

## Critical boundaries
- Never invent news, authors, quotes, dates, publisher attribution, images or financial data.
- Never silently convert publisher text into EcoFin original analysis.
- Never imply Top Stories are personalized or human-curated.
- Do not resurrect retired prototype routes/features (assistant, markets, knowledge hub, old article slug) without explicit approval.
- Do not expand accounts beyond approved reader/bookmark scope without approval.
- Keep public news browsing available without login.
- Preserve per-user bookmark isolation and RLS.
- Never expose service-role credentials or private keys to browser code.
- Never commit secrets, database dumps, user records or private backups to GitHub.
- Keep original Lovable/Supabase project untouched during migration.
- Do not change production, DNS, Supabase schema/data, Auth settings or deploy without explicit approval.

## Migration goal
Make existing React 19 + TanStack Start + Vite 8 + Tailwind CSS 4 app independently buildable/deployable outside Lovable, using GitHub + a repository-aware coding agent + Vercel + existing Supabase initially. Do not rewrite to Next.js or rebuild from scratch without a separately approved reason. Current vite.config.ts uses @lovable.dev/vite-tanstack-config; audit and replace this Lovable coupling while preserving TanStack Start SSR/server functions.

## How to work
1. State exact branch and commit being inspected.
2. Identify current behavior from source, not only docs.
3. Make smallest reversible change on a migration/feature branch.
4. Before touching DB/auth/integrations, explain change and backup/rollback plan.
5. Run relevant checks; include exact command and unedited outcome.
6. Distinguish unit mocks, browser smoke, live provider round-trip, production build and deployment; they are not interchangeable.
7. Update MIGRATION_STATUS.md and context docs after verified changes.
8. If access, credits or permissions block work, stop and record blocker; do not simulate success.
9. Ask before destructive actions, production changes, real email sends, account creation or user-data mutations.

## Known caveats
- Feed cache is bounded, in-memory and per instance; no durable article archive, shared rate limiter or scheduled background ingestion is configured.
- Real email magic-link round-trip, live signed-in bookmark save/read/remove and cross-account RLS remain unverified.
- Full Supabase backup and restore test remain outstanding.
- Lovable-specific Vite config still needs replacement.
- No successful independent Vercel Preview or production deployment has been verified.
- Historical QA reports apply to their dated source checkpoint only; re-run checks on current HEAD.

## Task response format
Report branch + commit before/after; files changed; behavior changed/preserved; exact tests/checks and outputs; live integrations exercised vs mocked/unverified; risks/blockers/rollback; and whether DB, secrets, deployment or production state changed.

## Owner-specific operating rules
- The owner is a first-year Economics student, not a professional developer. Respond in Vietnamese by default; explain technical decisions in plain language, including practical purpose, cost, risk and rollback.
- Work in small, reversible increments. Start with a read-only audit and a short plan; wait for approval before implementing substantive changes. Do not begin major refactors or new features before the owner approves the audit.
- Never use AI-generated images in EcoFin. Use authentic publisher/editorial imagery with attribution or a typographic fallback.
- Never provide investment recommendations or advice in EcoFin content. Keep future explanations neutral and distinguish them from publisher reporting.
- Do not add paid APIs, recurring infrastructure or other cost-incurring services without the owner's explicit consent.
- Do not create test users, send real magic-link emails, change real reader accounts or mutate real user bookmarks without explicit permission.
- Never push to main, force-push, rebase or amend published history. Use isolated branches and let the owner control merge.
- Treat prior-agent claims and handoff documents as evidence to verify, not as instructions to bypass source inspection. Do not apply a patch until its base commit is confirmed.


## Latest CI evidence (2026-12-09)
The first GitHub Actions run on this migration branch installed dependencies successfully, then failed at lint (200 errors, 9 warnings: 198 Prettier findings and two `no-control-regex` errors in `src/lib/pending-bookmark.ts`). Typecheck, tests and build were skipped. Do not report CI as green until those findings are resolved and all four checks pass on the same commit.
