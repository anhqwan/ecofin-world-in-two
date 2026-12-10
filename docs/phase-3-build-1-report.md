# EcoFin Phase 3 Build 1 — continuation checkpoint

## Implemented
- Completed bilingual reader labels, `/auth`, root ReaderProvider, header account entry, story-row/detail save actions and signed-out inline prompts.
- Email magic-link sign-in uses `shouldCreateUser: false`; signup explicitly uses `true`. Both return to public `/auth`; successful email submission is not treated as signed-in. Confirmation settings unchanged.
- `/saved` renders the retained publisher snapshot and original external link, including source, publication time, category, original language and safe images. Display items are matched by URL rather than array index after image deduplication.
- Canonical publisher URL is the unique bookmark identity; strict validation excludes caller ownership fields. Server-context identity binds inserts. All bookmark RPCs require existing auth middleware and return private/no-store responses.
- Private query keys include reader identity. Identity transitions hide previous snapshots and clear private cache; sign-out cancels queries, clears cache and replaces navigation. Save mutations are serialized and stale-account completion callbacks are ignored.

## Existing database and migration verification
- This remix uses a different managed backend from the original project; no new database was created.
- Existing `reader_bookmarks` storage, all snapshot columns, primary key `(user_id, canonical_url)`, and owner-only SELECT/INSERT/DELETE RLS policies were verified through read-only schema inspection.
- Original migration SQL was absent and the local journal empty. History inspection reported consistent history with schema predating Drizzle; it did not recover the source migration.
- Actual role-privilege checks found broad grants including anon and authenticated UPDATE. RLS already restricted rows, but grants were narrowed.
- Applied tracked `drizzle/migrations/0000_reader_bookmarks_baseline_permissions.sql`: IF NOT EXISTS portable baseline leaves existing table/data intact; existing policies retained; grants restricted. This is a baseline/permissions correction, not a blind repeat CREATE.
- Post-migration checks: RLS true; authenticated SELECT/INSERT/DELETE true, UPDATE false; anon SELECT/INSERT/DELETE false. Three authenticated owner-only policies unchanged.
- Email authentication tool confirmed it was already enabled. No account created, auth-session command executed, emails submitted or real bookmarks changed.

## QA
- `bunx vitest run --maxWorkers=2`: **55/55 tests**, 11 files, passed after final test additions. Covers canonical URL normalization, unsafe URLs, snapshot validation, owner injection rejection, mocked guarded RPCs, duplicate insert conflicts, reader cache isolation, sign-out and mocked magic-link signup/sign-in/error states. These mocks do not prove live authentication/RLS behavior.
- `bun run lint`: **0 errors, 9 Fast Refresh warnings**. This run preceded the last account-flow test and route-test additions; those additions were formatted with Prettier but full lint was not repeated before credits ended.
- Environment-managed compile log: **build OK**, including account/bookmark implementation. Independent TypeScript and separate production build commands remain prohibited/unverified; Phase 2 parent QA stays unchecked.
- Browser: `/tmp/browser/ecofin-phase3/smoke.py` passed at 1280×1800 and 390×844, VI and EN. Home, real story, Finance section, search `bank`, sources, auth/signup mode, saved signed-out state, inline save sign-in prompt and language cookie persistence passed. No console/runtime errors or checked horizontal overflow. Representative desktop story/mobile auth/mobile saved screenshots reviewed.
- Existing story image rendered in the reviewed screenshot. Signed-in saved-image rendering, forced image failure and authenticated bookmark UI were not live-tested in this pass.

## Remaining limitations
- **Live signed-in save/read/remove, live sign-out, account-to-account RLS and real email-link delivery/callback are unverified**: user prohibits creating test users or altering real accounts. No claim of end-to-end live signed-in success.
- Auth provider enabled status verified; redirect allowlist/email delivery not independently exercised. Existing origin-based callback is preserved.
- No mocked signed-in browser run; mocked sessions/RPC/email flows were verified in Vitest only.
- Workspace credits ran out during wrap-up. Final full lint and any additional QA need available credits.
- No profiles, history, watchlists, personalization, AI, subscriptions, comments, new feeds, RSS/cache modifications, secrets changes or publishing.

## Files
Account/bookmark modules and routes; VI/EN dictionaries; root/header/story integration; four focused test files plus route-test extension; tracked migration and generated journal/snapshot; roadmap and AGENTS rules. Generated integration clients remain untouched.