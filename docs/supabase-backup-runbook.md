# EcoFin — Supabase backup runbook

**Purpose:** document the database backup procedure without placing production user data or credentials in this public repository.

## Important security boundary

This repository is public. **Do not commit database dumps, bookmark rows, Auth user exports, access tokens, API keys, database passwords, or Supabase secrets here.** Supabase explicitly warns not to back up database data to a public repository.

Store actual dumps in an encrypted, access-controlled location outside this repository (for example, an encrypted local drive or private cloud storage). Keep only migrations, schema documentation, and this runbook in Git.

## Observed database inventory (read-only inspection, 2026-12-09)

- Lovable project database is enabled and uses Supabase.
- Application table found in the `public` schema: `public.reader_bookmarks`.
- Observed row count for `public.reader_bookmarks`: **0** at inspection time. This is a point-in-time count, not a backup.
- Row-level security is enabled for `reader_bookmarks`.
- Policies observed:
  - `Readers select own bookmarks` — authenticated users can select rows where `auth.uid() = user_id`.
  - `Readers insert own bookmarks` — authenticated users can insert rows where `auth.uid() = user_id`.
  - `Readers delete own bookmarks` — authenticated users can delete rows where `auth.uid() = user_id`.
- Existing schema/permissions migration: `drizzle/migrations/0000_reader_bookmarks_baseline_permissions.sql`.

This inventory does **not** include a copy of the live database, Auth users, passwords, secrets, Storage objects, or project-level settings.

## Create a real database dump (run locally)

Prerequisites: install Docker Desktop and the Supabase CLI. Obtain the database connection string from the Supabase Dashboard's **Connect** panel. Do not paste it into chat, source files, shell scripts, or Git.

In a terminal, set the connection string as an environment variable for the current session, then create a directory **outside the cloned repository** with restricted access. Example for Bash:

```bash
export SUPABASE_DB_URL='postgresql://...'
mkdir -p "$HOME/ecofin-private-backups/2026-12-09"
chmod 700 "$HOME/ecofin-private-backups/2026-12-09"

supabase db dump --remote="$SUPABASE_DB_URL" \
  -f "$HOME/ecofin-private-backups/2026-12-09/roles.sql" --role-only

supabase db dump --remote="$SUPABASE_DB_URL" \
  -f "$HOME/ecofin-private-backups/2026-12-09/schema.sql"

supabase db dump --remote="$SUPABASE_DB_URL" \
  -f "$HOME/ecofin-private-backups/2026-12-09/data.sql" \
  --use-copy --data-only \
  -x "storage.buckets_vectors" -x "storage.vector_indexes"

unset SUPABASE_DB_URL
```

The command uses Supabase's CLI dump flow, which filters Supabase-managed schemas. Review the output and encrypt the backup directory before moving it to another device or cloud. Do not commit these SQL files to this repository.

## What this dump does not cover

Supabase's database dump excludes managed schemas such as `auth` and `storage`. It therefore does not by itself back up Auth users, Auth provider configuration, API keys, project secrets, Edge Functions, or the actual objects stored through the Storage API.

- Keep a separate secure record of required Auth settings and provider configuration; never store secret values in Git.
- Auth user migration/export is a separate task. Do not assume passwords can be exported and restored as plaintext.
- Back up Storage objects separately if EcoFin begins storing user-uploaded or other important files.
- Record required Edge Functions and project settings separately.

## Restore caution

Do not run restore commands against the live EcoFin database as a test. Restore into a separate disposable Supabase project first, verify schema, RLS, application data and sign-in configuration, then document the result. A database dump alone does not recreate all project-level configuration.

## Current completion status

- [x] Confirm Supabase database is enabled.
- [x] Inspect application tables and current bookmark row count.
- [x] Inspect bookmark RLS policies.
- [x] Document the existing migration and safe backup procedure.
- [ ] Generate an actual remote schema/roles/data dump locally.
- [ ] Encrypt and store the dump outside this public GitHub repository.
- [ ] Separately document and verify Auth, Storage, Edge Functions, and project settings.
- [ ] Perform a test restore into a separate project.

**Status: backup procedure documented; actual database dump and restore are not yet completed.**
