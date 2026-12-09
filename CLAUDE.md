# Start here — mandatory context

Before any task, read `HANDOFF.md` and `CLAUDE_PATCH_REVIEW.md`, then read `PROJECT_CONTEXT.md`, `PRODUCT_DECISIONS.md`, `FEATURE_INVENTORY.md`, `BACKUP_AND_RECOVERY.md`, `AI_TOOL_HANDOFF.md`, `AGENTS.md`, `MIGRATION_PLAN.md`, `MIGRATION_STATUS.md`, `MIGRATION_HANDOFF.md`, `roadmap.md`, `.lovable/plan.md`, and the relevant reports in `docs/`. Treat source code and current command output as truth; historical reports are dated evidence, not current verification. Never invent missing product features, credentials, test results or migration completion.

# EcoFin — Claude Code project instructions

## Goal
Make this repository an independently buildable and deployable EcoFin application outside Lovable, targeting Vercel + the existing Supabase backend initially.

## Non-negotiable safety
- Never delete, pause, overwrite, or modify the original Lovable/Supabase project during migration.
- Work only on a feature/migration branch. Never push migration changes directly to main.
- Never commit .env, .env.local, Supabase service-role keys, database passwords, access tokens, or other secrets.
- Do not expose service-role credentials to browser code or variables prefixed with VITE_.
- Do not claim a build, test, migration, or deployment passed unless the command was actually run and its output checked.
- Preserve current product behavior and UI. Do not redesign or remove features as part of infrastructure migration.

## Current stack discovered in the repository
- React 19 + TanStack Start / TanStack Router
- Vite 8, TypeScript, Tailwind CSS 4
- Supabase JS client
- Drizzle ORM / drizzle-kit
- Vitest and ESLint
- Current vite.config.ts imports @lovable.dev/vite-tanstack-config. This is Lovable-specific and must be removed/replaced for standalone deployment.
- Current config comments indicate the Lovable wrapper configures TanStack Start, React, Tailwind, TS paths, Nitro and a Cloudflare default target. Recreate required plugins explicitly; do not blindly copy its configuration.
- Vercel supports TanStack Start via Nitro. Use the official TanStack/Vercel hosting guidance and configure Nitro's Vercel preset as needed.

## Required workflow
1. Audit all files and identify every Lovable-only dependency, runtime assumption, generated environment binding, server function, API route, and deployment-specific integration.
2. Produce a migration report before changing architecture.
3. Replace Lovable-specific Vite configuration with standard TanStack Start + Vite React + Tailwind + Nitro Vercel setup, preserving aliases and SSR behavior.
4. Inspect every server-only module. Ensure service-role client is imported only by server-only code and never bundled to client.
5. Create a safe .env.example containing variable NAMES only, with placeholder values. Never include real credentials.
6. Keep Supabase project URL and publishable key in public/client configuration as appropriate; keep service-role key and all private provider keys server-only.
7. Check auth/session storage: remove any Lovable preview-only auth/session broker dependency only after proving standard production auth works.
8. Run npm install, npm run lint, npm test, npm run build. Fix issues and record exact results.
9. Add Vercel configuration only when required by current official docs.
10. Produce a deploy checklist. Do not deploy production until user approves and preview is verified.

## Migration acceptance criteria
- App installs and builds without @lovable.dev/vite-tanstack-config or Lovable runtime.
- Main routes render under SSR and client navigation.
- Supabase read/write flows work with RLS.
- Authentication sign-in/sign-out/session persistence work.
- AI/API routes execute server-side without leaking secrets.
- No Lovable-specific runtime or preview-only auth dependencies remain in production paths.
- A preview deployment is verified before any domain/production cutover.

## Documentation
Keep MIGRATION_STATUS.md updated with completed work, commands actually run, results, and blockers. Distinguish verified facts from assumptions.


## Master handoff entry point
Read HANDOFF.md and CLAUDE_PATCH_REVIEW.md before the other context files. The owner is a non-professional developer and expects Vietnamese explanations, small approved changes, no unapproved cost, no AI-generated images or investment advice, no live-account mutation, and no edits to main or published Git history.
