# RSS freshness and source-status follow-up

## Completed
- `Snapshot.checkedAt` now records completion of the feed check. A successful source receives that completion time as `lastSuccessAt`.
- Failed sources retain their previous stories, retained item count, latest story time and previous `lastSuccessAt`. Raw upstream errors remain in server logs but are omitted from the returned source status.
- The existing 60-second manual cooldown now applies whenever a snapshot exists, including when it contains no stories. This remains a per-server-instance limit, not a global or shared rate limit.
- The Sources page identifies unavailable sources, shows their last successful check when known, and states when retained stories are still displayed.
- VI/EN Sources & Method copy now describes visit-triggered checks approximately every 10 minutes, temporarily rate-limited manual checks, and the absence of a background scheduler.

## Verification
- `bun run test src/test/news-ingest.test.ts --maxWorkers=2`: **passed**, 1 file and 3 tests. Mocked network responses cover completion timestamps, failure retention, and cooldown boundaries for empty and populated snapshots.
- `oj typecheck -b --noEmit`: **passed**, exit 0 with no diagnostics.

## Deliberate limitations
- No persistent archive, background scheduler, shared storage, external rate-limit service, or globally coordinated manual cooldown was added.
- Production build was intentionally left for the final consolidated checkpoint.
- No database, schema, migration, RLS, auth, bookmark, publisher-feed, secret, or deployment changes were made.