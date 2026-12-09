# Standalone migration handoff

## Current repository facts
- App framework: React 19 + TanStack Start + Vite 8.
- Styling: Tailwind CSS 4.
- Backend SDK: Supabase JS; Drizzle ORM packages are installed.
- Tests: Vitest; lint: ESLint.
- Lockfile: `bun.lock`.
- The current Vite config imports `@lovable.dev/vite-tanstack-config`; this is the known Lovable-specific build coupling.

## What has been prepared on this branch
- A separate migration branch based on the source snapshot.
- Claude Code guardrails and migration plan.
- A CI workflow that attempts frozen Bun install, lint, tests and production build on pushes/PRs.
- An environment-variable template containing only placeholder values.

## What is deliberately not done
- No credentials or secrets have been copied into GitHub.
- No database, Auth users, Storage objects, policies or Supabase settings have been modified.
- No production deployment, DNS change or cutover has been made.
- No claim is made that CI/build passes until GitHub Actions actually runs and reports a result.

## Required next engineering work
1. Audit the full source tree for Lovable-specific imports, generated config, preview auth/storage brokers and runtime assumptions.
2. Replace the Lovable Vite wrapper with a standard TanStack Start + Vite + React + Tailwind + Nitro configuration suitable for Vercel, using the current official TanStack Start Vercel deployment guide.
3. Confirm the correct Bun lockfile format and runtime version from the repository and CI.
4. Audit server-only Supabase admin imports and every external API integration.
5. Build and test in CI; fix actual errors one by one.
6. Only then connect Vercel to this repository/branch and add real environment variables through Vercel's secure settings UI.
7. Verify Preview behavior before Production cutover.

## Backend continuity
Initial target is to reuse the existing Supabase project if access and configuration permit. This is a connectivity decision, not a full backup. The existing Supabase project must remain untouched until a separate complete backup and restore validation are finished.
