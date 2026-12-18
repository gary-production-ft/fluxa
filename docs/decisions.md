# Architecture Decision Records (ADRs) — FLUTTER ARENA

## ADR-001: NestJS with Fastify Adapter & Stateless Horizontal Scaling
- **Decision:** Use NestJS with `@nestjs/platform-fastify`, Pino structured JSON logging, and externalized state in PostgreSQL 16 + Redis.
- **Rationale:** Fastify delivers ~2x higher HTTP throughput than Express for 3k+ req/s read-heavy workloads while keeping NestJS's modular DI, OpenAPI, and validation ecosystem.

## ADR-002: Monorepo Layout Preserving Next.js Web/Admin Alongside Flutter App
- **Decision:** Keep the existing Next.js app at the root as the web/admin portal while building `/apps/mobile` as the unified Flutter 3.x (Android, iOS, Web) client, sharing `/packages/contracts/openapi.yaml`.
- **Rationale:** Preserves Phase 1/2 web & admin investments without breaking existing routes while delivering a native-first Flutter experience for learners.

## ADR-003: Zero-Key Deterministic "AI" & Provider Abstraction
- **Decision:** Implement adaptive difficulty, weakness detection, mistake explanation, and parameterized question generation deterministically behind `AiMentorProvider`, `EmailProvider`, `PushProvider`, and `CrashReporter` interfaces.
- **Rationale:** Guarantees `make bootstrap && make up` works with zero external API keys while allowing drop-in LLM/SMTP/FCM/Sentry adapters via `.env`.

## ADR-004: Leaderboards via Redis Sorted Sets with Postgres Snapshots
- **Decision:** Maintain global, weekly, and topic rankings in Redis Sorted Sets (`ZADD`/`ZREVRANGE`) with periodic/eventual snapshots to `LeaderboardSnapshot` in Postgres, and graceful fallback to Postgres if Redis is unavailable.
- **Rationale:** Avoids `O(N log N)` full-table scans at 10k concurrent users while remaining resilient during Redis outages.

## ADR-005: Time-Partitioned Append-Only Tables & Idempotent Writes
- **Decision:** Partition `question_attempts` and `xp_events` by month in PostgreSQL migrations and require client-generated `idempotencyKey` on attempt/XP mutations.
- **Rationale:** Keeps hot indexes small at 1M-user scale and enables safe offline-first mobile retry without duplicate XP or attempts.

## ADR-006: Isolated Dart Code-Runner on Internal Network
- **Decision:** Execute untrusted Dart code only inside `/services/code-runner` on an internal-only Docker network (`runner-net`) with `read_only` rootfs, `no-new-privileges`, CPU/memory/PID caps, and bounded concurrency queue (429/503 backpressure).
- **Rationale:** Prevents RCE, fork bombs, and SSRF from ever reaching the API process or database.

## ADR-007: Offline-First Mobile Storage with JSON/SQLite Queue
- **Decision:** Use `sqflite` / `path_provider` (with web-safe `SharedPreferences` fallback) behind an `OfflineStore` repository in `/apps/mobile` to cache lessons/questions and queue offline submissions for idempotent sync.
- **Rationale:** Works reliably across Android, iOS, and Flutter Web without native FFI build issues while guaranteeing zero lost attempts offline.
