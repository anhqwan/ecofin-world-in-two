# Migration status

Date: 2026-12-09

- [x] Created isolated source snapshot branch from Lovable source snapshot.
- [x] Created migration branch `migration/standalone-vercel`.
- [x] Inspected package.json and confirmed React 19 + TanStack Start + Vite 8 + Supabase JS + Drizzle + Vitest.
- [x] Identified `@lovable.dev/vite-tanstack-config` as a Lovable-specific build dependency that must be replaced.
- [x] Chosen Vercel as target host; official TanStack/Vercel docs describe deploying TanStack Start through Nitro.
- [x] Added source-backed product decisions, feature/route inventory, backend backup register and universal AI-tool handoff docs.
- [x] Retrieved current Lovable project metadata and confirmed Supabase is enabled.
- [ ] Full source audit.
- [ ] Replace Lovable-specific build configuration.
- [ ] Remove/replace Lovable preview-only auth/session integration after testing.
- [ ] Create .env.example (names only).
- [ ] Run install, lint, tests, production build.
- [ ] Complete full Supabase backup.
- [ ] Create Vercel preview deployment and verify app.
- [ ] Production cutover (requires explicit user approval).

No production deployment or original project changes have been made.


## 2026-12-09 handoff expansion
- New docs committed on this branch: PRODUCT_DECISIONS.md, FEATURE_INVENTORY.md, BACKUP_AND_RECOVERY.md, AI_TOOL_HANDOFF.md.
- Current Lovable project metadata was re-read: project is published, but Lovable agent status is `needs_attention` because workspace is out of credits. This does not establish that the published app is down.
- Project-specific Lovable knowledge was empty. Workspace knowledge read was denied (403); no claim that workspace knowledge was exported.
- Supabase status confirmed enabled. Fresh SQL inventory was blocked because the free-plan MCP database action limit had been reached; no new SQL ran. Existing database counts in docs remain historical only.
- Connected-integration listing was returned but the result is a catalogue of available connectors; it is not proof that any external integration is connected or configured. Verify exact connected state before relying on one.
- No DB data, schema, Auth users, Storage objects, secrets, production deployment or original project settings were changed.


## 2026-12-09 — external Claude handoff reviewed and CI strengthened
- [x] Reviewed uploaded Claude HANDOFF.md and ecofin-phase-a-stabilization.patch.
- [x] Added root HANDOFF.md as a first-read guide for any AI tool and CLAUDE_PATCH_REVIEW.md documenting valuable findings, base mismatches and unresolved contradictions.
- [x] Added owner-specific constraints to AI_TOOL_HANDOFF.md and context/backup/product documents: Vietnamese explanations, stepwise approval, no AI images, no investment advice, no unapproved paid services, no live test accounts/data changes, and no history rewrites.
- [x] Ported the narrow tooling improvements only: package.json adds typecheck: tsc --noEmit; .github/workflows/ci.yml pins Node 22 and Bun 1.4.5 and runs lint, typecheck, tests and build.
- [x] GitHub Actions ran on HEAD f86233cbde1a2d6d6f00a15d4c824812ea2833bf (run #25): frozen install succeeded with 553 packages; lint failed with 200 errors and 9 warnings (198 Prettier errors plus two no-control-regex errors in src/lib/pending-bookmark.ts lines 23 and 28); typecheck, tests and build were skipped. See https://github.com/anhqwan/ecofin-world-in-two/actions/runs/48277405456.
- [ ] Fix formatting in a dedicated commit and resolve the two no-control-regex findings without weakening return-path validation.
- [ ] Re-run lint, then verify typecheck, tests and production build on this exact migration branch.
- [ ] Identify the exact source commit for Claude's patch before porting any application-code hunks. The supplied patch was not applied because its expected Git blobs do not match the retrieved named backup branch.
- [ ] Resolve lint-result mismatch (200 errors / 9 warnings in handoff vs 0 errors / 9 warnings in patched roadmap) and the .env/project-ID contradictions.
- [ ] The ZIP mentioned by Claude was not attached here; only the Markdown handoff and patch were inspected.



## 2026-12-10 — fresh read-only Lovable Cloud inventory
- [x] Re-read Lovable project metadata: project 18e16a8c-14d2-4c29-bba3-21b96ea454b8, name EcoFin — Phase 3 Build 1, published; latest Lovable source commit 19513d866769e4c629cf2ddd15eb8c04c736d12b.
- [x] Confirmed database enabled (PostgreSQL/Supabase) and successfully ran fresh read-only SQL inventory.
- [x] Confirmed public application table reader_bookmarks has 0 rows; Auth user count 0; Storage bucket/object counts 0 at inspection time.
- [x] Confirmed reader_bookmarks RLS enabled with owner-scoped SELECT/INSERT/DELETE policies; no UPDATE policy returned. One Drizzle migration-journal entry observed.
- [x] Recorded current inventory in BACKUP_AND_RECOVERY.md. Lovable file listing includes a path named .env; contents were not read and must never be committed or pasted into chat.
- [ ] Owner must start and download the independent Lovable Cloud database export; no export archive has yet been produced or verified in this workflow.
- [ ] Separately inspect/download Storage assets (database inventory returned zero buckets/objects), and inspect Auth provider settings, Edge Functions, schedules, project secrets and hosting configuration.
- [ ] Restore the exported database into a separate project only after creating/choosing an owner-controlled backend and with explicit approval.
