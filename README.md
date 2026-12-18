# FLUTTER ARENA — Learn. Code. Compete.

Full-stack gamified Dart & Flutter learning platform (Phase 1 Next.js Frontend + Phase 2 NestJS/PostgreSQL/Dart Runner Backend).

---

## Architecture

```mermaid
flowchart LR
  FE["Next.js 16 Frontend (HttpApiClient / MockApiClient)"] -->|REST + JWT Bearer| API["NestJS API (:4000/api)"]
  API -->|Prisma ORM| DB[("PostgreSQL 16")]
  API -->|Internal runner-net HTTP| RUNNER["Isolated Dart Code-Runner (:4001)"]
```

- **Frontend (`src/`)**: Next.js App Router, TypeScript strict, Tailwind CSS, Framer Motion, Monaco Editor, Zustand, Zod.
- **Backend (`apps/api/`)**: NestJS REST API, Prisma + PostgreSQL, Argon2 password hashing, JWT access + refresh token rotation, Helmet, CORS allow-list, Throttler rate limiting, Swagger OpenAPI docs.
- **Code Runner (`services/code-runner/`)**: Isolated Dart SDK container on an internal-only Docker network (`runner-net`), `read_only` root filesystem, `non-root` user (`1001:1001`), CPU/memory/PID limits, 5s execution timeout, and concurrency queue.

---

## Quick Start

### 1. Full Stack with Docker Compose (Recommended)

```bash
cp .env.example .env
docker compose up --build
```

- **API:** `http://localhost:4000/api`
- **Swagger / OpenAPI Docs:** `http://localhost:4000/api/docs`

### 2. Frontend (Mock or Connected to API)

```bash
npm install
# Set NEXT_PUBLIC_API_MODE=http in .env.local to talk to NestJS API
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo seeded accounts (`apps/api/prisma/seed.ts`):
- **Student:** `aria@flutterarena.dev` / `ArenaPass123!`
- **Admin:** `admin@flutterarena.dev` / `AdminPass123!`

---

## Environment Variables

See [`.env.example`](.env.example):

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_MODE` | `mock` | `mock` (`MockApiClient`) or `http` (`HttpApiClient`) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | NestJS API base URL |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | — | Access token signing secret |
| `JWT_REFRESH_SECRET` | — | Refresh token signing secret |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins |
| `CODE_RUNNER_URL` | `http://localhost:4001` | Isolated Dart code-runner URL |
| `SCORE_WEIGHT_*` | `0.35 / 0.25 / 0.20 / 0.20` | Configurable leaderboard composite weights |

---

## Quality & Verification Commands

```bash
# Frontend
npm run typecheck
npm run lint
npm run build

# Backend (apps/api)
cd apps/api
npm run typecheck
npm test
npm run test:e2e
npm run build
```

Docs:
- [Design Specification](docs/design-spec.md)
- [Scoring, Mastery & Spaced Repetition Formulas](docs/scoring.md)

---

## Known Gaps & Phase 3 Roadmap

- **Docker Execution in Current Environment:** Docker Engine was not installed on this Windows host, so `docker compose up` and live PostgreSQL/Dart container execution were not run locally; API e2e tests verified the NestJS pipeline against a mocked `PrismaService`.
- **Phase 3 (AI Assistant, Tournaments, WebSockets, Certificates):**
  - **AI Mentor & Question Gen:** Streaming LLM hints/code reviews with token quotas.
  - **Real-Time Tournaments & WebSockets:** Redis pub/sub + Socket.IO gateway for live head-to-head arenas and instant leaderboard pushes.
  - **Verifiable Certificates:** Signed PDF/PNG certificate generation upon completing Level Boss Gates.
