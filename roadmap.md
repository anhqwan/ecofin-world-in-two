# Roadmap
- [x] EcoFin pivot: news-only pages, live RSS ingestion, editorial design
- [x] Phase 2 final pass: prevent low-resolution images in large slots
- [x] Phase 2 final pass: complete bilingual UI across pages and states
- [x] Phase 2 final pass: verify all sections, article pages, and homepage labels/polish
- [x] Phase 2 final pass: browser QA at 1280/1024/768/390px in VI and EN
- [x] Phase 2 final pass: check source health without changing ingestion (15/15 current; earlier failure not retained)
- [x] Phase 2 Build 1 checkpoint 1: A1 image extraction + A3 display-order image deduplication
- [x] Phase 2 Build 1 checkpoint 2: A2 verified image variants + A5 hero credit + D ranking + language note
- [ ] Phase 2 Build 1: run tests, typecheck, lint, and 1280px/390px browser smoke checks
  - [x] Full Vitest suite: 34/34 tests passed (2026-12-08)
  - [x] ESLint: 0 errors; 8 existing Fast Refresh warnings (2026-12-08)
  - [x] Focused browser smoke: home, Finance section, story at 1280px/390px in VI/EN; language persistence, navigation, images/fallbacks, no overflow or normal console/runtime errors (2026-12-08)
  - [x] Reviewed environment-managed build signal: build OK (2026-12-08)
  - [ ] Separate TypeScript check: manual typecheck commands prohibited by the environment; independent result unavailable
  - [ ] Separate production build: manual build commands prohibited by the environment; production-command result unavailable
  - QA details: `docs/phase-2-build-1-qa.md`
- [ ] Optional: scheduled background refresh + stored archive (needs a database table and a schedule; not set up)

## Phase 3 Build 1 — reader accounts and bookmarks only
- [x] Repair missing VI/EN account labels and mount reader provider; connect account entry and save controls
- [x] Verify existing bookmark schema/RLS and restrict grants; tracked non-recreating baseline migration applied
- [x] Harden account cache isolation, bookmark validation and URL-keyed snapshot display
- [x] Full tests: 55/55, including mocked email flows, sessions and bookmark authorization
- [x] Lint: 0 errors, 9 Fast Refresh warnings before final test additions; final additions formatted
- [x] Signed-out browser smoke at 1280px/390px in VI/EN: home, story, Finance, search, sources, auth and saved prompts; no overflow/errors
- [ ] Live signed-in save/read/remove: unverified; user prohibits test-account creation and real-account changes
- [ ] Independent TypeScript / production commands: prohibited by environment; use managed build signal only
- [x] Add implementation/QA report
- [ ] Commit safe checkpoint
- QA constraint: no test users or real-account changes; no auth-session command, real email submissions, or live bookmark writes.

## RSS freshness and source-status follow-up
- [x] Record feed-check completion time and retain prior successful timestamps/stories when a source fails
- [x] Apply the 60-second manual cooldown to every existing snapshot, including empty ones; document its per-instance limitation
- [x] Show unavailable sources, last successful checks and retained-story status without exposing upstream error details
- [x] Correct VI/EN method copy for visit-triggered automatic checks, rate-limited manual checks and the absence of a scheduler
- [x] Focused ingestion tests: 3/3 passed; independent TypeScript check passed (2026-12-09)
- Details: `docs/rss-freshness-report.md`