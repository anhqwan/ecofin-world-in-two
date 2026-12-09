# EcoFin Supabase backup status

Snapshot target: Lovable project 18e16a8c-14d2-4c29-bba3-21b96ea454b8
Source revision inspected: 19513d866769e4c629cf2ddd15eb8c04c736d12b
Inspection date: 2026-12-09

## Verified read-only inventory

- Supabase database is enabled.
- Application schemas/tables visible in the inventory: public.reader_bookmarks and drizzle.__drizzle_migrations.
- Auth user count: 0 at inspection time.
- Storage buckets: 0 at inspection time.
- Storage object counts: none returned because no buckets were listed.
- drizzle migration journal contains one migration: 0000_reader_bookmarks_baseline_permissions.
- The source migration is preserved in ../drizzle/migrations/0000_reader_bookmarks_baseline_permissions.sql.

## Important limitation

This directory is an inventory and schema reference, NOT a completed database export.
The Lovable database-query action limit was reached during inspection. No pg_dump, full data export, auth export, storage object export, or restore test was performed.
Do not treat this as a restorable full Supabase backup.

The only application table found is reader_bookmarks. Its row count was previously observed as zero, but the current attempt to re-check rows was blocked by the database action limit. Re-check before relying on that observation.

## Remaining work

1. Obtain an approved Supabase database export path (Supabase CLI/pg_dump or supported project restore workflow).
2. Export database roles, schema, data, policies, grants, indexes, and migration history.
3. Export Auth configuration and users using a supported Supabase method.
4. Download Storage objects (currently no buckets were listed).
5. Record environment variable NAMES and configure values securely in the destination. Never commit .env or secret values.
6. Restore into a separate destination project and verify before switching production.

## Safety

- Original Lovable/Supabase project has not been modified by this inventory.
- No users, rows, buckets, or objects were created or deleted.
- Secrets are intentionally excluded from GitHub.
