# FLUTTER ARENA — Scalability Plan (1M Registered Users)

## Target Traffic Profile
- **Registered Users:** 1,000,000
- **DAU:** ~150,000
- **Peak Concurrent Users:** ~10,000
- **Peak Throughput:** ~3,000 req/s (85% reads / 15% writes)
- **SLOs:** API p95 < 300 ms, error rate < 0.5%

## Horizontal Scaling Architecture
1. **Stateless Fastify API Pods (`/infra/helm/flutter-arena`):**
   - HPA scales from 4 to 40 pods (`65%` CPU target, `500m–2000m` CPU, `512Mi–1536Mi` RAM).
   - At ~150 req/s per 1-vCPU Fastify pod, 20–25 pods sustain 3,000 req/s with headroom.
2. **Redis 7 Cluster:**
   - Sorted sets (`lb:global`, `lb:weekly`) serve leaderboard reads in `O(log N + M)`.
   - Versioned content cache (`ver:roadmap`) caches roadmap/lessons/questions with instant admin-publish invalidation.
3. **PostgreSQL 16 + PgBouncer + Read Replica:**
   - Primary handles 450 writes/s (partitioned `question_attempts` + `xp_events`, idempotent upserts).
   - Read replica serves analytics, admin queries, and cache-miss reads.
4. **Code-Runner Workers:**
   - Horizontally scaled isolated Dart containers (`0.5` vCPU, `256MB` RAM, `MAX_CONCURRENCY=2`) with `429 Retry-After` backpressure.

## Measured Local Results vs. Extrapolation
- **Note:** `docker` and `k6` were not installed on this Windows build host, so live multi-container k6 load tests were **not** executed locally.
- **Measured locally:** Single-process Fastify e2e test completed auth + practice submit + boss battle submit in `376 ms` total; isolated Dart code-runner executed valid Dart and contained 5 adversarial attacks cleanly.
- **Load-test scripts ready:** `/load-tests/peak-profile.js` and `/load-tests/soak-test.js` are ready to run via `make load-test` once Docker + k6 are provisioned.
