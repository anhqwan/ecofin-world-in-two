<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## EcoFin rules
- Public editorial routes remain available without an account; `/auth` and `/saved` provide reader accounts and private bookmarks. Other retired routes stay as 301 redirects to `/`. Why: bookmarks must not gate news browsing.
- All stories come from publisher RSS feeds listed in `src/lib/news/sources.ts`; never add sample, invented or AI-written article content, times, authors or images. Why: trust is the product.
- Feeds are fetched server-side in `src/lib/news/ingest.server.ts` with a bounded per-instance snapshot (10-min TTL, stale-while-revalidate, 5 concurrent fetches). Why: no storage/cron configured yet; Workers limit concurrent outbound requests.
- Feeds whose dates lack a timezone are read in the publisher's local offset (Vietnamese feeds: GMT+7); items dated >30 min in the future are dropped. Why: Tuổi Trẻ omits zones.
- Article geography uses one deterministic classifier during normalization, cached reads and bookmark display; strong local subject evidence may override geographic feed hints, while overseas events and ambiguous cases retain appropriate hints. Why: mixed feeds must not dictate geography blindly, and snapshots must stay consistent without database rewrites.
- Publisher section display labels are keyed by typed feed IDs in both dictionaries; original feed metadata is unchanged. Why: source-owned metadata and localized interface labels have different responsibilities.
- Times render in fixed Asia/Ho_Chi_Minh zone; relative times only after hydration (`useNow`). Why: avoid hydration mismatch.
- UI language defaults to Vietnamese (`vi`) and persists via the `ecofin_lang` cookie (`src/lib/i18n/lang.functions.ts`); story headlines and excerpts stay in the publisher's original language with a VI/EN tag. Why: avoids SSR hydration flash and keeps attribution honest.
- Homepage Top Stories are selected deterministically in the UI layer (`src/lib/ranking.ts`) by recency, small image/excerpt bonuses, and a two-story source cap. Why: prevents one high-volume feed from crowding out others without claiming human curation or regional/language balancing.
- Bookmark reads/writes use authenticated server functions and owner-only RLS, with canonical publisher URL uniqueness and a minimal snapshot. Why: private collections must survive feed churn without crossing account boundaries.
- Mount one ReaderProvider inside QueryClientProvider; private query keys include user identity and identity transitions clear bookmark caches. Why: auth changes must not show another reader's saved data.