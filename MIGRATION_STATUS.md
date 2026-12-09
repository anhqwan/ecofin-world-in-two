# Migration status

Date: 2026-12-09

- [x] Created isolated source snapshot branch from Lovable source snapshot.
- [x] Created migration branch `migration/standalone-vercel`.
- [x] Inspected package.json and confirmed React 19 + TanStack Start + Vite 8 + Supabase JS + Drizzle + Vitest.
- [x] Identified `@lovable.dev/vite-tanstack-config` as a Lovable-specific build dependency that must be replaced.
- [x] Chosen Vercel as target host; official TanStack/Vercel docs describe deploying TanStack Start through Nitro.
- [ ] Full source audit.
- [ ] Replace Lovable-specific build configuration.
- [ ] Remove/replace Lovable preview-only auth/session integration after testing.
- [ ] Create .env.example (names only).
- [ ] Run install, lint, tests, production build.
- [ ] Complete full Supabase backup.
- [ ] Create Vercel preview deployment and verify app.
- [ ] Production cutover (requires explicit user approval).

No production deployment or original project changes have been made.
