# Listing performance guardrails (`/rank/` and `/problem/collection/`)

## What changed

- **Rank (`/rank/`)** supports optional keyset pagination via `rankingCursor` /
  `authorRankingCursor`, with offset fallback for existing page links.
- **Problem collection / list** batches tag loads (no N+1), caches anonymous
  public listings under `PROBLEMS_LIST`, and accepts `problem_id_cursor` for
  keyset pagination when sorting by `problem_id`. The collection/problem list
  pager appends `problem_id_cursor` on the immediate next-page link (offset
  fallback remains for previous/deep jumps).
- **Indexes** (migration `00292_add_indexes_listing_rank_collection.sql`) cover
  filtered rank and quality-seal collection scans.
- Language filters use CSV boundary matching instead of `FIND_IN_SET`.
- `solvedStatus` EXISTS predicates match existing Submissions indexes.

## Baseline EXPLAIN

```bash
# Catalog only (no DB):
python3 stuff/benchmark_listing_queries.py --list-only

# Against local/docker MySQL (synthetic or prod-like data):
python3 stuff/benchmark_listing_queries.py \
  --host 127.0.0.1 --port 13306 \
  --user omegaup --password omegaup --database omegaup \
  --json-out /tmp/listing-baseline.json
```

Critical query IDs are declared in both:

- `stuff/benchmark_listing_queries.py` (`CRITICAL_QUERY_IDS`)
- `stuff/listing_queries_guardrails.yml`

CI unit tests (`stuff/benchmark_listing_queries_test.py`) fail if those lists diverge.

## Suggested production metrics

| Metric | Meaning |
| --- | --- |
| `frontend.rank.p95_ms` | p95 for `User::getRankForTypeScript` |
| `frontend.problem_collection.p95_ms` | p95 for collection list entrypoints |
| `cache.problems_solved_rank.hit_ratio` | Redis/APC hit ratio for rank pages |
| `cache.problems_list.hit_ratio` | Hit ratio for anonymous collection keys |

Wire these in New Relic / the performance dashboard; alert when p95 regresses after deploys.

## Smoke checks

- `GET /rank/?length=20&rankingCursor=100` → 200
- `GET /api/problem/list/?rowcount=5&problem_id_cursor=999999999` → 200
- Compare deep-page latency: offset (`page` large) vs keyset (`rankingCursor` /
  `problem_id_cursor`).
