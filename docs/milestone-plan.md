# FLUTTER ARENA — Milestone Execution Plan

| Milestone | Scope | Est. Time | Exit Gate |
|---|---|---|---|
| **M1: Foundation, Contracts & Infra** | `/docs/decisions.md`, `/packages/contracts/openapi.yaml` + codegen, `scripts/bootstrap.sh`, `Makefile`, `/infra` (Helm, Terraform, Grafana, Prometheus, Docker Compose) | 1h | Contracts valid, bootstrap generates `.env` cleanly |
| **M2: Backend (Fastify, DB, P0/P1, Seed)** | Fastify + Pino + Metrics, partitioned Prisma schema, Auth (Argon2id, reuse detection, sessions, email), Smart Question Gen, Weakness Detector, Boss Battles, Redis Leaderboards, GDPR/Audit, Level 0–3 Seed (15+ Q/topic), Unit + Security + Resilience + E2E tests | 3h | `npm run typecheck`, `npm test` (>=85% domain), `npm run test:e2e`, `npm run build` all pass |
| **M3: Code Runner & Load/Adversarial Tests** | Hardened Dart runner with backpressure (429/503), adversarial suite (fork bomb, OOM, infinite loop, net/fs), `k6` load & soak scripts, `/docs/scalability.md` & `/docs/db-performance.md` | 2h | Adversarial suite passes, k6 scripts validated |
| **M4: Flutter 3.x Mobile + Web App** | Riverpod, `go_router`, `dio`, offline cache/sync, 7-language i18n ARB (incl. Arabic RTL), all P0/P1 screens, Android/iOS configs, unit + widget + golden + integration tests | 4h | `flutter analyze`, `flutter test` (unit/widget/golden) green, web & APK builds |
| **M5: CI/CD, Docs & Final Verification** | `.github/workflows/ci.yml`, `/docs/security.md`, `/docs/release.md`, `/docs/runbook.md`, `CONTRIBUTING.md`, `make test-all`, final honest report | 1h | `make test-all` green, release artifacts & docs complete |
