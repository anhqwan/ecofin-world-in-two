# Phase 3 quality fix — interrupted checkpoint

## Status
Workspace credits ran out during implementation on 2026-12-08. This is **not a verified completion**. Full tests, lint, post-fix managed build review and desktop/mobile VI/EN browser QA remain unfinished. Phase 2 parent QA stays unchecked. No accounts, emails, bookmarks, schema or stored records were changed; nothing published.

## Reproduction and live feed evidence
- Before edits, the running `/sources` page in EN rendered all 15 original feed section labels raw (including Kinh doanh, Vĩ mô – Đầu tư, Tài chính quốc tế). Reproduced via Playwright; screenshot `/tmp/browser/quality/before-sources.png` (temporary, not portable).
- All 15 configured feeds returned HTTP 200; normalized pre-fix feed counts: 30 each except Federal Reserve 20 and ECB 15. After normal deduplication: World 77, Vietnam 90, Economy 65, Finance 89, Markets 85. Evidence in temporary `/tmp/feed-before.json` and `/tmp/feed-audit.log`.
- The exact current World item was: **Phở Thìn từng được bán với giá 200.000đ/bát từ 7 năm trước: Vì sao lúc ấy vẫn được coi là rẻ?**
- URL: https://cafef.vn/pho-thin-tung-duoc-ban-voi-gia-200000d-bat-tu-7-nam-truoc-vi-sao-luc-ay-van-duoc-coi-la-re-188261208083159369.chn
- Feed/source ID: `cafef-quoc-te`, configured category `world`.
- Original excerpt: **Đó là vì tô phở ấy được bán ở Tokyo, một trong những thành phố đắt đỏ bậc nhất thế giới.** This is an overseas event, not verified domestic leakage. It remains World deliberately. The user’s earlier specific domestic item could not be matched conclusively; do not claim all Phở Thìn stories should leave World.
- A real domestic control exists in `cafef-doanh-nghiep` (markets): **Đoàn Hải Trung là ai: Cựu học sinh Amsterdam sinh năm 2001, 20 tuổi đã làm Giám đốc Phở Thìn Hà Nội, bị ông Đoàn Trọng Thìn phủ nhận là 'truyền nhân'**. Excerpt: **Trước khi mâu thuẫn nổ ra, Đoàn Hải Trung từng xuất hiện trên truyền thông và mạng xã hội với vai trò gắn khá chặt với Phở Thìn 13 Lò Đúc.** Regression fixture tests this real content hypothetically arriving in `cafef-quoc-te`; it was NOT observed there today.
- Current World titles were reviewed: no conclusively domestic World item identified; ambiguous subjects require more examination. Vietnam feeds contain obvious foreign/global examples: Tesla–SpaceX merger, US stock trading, Qatar/Hormuz, Jensen Huang/Nvidia, world gold. Post-rule counts and complete re-review remain unfinished; no article was discarded.

## Changes made, not yet fully validated
- Typed VI/EN source-section display dictionaries preserve raw feed metadata, publisher names and URLs. Relative-time strings and notification accessibility labels moved into dictionaries. English dictionary structurally satisfies a widened Vietnamese dictionary type.
- Sources now uses localized display sections. Saved language badges gain original-language titles. Auth disables native browser validation text so existing localized validation handles invalid email (no email sent).
- New deterministic article classifier preserves topic desks; geographic hints can be overridden using matching source/URL host, recognized local subjects, local business/action evidence. Explicit overseas event locations prevent brand-origin misclassification; passing Vietnam mentions are insufficient. Ambiguous cases retain hint and internal reason.
- Normalization, cached reads and retained failed-feed items use classifier. Newly created bookmark snapshots and existing snapshot display use same pure correction without storage writes. Existing saved snapshots lack excerpts, so corrections must stay conservative.
- Added classification tests and dictionary/rendered Sources tests. Updated existing bookmark equality assertion to allow internal diagnostic field. Tests have NOT been run.
- Latest intermediate managed diagnostics showed typing issues during edits; fixes were subsequently written but a clean final managed signal has NOT been verified. Do not report preview repaired until rechecked.

## Files
`src/lib/news/classification.ts`, `sources.ts`, `types.ts`, `normalize.ts`, `ingest.server.ts`; `src/lib/bookmarks.ts`; VI/EN dictionaries, i18n context/format; Sources/auth/saved routes; notification component; new classification/i18n tests and adjusted bookmark test; AGENTS.md; roadmap.md; this report.

## Resume checklist
- Recheck managed diagnostics and fix compile errors before further work.
- Format changed files, run full Vitest and lint; independent build/typecheck commands prohibited by environment.
- Finish route/state rendered localization coverage (existing tests include mocked auth but new test primarily covers Sources).
- Reassess classifier false positives, especially mixed local/foreign comparison and overseas-business stories; collect before/after counts without dropping records.
- Run VI/EN desktop/mobile browser smoke across all live routes, Sources, category links, one domestic CafeF story and one genuinely international story; inspect overflow and errors.
- Preserve Tokyo Phở Thìn in World unless further source evidence changes geography. Explain distinction instead of claiming the reported defect was reproduced exactly.