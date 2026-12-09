# Migration status

Date: 2026-12-09

- [x] Created isolated source snapshot branch from Lovable source snapshot.
- [x] Created migration branch `migration/standalone-vercel`.
- [x] Inspected package.json and confirmed React 19 + TanStack Start + Vite 8 + Supabase JS + Drizzle + Vitest.
- [x] Identified `@lovable.dev/vite-tanstack-config` as a Lovable-specific build dependency that must be replaced.
- [x] Chosen Vercel as target host; official TanStack/Vercel docs describe deploying TanStack Start through Nitro.
- [x] Added source-backed product decisions, feature/route inventory, backend backup register and universal AI-tool handoff docs.\n- [x] Retrieved current Lovable project metadata and confirmed Supabase is enabled.\n- [ ] Full source audit.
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
