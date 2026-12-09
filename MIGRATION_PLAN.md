# EcoFin standalone migration plan

Target: Claude Code + GitHub + Vercel + Supabase

## Why this target
The checked-in source is a React 19 / TanStack Start application, not a generic static site. Vercel has a current TanStack Start deployment path through Nitro, and Git-connected deployments provide isolated preview deployments. Supabase can remain the backend initially, avoiding unnecessary data migration while we detach the app from Lovable.

## Current starting point
- Source snapshot branch: `transfer/lovable-source-19513d8`
- Snapshot commit: `f77825abda92bb0e94339d627c9b818d8b45f7e7`
- Migration branch: `migration/standalone-vercel`
- Snapshot contained 156 changed files; this is not yet a verified exhaustive export.
- Supabase is enabled in the current Lovable project.
- Previous read-only inventory found `public.reader_bookmarks` and `drizzle.__drizzle_migrations`.
- At inventory time, Auth user count was 0 and no Storage buckets were listed.
- A full pg_dump, Auth settings export, Storage object export, and restore test have NOT been completed.

## Phase 1 — detach from Lovable
1. Audit all source files and dependencies for Lovable-only packages/runtime.
2. Replace `@lovable.dev/vite-tanstack-config` with explicit standard Vite/TanStack Start/React/Tailwind/Nitro configuration.
3. Target Vercel using Nitro; preserve SSR and server functions.
4. Audit preview auth/session broker and replace only if needed for production auth.
5. Add .env.example with variable names only.
6. Run install, lint, tests, and production build. Record exact outputs.

## Phase 2 — backend continuity
1. Initially keep the existing Supabase project connected; this minimizes migration risk.
2. Inventory all tables, views, functions, triggers, policies, extensions, Auth settings, buckets and objects.
3. Export a full database backup using Supabase-supported CLI or paid restore workflow.
4. Keep backups private/encrypted, never in this public repository.
5. Rotate/recreate secrets where needed and configure them in Vercel server environment.
6. If moving to a new Supabase project becomes necessary, restore and test there before changing app environment variables.

## Phase 3 — preview deployment
1. Import this repository/branch into Vercel.
2. Add environment variables securely.
3. Deploy a Preview environment, not Production.
4. Test routes, SSR, navigation, authentication, bookmarks, news/API calls, AI flows, image delivery, and error handling.
5. Fix failures and repeat.

## Phase 4 — cutover
Only after preview passes and backend backup is verified:
1. Confirm production domain and DNS plan.
2. Switch production deployment.
3. Keep Lovable project and old Supabase project intact as rollback sources until stability is confirmed.

## Current blockers
- No local terminal execution has been performed in this session.
- No successful npm install/lint/test/build result is available.
- Lovable-specific Vite config still needs replacement and verification.
- Full database/Auth/Storage/environment backup is incomplete.
- Vercel project has not been created or deployed.
