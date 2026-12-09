# EcoFin — product decisions and intent

Last consolidated: 2026-12-09. This captures durable decisions visible in project history and current source. Newer user instructions take precedence.

## Product purpose
EcoFin is an editorial-style economics and finance news reader. Its core job is helping readers keep up with economic and financial news from credible publishers. North-star metric: stories opened by readers each day.

The product should feel like a credible publication, not a generic dashboard or AI wrapper. Preserve the existing editorial direction: restrained typography, strong headlines, clear hierarchy, source attribution, publisher imagery and responsive layouts.

## Current decisions
1. News-first, not chatbot-first. Current core product is news discovery and reading. AI analysis, learning explanations, personalized recommendations, market data/watchlists and other ideas are future proposals unless implemented and verified in source.
2. Real publisher content only. News comes from the configured RSS source registry. Never fabricate stories, authors, publication times, quotes, images or publisher attributions.
3. Attribution and publisher links are mandatory. Preserve source identity, original article URL, image credit and publisher-provided content. Do not present publisher excerpts as EcoFin original reporting.
4. Bilingual interface. Vietnamese is the default UI language; English is supported. UI language persists in the ecofin_lang cookie. Story headline/excerpt remains in its original publisher language and is tagged accordingly; do not silently translate it.
5. Global + Vietnam coverage. Current feed registry includes Vietnam publishers and international institutions/publishers. Categories in source: Vietnam, World, Economy, Finance, Business & Markets. Do not claim comprehensive global coverage; actual coverage is bounded by configured feeds.
6. Trustful ranking. Top Stories ranking is deterministic and disclosed. It is not human editorial curation or personalized recommendation.
7. Public browsing. Readers can browse editorial pages without signing in. Accounts are only needed for private saved-story functionality.
8. Minimal account data. Phase 3 scope is reader authentication and bookmarks only. Do not add profile fields, avatar, role, social graph, watchlists or preferences without explicit approval.
9. Saved-story resilience. A bookmark stores a minimal publisher snapshot so a saved story can still be rendered if the RSS snapshot changes; original publisher URL remains the destination.
10. Honest operational status. Feed checks, stale data, failures, cooldowns and manual refresh must be described accurately. Current ingestion/cache is per server instance; no global scheduler or shared rate limiter is configured.

## Historical prototype / deferred ideas
An earlier prototype contained markets, knowledge hub and demo assistant concepts. Current route source explicitly retires /assistant, /markets, /knowledge and /article/$slug to the homepage. Do not resurrect them because old files or prompts mention them.

“For You” must not imply personalization. Section navigation is not a personalized feed. Personalization was explicitly deferred until after core product validation. A durable article archive and AI-generated analysis layer were discussed, but are not established as current features. Do not add sample news or fake market prices to production.

## Recent approved implementation slices in project history
- Reader accounts + saved articles/bookmarks (Phase 3 Build 1), with strict per-user ownership and RLS.
- Signed-out Save intent should survive email magic-link sign-in and complete only after a real authenticated session is observed; safe same-origin return path, bounded validated pending snapshot, no duplicate save, retry on failure. Focused tests exist, but live email round-trip and live signed-in behavior remain unverified.
- RSS freshness/status accuracy: checkedAt means feed check completion, lastSuccessAt changes only on actual success, failed feeds retain prior successful stories, empty-snapshot manual refresh cooldown is enforced, and copy discloses visit-triggered approximate 10-minute checks, 60-second manual cooldown and no background scheduler.
- Homepage and search friction: Latest initially shows 8 then reveals 8 more, search paginates and accurately reports shown/total counts, preserving URL query and chronological order. Verify current code before assuming this work is present.

## Future decision rule
Preserve existing behavior and trust rules by default. For new features, define user problem, evidence, smallest useful version, data/privacy impact, operating cost and success metric. Do not conflate an idea in chat, a historical prototype, a roadmap item and a shipped feature.

## Owner operating constraints added from the 2026-12-09 handoff
- No AI-generated images: use authentic publisher/editorial images with proper attribution, otherwise a typographic fallback.
- No fabricated news, statistics, quotes, authors, timestamps, source links or translations. Keep publisher content and any future EcoFin explanation clearly distinguished.
- EcoFin must not provide investment advice or recommendations.
- No new paid APIs, recurring hosting/infrastructure or other cost-incurring services without explicit owner approval.
- Do not create test accounts, send live auth emails or change real reader data without permission.
- The owner is not a professional developer: communicate in Vietnamese by default and explain purpose, cost, risk and rollback in accessible terms. Work in small steps with approval between substantive changes.
