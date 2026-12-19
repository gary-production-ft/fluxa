# System Architecture — Fluxa Phase 1

```mermaid
flowchart LR
  MOB["Flutter App (Android / iOS / Web)\nRiverpod + go_router + Dio + Prism Tokens"] -->|HTTPS + JWT + Idempotency| API["NestJS Fastify API (:4000/api)\nStateless + Pino + Prometheus"]
  API -->|Prisma ORM| PG["PostgreSQL 16\nPartitioned Attempts & XP Events"]
  API -->|Cache / Rate Limit / ZSET| RED["Redis 7"]
  API -->|EmailProvider| MAIL["Mailpit (Dev) / SMTP"]
  API -->|OpenAPI Spec| CTR["/packages/contracts\nGenerated Dart & TS Types"]
```

## Key Architectural Guarantees
- **Stateless API:** Zero in-memory session state; rotating refresh tokens with family reuse detection stored hashed in PostgreSQL.
- **Zero-Key Deterministic Providers:** `LocalEmailProvider`, `ConsolePushProvider`, `NoopCrashReporter`, and deterministic adaptive/hint engines work out of the box with no API keys.
- **Idempotent Writes:** Client-generated `idempotencyKey` on practice submissions prevents duplicate XP on offline sync retries.
- **Time-Partitioned Ledger:** `question_attempts` and `xp_events` partitioned for 1M-user scale with indexed hot queries.
