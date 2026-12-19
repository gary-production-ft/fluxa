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

## ADR-008: Working Brand "Fluxa" & Trademark Isolation
- **Decision:** Adopt "Fluxa" (tagline: "Learn. Code. Compete.", subtitle: "Learn Flutter & Dart") in `/packages/brand/brand.json` and update package/bundle IDs to `dev.fluxa.app` (with `Widgetly` and `Kodaro` documented as fallbacks in `/docs/brand.md`).
- **Rationale:** Avoids Google trademark conflicts ("Flutter"/"Dart") in app names, logos, and store IDs while keeping all brand metadata in a single JSON source of truth.

## ADR-009: Physics-Based Motion System & Runtime Effects Tiers
- **Decision:** Centralize all animations in `/apps/mobile/lib/core/motion/` using `SpringDescription` physics tokens (`bouncy`, `snappy`, `gentle`, `wobbly`, `heavy`) and 4 adaptive tiers (`full`, `balanced`, `lite`, `reduced`).
- **Rationale:** Guarantees a cohesive bouncy feel at 60 fps on mid-range Android devices by stepping down a tier if >5% of frames exceed the 16.6ms budget over 10s, and honoring OS reduce-motion.

## ADR-010: Bundled Fonts & Procedural CC0-Equivalent Sound Synthesis
- **Decision:** Bundle open-licensed fonts locally (or system-safe fallback without runtime font network calls) and generate short `.wav` SFX procedurally via `scripts/generate-brand.mjs` into `apps/mobile/assets/audio/`.
- **Rationale:** Zero external asset/API dependencies, deterministic offline startup, and clean licensing documented in `/docs/licenses.md`.

## ADR-011: Separate Admin Flutter Web Entrypoint & 5-Role RBAC
- **Decision:** Build the admin dashboard at `apps/mobile/lib/admin/main_admin.dart` with its own web build target, mandatory TOTP 2FA, 30-min idle timeout, and 5 RBAC roles (`super_admin`, `content_admin`, `moderator`, `support`, `analyst`).
- **Rationale:** Keeps admin code completely out of student mobile binaries while enforcing strict least-privilege security and audit logging.

## ADR-012: DTCG Design Tokens & Dual Dark/Light Prism Arena Themes
- **Decision:** Store all colors (with OKLCH tonal ramps), typography, spacing, radii, and motion springs in `/packages/design_tokens/tokens.json` and compile to Dart (`prism_tokens.dart`) and CSS (`tokens.css`).
- **Rationale:** Guarantees a single source of truth across Dark and Light themes and enables automated WCAG AA contrast testing on every text/surface pair.

## ADR-013: Impeller Fragment Shader Background with Adaptive Fallback
- **Decision:** Implement the living aurora/nebula background using a bundled GLSL `FragmentProgram` (`shaders/prism_aurora.frag`) pre-warmed at startup, falling back to a static gradient on Lite/Reduced Motion.
- **Rationale:** Delivers flagship visual depth at 60 fps on Impeller without runtime asset downloads or battery drain on low-end devices.

## ADR-014: Interactive Constellation Map & 5-Stage Flux Evolution
- **Decision:** Render the 15-level curriculum as a zoomable/pannable `InteractiveViewer` star-map (`ConstellationMap`) and evolve `FluxMascot` deterministically across 5 mastery stages with unlockable cosmetics.
- **Rationale:** Replaces generic vertical lists with memorable spatial progression and long-term mastery collection goals without loot boxes.

## ADR-015: Component Gallery & Automated Golden/Contrast Gates
- **Decision:** Maintain a standalone component gallery (`lib/gallery/main_gallery.dart`) and enforce automated WCAG AA contrast tests, engagement-ethics lint tests, and widget golden tests in CI.
- **Rationale:** Catches visual regressions, contrast failures, and dark-pattern copy before any screen ships.

## Phase 2 Milestone Plan & ADRs

- **Milestone Plan:** M1 Runner & Adversarial Suite -> M2 Playground UI & Executed Questions -> M3 Leaderboards, Friends & Soft Leagues -> M4 Offline Sync, Push & Widgets -> M5/M6 Enterprise Admin Studio & Certificate/Share Artifacts -> M7 7-Language i18n & Compliance -> M8 Level 2–3 Content & Certificates -> M9 Scale/k6/Soak/Resilience -> M10 Security & A11y -> M11 Release Engineering & Final Verification.

## ADR-016: Procedural Guilloche Certificate & Shareable Achievement Cards
- **Decision:** Render verified completion certificates (`FluxaCertificateCard`) and shareable achievement cards purely in Dart `CustomPainter` (procedural guilloche border + deterministic QR matrix + tamper-evident verification code) with zero external image/PDF runtime dependencies.
- **Rationale:** Keeps the zero-key offline-first guarantee while producing crisp vector showpieces on Android, iOS, and Web.

## ADR-017: Weekly Soft Leagues (Promotion-Only) & Focus Code Workspace
- **Decision:** Implement weekly soft leagues of ~30 learners with promotion-only tiers (no demotion/loss) alongside a landscape-adaptive `PlaygroundScreen` with Focus Mode, queue position state, and `Ctrl/Cmd+Enter` shortcut.
- **Rationale:** Preserves healthy engagement guardrails while delivering a fast, distraction-free coding workspace across mobile and desktop web.
