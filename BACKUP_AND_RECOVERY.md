# EcoFin — backup and recovery register

Last checked: 2026-12-09. Observed facts are separated from missing evidence.

## GitHub source and knowledge backup
- Source snapshot branch: transfer/lovable-source-19513d8, based on Lovable source ref 19513d866769e4c629cf2ddd15eb8c04c736d12b.
- Snapshot commit: f77825abda92bb0e94339d627c9b818d8b45f7e7.
- Migration branch: migration/standalone-vercel.
- Context docs now include PROJECT_CONTEXT.md, PRODUCT_DECISIONS.md, FEATURE_INVENTORY.md, MIGRATION_PLAN.md, MIGRATION_STATUS.md, MIGRATION_HANDOFF.md, CLAUDE.md and this register.
- This is source + project-knowledge documentation, not a complete backend backup.

## Backend facts previously observed (point-in-time only)
- Lovable project ID: 18e16a8c-14d2-4c29-bba3-21b96ea454b8.
- Supabase is enabled for the project (confirmed again 2026-12-09).
- Earlier observed application tables: public.reader_bookmarks and drizzle.__drizzle_migrations.
- Earlier inspection reported Auth user count 0, Storage bucket count 0 and no Storage objects.
- Earlier inspection reported one migration journal entry: 0000_reader_bookmarks_baseline_permissions.
- Earlier inspection found reader_bookmarks and owner-only RLS model.
- These observations may be stale. They are not a full schema export or fresh inventory.

## Not backed up / not verified
- No complete pg_dump/Supabase database dump has been produced.
- No complete inventory/export of tables, views, functions, triggers, extensions, grants, policies, roles or sequences is available.
- Auth user export/settings/redirect allowlist/provider configuration has not been backed up. Earlier user count was zero; recheck before cutover.
- Storage buckets, object files and policies have not been exported. Earlier inspection found zero buckets/objects; recheck.
- Edge Functions and schedules have not been exhaustively inventoried/exported.
- Supabase project settings, API keys, encryption/SMTP configuration and external integration settings have not been backed up.
- Secret values are intentionally absent from GitHub. Required variable names are documented in .env.example; values must be configured through secure provider dashboards.
- Restore to a separate non-production Supabase project has not been tested.
- Lovable MCP database action limit was reached during this 2026-12-09 follow-up; further read-only SQL inspection was blocked. No SQL query was executed after the limit response.

## Recovery approach
1. Keep original Lovable and Supabase projects intact. Do not delete, pause, disconnect, overwrite or migrate production data until backup and restore are verified.
2. When database access is available, take a fresh read-only inventory: tables/views, columns/types, constraints, indexes, functions, triggers, extensions, grants, RLS policies, sequences and migration journal.
3. Generate a full database backup using Supabase-supported backup/CLI workflow with appropriate owner access. Keep it private and encrypted; never commit it to this repository.
4. Separately export Auth configuration and any users if present/required, Storage bucket metadata and object files, Edge Functions, scheduled jobs, secret names and external service configuration. Recreate secret values securely; do not write them into repo docs.
5. Verify checksums and backup timestamps; record row counts for application tables.
6. Restore into a separate non-production Supabase project and verify schema, row counts, policies, auth configuration and object availability.
7. Only point a Vercel Preview deployment at the restored backend after successful restore verification.
8. Preserve the old backend as rollback until preview passes and user approves cutover.

## Current risk assessment
For the point-in-time inventory where Auth users, Storage buckets and objects were zero and bookmarks had zero rows, immediate user-data exposure appeared limited. This is not a guarantee of current emptiness. The largest unresolved risk is absence of a complete, restorable backend backup and proof that standalone app configuration works. Do not label EcoFin fully backed up until full backup AND restore test succeed.

## Additional source snapshot and verification notes (2026-12-09)
- Claude supplied another branch reference: backup/lovable-2026-12-09-19513d8, associated in its handoff with Lovable checkpoint 19513d866769e4c629cf2ddd15eb8c04c736d12b. Keep it distinct from the earlier transfer/lovable-source-19513d8 snapshot branch and from migration/standalone-vercel.
- Claude reports that only src/lib/bookmarks.ts was compared byte-for-byte with Lovable. Other files were not exhaustively compared, so do not call this a fully verified source mirror.
- The ZIP described by Claude was not supplied in the current conversation; only HANDOFF.md and ecofin-phase-a-stabilization.patch were attached and reviewed. Do not assume a ZIP copy exists in the Library or on the working branch.
- Claude's handoff says .env was excluded from its snapshot. A README/.env.example section in its patch claims a tracked .env held public Supabase values. This discrepancy is unresolved. Inspect the Git tree and variable references without printing or copying secret values. Never commit the real .env.
- Claude's clean-clone report (85/85 tests, typecheck and build pass) is not a database backup, restore test, live-auth test or proof of current migration-branch health.


## Fresh read-only Lovable Cloud inventory — 2026-12-10

Project metadata was re-read for Lovable project `18e16a8c-14d2-4c29-bba3-21b96ea454b8` (name: `EcoFin — Phase 3 Build 1`). Metadata identifies it as published and reports latest Lovable source commit `19513d866769e4c629cf2ddd15eb8c04c736d12b`. The project-status field still reports `needs_attention / out_of_credits`, even though read-only database queries succeeded during this session. Treat the agent/credit status as potentially stale and distinguish it from database reachability.

The database status endpoint confirms PostgreSQL/Supabase is enabled. A fresh read-only SQL inventory returned:

- Public application tables: only `public.reader_bookmarks`.
- Reader bookmark row count: 0.
- Auth user count: 0 (count only; no user records or emails were retrieved).
- Storage bucket count: 0; Storage object count: 0.
- Drizzle migration journal: one entry (id 1).
- `reader_bookmarks` columns: user_id, canonical_url, story_id, headline, publisher, source_id, original_url, image_url, image_original_url, category, language, published_at, saved_at.
- Indexes: primary/unique key on `(user_id, canonical_url)`; secondary index on `(user_id, saved_at DESC)`.
- RLS is enabled on `reader_bookmarks`; three owner-scoped policies exist for SELECT, INSERT and DELETE. No UPDATE policy was returned.
- No public-schema triggers or SQL functions were returned by the inventory query.
- Extensions observed: pg_stat_statements 1.11, pgcrypto 1.3, plpgsql 1.0, supabase_vault 0.3.2 and uuid-ossp 1.1.

This is a fresh point-in-time read-only inventory, not a database export and not a restore test. Internal Supabase schemas are managed service components and were not treated as application tables. Edge Functions, Auth provider settings, SMTP/redirect configuration, project-level secrets and other workspace integrations remain separately unverified.

The Lovable project file listing includes a path named `.env`. Its contents were deliberately not read. Do not download it into a public repository, paste it into an AI chat, or include it in a ZIP. Inspect variable names and manage secret values only in a secure owner-controlled secret store.

**Next required owner action:** start the Lovable Cloud database export in the project UI (More → Database → Manage → Settings → Export project data → Export data → Database → Start export), then download the completed archive from More → Storage and keep an encrypted copy outside Lovable. Also inspect Storage in the UI even though the latest database inventory found zero buckets and objects. Do not use Restore, Pause, Remove or Disconnect as part of this backup step.
