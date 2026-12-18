<div align="center">

<img src="https://raw.githubusercontent.com/gary-production-ft/fluxa/main/packages/brand/generated/fluxa-banner.gif" alt="Fluxa Animated Banner" width="100%" />

# Fluxa — Learn. Code. Compete.

**A production-grade, 1M-user-ready gamified platform for learning Flutter & Dart through structured skill trees, adaptive practice, isolated Dart code execution, timed Boss Battles, and global leaderboards.**

[![Flutter](https://img.shields.io/badge/Flutter-3.35%2B-02569B?logo=flutter&logoColor=white)](https://flutter.dev)
[![Dart](https://img.shields.io/badge/Dart-3.9%2B-0175C2?logo=dart&logoColor=white)](https://dart.dev)
[![NestJS](https://img.shields.io/badge/NestJS-11%20Fastify-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com)
[![Next.js](https://img.shields.io/badge/Next.js-16%20App%20Router-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)](https://redis.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com)
[![Download APK](https://img.shields.io/badge/Android%20APK-Download%20Latest%20(50%20MB)-34D399?logo=android&logoColor=white)](https://github.com/gary-production-ft/fluxa/raw/main/releases/fluxa-android-latest.apk)

<br />

<img src="https://raw.githubusercontent.com/gary-production-ft/fluxa/main/packages/brand/generated/fluxa-demo.svg" alt="Fluxa Learning Loop" width="100%" />

</div>

---

## Download & Install Latest Android APK

Anyone can install **Fluxa** directly on an Android phone (Android 6.0+ / `minSdk 23`, no USB or PC server needed):

- **Direct APK Download:** [**Download `fluxa-android-latest.apk` (50.0 MB)**](https://github.com/gary-production-ft/fluxa/raw/main/releases/fluxa-android-latest.apk) (`releases/fluxa-android-latest.apk`)
- **Package ID:** `dev.fluxa.app`
- **Install on Phone:** Tap the downloaded `.apk` file on your Android device and allow *"Install from this source"* when prompted, or install via USB:
  ```bash
  adb install -r releases/fluxa-android-latest.apk
  ```

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Product Vision](#2-product-vision)
3. [Key Features](#3-key-features)
4. [Screenshots](#4-screenshots)
5. [Technology Stack](#5-technology-stack)
6. [Architecture Overview](#6-architecture-overview)
7. [Project Folder Structure](#7-project-folder-structure)
8. [Installation & Zero-Key Bootstrap](#8-installation--zero-key-bootstrap)
9. [Environment Variables](#9-environment-variables)
10. [Development Setup](#10-development-setup)
11. [Running the Applications](#11-running-the-applications)
12. [Build Instructions](#12-build-instructions)
13. [API Documentation](#13-api-documentation)
14. [Database Architecture](#14-database-architecture)
15. [Testing & Verification](#15-testing--verification)
16. [Deployment](#16-deployment)
17. [Security Considerations](#17-security-considerations)
18. [Performance & Accessibility](#18-performance--accessibility)
19. [Roadmap](#19-roadmap)
20. [Contributing](#20-contributing)
21. [License](#21-license)
22. [Credits](#22-credits)

---

## 1. Project Overview

**Fluxa** (*"Learn. Code. Compete."* — *Learn Flutter & Dart*) is a full-stack learning platform engineered across **mobile (Android & iOS), web, backend API, isolated code-runner, and an independent Admin Web Studio**. Instead of passive video playlists, learners progress through a 15-level Skill Tree, complete interactive lessons, solve 9 question types with server-side validation, run real Dart code in a sandboxed container, defeat timed Boss Battles, and build healthy daily habits with **Flux** (our vector mascot).

---

## 2. Product Vision

- **Active Mastery Over Passive Watching:** Every topic cycles through *Learn → Understand → Build → Boss Challenge → Unlock Next*.
- **Zero-Key & Deterministic by Default:** Runs end-to-end with zero external API keys (`make bootstrap && make up && make seed`). Adaptive difficulty, weakness detection, and smart question generation are 100% deterministic behind clean provider interfaces.
- **Healthy Engagement:** Zero loot boxes, zero variable-ratio rewards, zero guilt/shame copy, rest-day streak banking, and COPPA under-13 safeguards ([Engagement Ethics](docs/engagement-ethics.md)).

---

## 3. Key Features

| Area | Capabilities |
|---|---|
| **15-Level Curriculum** | Level 0 (*Developer Foundation*) through Level 14 (*Professional Projects*) with prerequisite gating & gold mastery rings |
| **Adaptive Practice** | 9 question types (`mcq`, `predict_output`, `find_error`, `fill_code`, `debugging`, `code_writing`, `ui_challenge`, `practical_task`, `conceptual`) + server-side validation |
| **Mistake Notebook & Revision** | Auto-captures wrong answers with explanations + SM-2/Leitner spaced-repetition review queue |
| **Isolated Dart Playground** | Queue-based sandboxed Dart SDK runner (`read_only` FS, `no-new-privileges`, 5s timeout, 32 KB output cap) |
| **Boss Battles** | Server-enforced countdown timer, Boss HP bar, 85% pass threshold, anti-replay XP, victory confetti |
| **Motion & Effects Tiers** | Physics springs (`bouncy`, `snappy`, `gentle`, `wobbly`, `heavy`), runtime frame-timing auto-step-down (`Full` / `Balanced` / `Lite` / `Reduced`) |
| **7-Language i18n + RTL** | English, Hindi, Spanish, Arabic (full RTL), Portuguese, Indonesian, French |
| **Offline-First Mobile** | Cached roadmap/lessons + idempotent offline attempt queue with one-tap sync |
| **Separate Admin Studio** | Dedicated Flutter Web entrypoint (`lib/admin/main_admin.dart`) with TOTP 2FA, 5-role RBAC, `Ctrl+K` command palette, content CRUD, and immutable Audit Log |

---

## 4. Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="https://raw.githubusercontent.com/gary-production-ft/fluxa/main/docs/screenshots/mobile-signin.jpg" alt="Fluxa Sign In Screen" width="240" />
        <br />
        <sub><strong>Sign In &amp; Email OTP</strong></sub>
      </td>
      <td align="center">
        <img src="https://raw.githubusercontent.com/gary-production-ft/fluxa/main/docs/screenshots/mobile-register.jpg" alt="Fluxa Create Account Screen" width="240" />
        <br />
        <sub><strong>Learner Registration</strong></sub>
      </td>
      <td align="center">
        <img src="https://raw.githubusercontent.com/gary-production-ft/fluxa/main/docs/screenshots/mobile-dashboard.jpg" alt="Fluxa Today Dashboard Screen" width="240" />
        <br />
        <sub><strong>Today Dashboard &amp; Missions</strong></sub>
      </td>
    </tr>
  </table>
  <sub><em>Live captures from physical Android 15 device (V2144 • 13942390790008N, 752 ms cold start)</em></sub>
</div>

---

## 5. Technology Stack

- **Mobile & Cross-Platform App (`apps/mobile`):** Flutter 3.35+, Dart 3.9+, Riverpod, `go_router`, `dio`, `flutter_secure_storage`, `shared_preferences`, `flutter_localizations` + `intl` (ARB).
- **Web Portal (`src/`):** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Framer Motion, Monaco Editor, Zustand, Zod.
- **Backend API (`apps/api`):** NestJS 11 (`@nestjs/platform-fastify`), Prisma ORM, PostgreSQL 16, Redis 7 (`ioredis`), BullMQ, Argon2id, JWT + rotating refresh tokens, Pino JSON logs, Prometheus `/api/metrics`, Swagger `/api/docs`.
- **Code Runner (`services/code-runner`):** Isolated Dart SDK container with static API blocklist (`dart:io`, `dart:isolate`, `dart:ffi`), bounded concurrency queue, and `429 Retry-After` backpressure.
- **Infrastructure (`infra/`):** Docker Compose, Helm chart (HPA + PDB), Terraform skeleton, Prometheus + Grafana dashboards, GitHub Actions CI.

---

## 6. Architecture Overview

```mermaid
flowchart LR
  MOB["Flutter App (Android / iOS / Web)"] -->|HTTPS + JWT + Idempotency| API["NestJS Fastify API (:4000/api)"]
  ADM["Flutter Admin Web (2FA + RBAC)"] -->|HTTPS + TOTP| API
  WEB["Next.js Web Portal (:3000)"] -->|REST| API
  API -->|Prisma + Partitioned Tables| PG[("PostgreSQL 16")]
  API -->|Sorted Sets + Versioned Cache| RD[("Redis 7")]
  API -->|Internal runner-net| RUN["Isolated Dart Code-Runner (:4001)"]
  API -->|/api/metrics| PROM["Prometheus + Grafana"]
```

---

## 7. Project Folder Structure

```text
.
├── apps/
│   ├── api/                  # NestJS Fastify REST API, Prisma schema, migrations, seed, unit/e2e tests
│   └── mobile/               # Flutter 3.x app (lib/main.dart) & Admin Web (lib/admin/main_admin.dart)
├── services/
│   └── code-runner/          # Isolated Dart SDK execution service + adversarial test suite
├── packages/
│   ├── brand/                # Single source of truth brand.json + generated SVGs, icons, banners
│   └── contracts/            # OpenAPI 3.1 spec + generated TypeScript & Dart client contracts
├── src/                      # Next.js 16 web frontend & mock/http ApiClient
├── infra/                    # Helm chart, Terraform skeleton, Prometheus & Grafana configs
├── load-tests/               # k6 peak-profile and 30-min soak test scripts
├── scripts/                  # bootstrap.sh, generate-brand.mjs, generate-contracts.mjs, test-all.mjs
└── docs/                     # ADRs, brand, motion, learning-engine, scoring, security, release, runbook
```

---

## 8. Installation & Zero-Key Bootstrap

```bash
git clone <repo-url>
cd "flutter edu"

# 1. Generate cryptographic secrets into .env + contracts + brand assets (no API keys required)
make bootstrap
```

<details>
<summary>What <code>make bootstrap</code> generates automatically</summary>

- Creates `.env` (never overwrites an existing `.env`) with random `POSTGRES_PASSWORD`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `PII_ENCRYPTION_KEY`, and `INITIAL_SUPER_ADMIN_PASSWORD`.
- Generates TypeScript and Dart API contracts from `packages/contracts/openapi.yaml`.
- Generates all Fluxa SVGs, Android/iOS/Web icons, social share PNG, and 8 procedural CC0 WAV sound effects.

</details>

---

## 9. Environment Variables

See [`.env.example`](.env.example):

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_MODE` | `mock` | `mock` (`MockApiClient`) or `http` (`HttpApiClient`) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | NestJS API base URL |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL 16 connection string |
| `REDIS_URL` | `redis://redis:6379` | Redis 7 connection string (graceful Postgres fallback if down) |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Generated by `bootstrap.sh` | JWT & refresh token signing secrets |
| `PII_ENCRYPTION_KEY` | Generated by `bootstrap.sh` | 32-byte hex key for AES-256-GCM PII encryption |
| `CORS_ORIGINS` | `http://localhost:3000,http://localhost:8080` | Strict CORS allow-list |
| `CODE_RUNNER_URL` | `http://code-runner:4001` | Isolated Dart execution service URL |
| `SCORE_WEIGHT_*` | `0.35 / 0.25 / 0.20 / 0.20` | Configurable leaderboard composite weights |

---

## 10. Development Setup

```bash
# Backend API
cd apps/api && npm install && npx prisma generate

# Flutter Mobile & Admin Web
cd apps/mobile && flutter pub get && flutter gen-l10n

# Next.js Web
npm install
```

---

## 11. Running the Applications

### Full Stack (Docker Compose)
```bash
make up     # Starts postgres, redis, mailpit, code-runner, api, worker, prometheus, grafana
make seed   # Applies Prisma migrations and seeds Level 0–3 curriculum + demo users
```

### Flutter App on Connected Android Device / Emulator / Web
```bash
cd apps/mobile
flutter devices
flutter run -d <DEVICE_ID> --flavor prod --dart-define=FLAVOR=prod
# Admin Studio (Web):
flutter run -t lib/admin/main_admin.dart -d chrome
```

### Next.js Web Portal
```bash
npm run dev   # http://localhost:3000
```

---

## 12. Build Instructions

```bash
# Android Release APK & Play Store App Bundle
cd apps/mobile
flutter build apk --release --flavor prod
flutter build appbundle --release --flavor prod

# Flutter Web (Student) & Flutter Web (Admin Studio - separate bundle)
flutter build web --release
flutter build web -t lib/admin/main_admin.dart --release -o build/web-admin

# iOS IPA (requires macOS + Xcode)
flutter build ipa --release --flavor prod
```

---

## 13. API Documentation

- **OpenAPI 3.1 Spec:** [`packages/contracts/openapi.yaml`](packages/contracts/openapi.yaml)
- **Live Swagger UI:** `http://localhost:4000/api/docs` (when API is running)
- **Key Endpoints:** `/api/health`, `/api/ready`, `/api/metrics`, `/api/auth/*`, `/api/roadmap`, `/api/practice/submit`, `/api/boss/:battleId`, `/api/playground/submit`, `/api/leaderboard`, `/api/compliance/*`, `/api/admin/*`.

---

## 14. Database Architecture

PostgreSQL 16 + Prisma (`apps/api/prisma/schema.prisma`) with 3 versioned migrations (`0001_init`, `0002_scale_compliance`, `0003_v2_rbac_2fa_admin`), monthly range-partitioned archive tables (`QuestionAttemptPartitioned`, `XpEventPartitioned`), idempotency keys (`IdempotencyRecord`), and indexed hot paths documented in [`docs/db-performance.md`](docs/db-performance.md).

---

## 15. Testing & Verification

Run the unified verification runner across the entire monorepo:

```bash
node scripts/test-all.mjs
```

This executes:
1. OpenAPI Contract Codegen
2. Backend `tsc --noEmit`, Jest unit tests (`mastery.engine`, `providers`, `admin`, `auth`), Fastify E2E tests, and `nest build`
3. Dart Code-Runner adversarial security suite (`services/code-runner/adversarial.test.mjs`)
4. `flutter analyze` & `flutter test` (unit, widget, RTL/large-text, splash/onboarding, admin 2FA, ethics guardrails)
5. Next.js `tsc --noEmit` & `eslint`

---

## 16. Deployment

- **Kubernetes / Helm:** [`infra/helm/flutter-arena/`](infra/helm/flutter-arena/Chart.yaml) (4–40 pod HPA, PDB, liveness/readiness probes).
- **Observability:** Prometheus scrapes `/api/metrics`; Grafana dashboard pre-provisioned in [`infra/grafana/dashboards/flutter-arena.json`](infra/grafana/dashboards/flutter-arena.json).
- **Operations & Store Release:** See [`docs/runbook.md`](docs/runbook.md) and [`docs/release.md`](docs/release.md).

---

## 17. Security Considerations

- **Auth:** Argon2id, 15-min JWT access tokens, rotating refresh tokens with family reuse detection, 5-strike exponential lockout, breached-password check, and mandatory TOTP 2FA + 10 recovery codes for admins.
- **RBAC:** 5-role admin matrix (`SUPER_ADMIN`, `CONTENT_ADMIN`, `MODERATOR`, `SUPPORT`, `ANALYST`) enforced server-side with immutable `AuditLog`.
- **Code Runner:** Isolated on `internal: true` Docker network, `read_only` FS, non-root `1001:1001`, static `dart:io`/`dart:isolate`/`dart:ffi` blocklist, 5s timeout, 32 KB output cap.
- Full STRIDE threat model in [`docs/security.md`](docs/security.md).

---

## 18. Performance & Accessibility

- **Measured Cold Start (V2144 Android 15):** `637 ms` (`LaunchState: COLD`, `< 2.5 s` budget).
- **Runtime Frame-Timing Guard:** Automatically steps down `EffectsTier` (`full -> balanced -> lite`) if `> 5%` of frames exceed `16.6 ms`.
- **Accessibility:** WCAG AA contrast (`#F8FAFC` / `#94A3B8` on `#080B16` / `#11172A`), 48dp minimum touch targets, semantic labels, RTL Arabic layout, and OS reduce-motion support.

---

## 19. Roadmap

- **Completed:** Phase 1 Web UI, Phase 2 Fastify/Postgres/Redis/Code-Runner backend, Addendum v2 Fluxa brand, physics motion system, 2-layer splash, 60s guest onboarding, gamification FX, and separate Admin Web Studio.
- **Next:** Live multi-container `k6` load testing on a Docker host, signed Play Store AAB & App Store IPA submissions, and real-time WebSocket tournaments.

---

## 20. Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Always run `node scripts/test-all.mjs` before opening a pull request.

---

## 21. License

No repository-wide open-source license file is currently included; third-party font and procedural audio attributions are documented in [`docs/licenses.md`](docs/licenses.md).

---

## 22. Credits

Built with Flutter, NestJS, Next.js, PostgreSQL, Redis, and Dart.
