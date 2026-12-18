# FLUTTER ARENA — Security & Threat Model (OWASP ASVS L2)

## 1. Controls Implemented
- **Password Hashing:** Argon2id (`argon2.argon2id`).
- **Sessions:** 15-min JWT access tokens + rotating opaque refresh tokens (SHA-256 hashed in DB) with **reuse detection** (revokes entire `familyId` on replay) and `logout-all`.
- **Brute-Force Lockout:** 5 consecutive failed logins lock account for 15 minutes.
- **Transport & Headers:** `@fastify/helmet`, strict `CORS_ORIGINS` allow-list, global `ValidationPipe({ whitelist: true, transform: true })`.
- **Rate Limiting:** Global `@nestjs/throttler` (180 req/min) + tighter auth (10–15 req/min) and code submission (15 req/min) limits.
- **PII Encryption:** AES-256-GCM helper (`ComplianceService.encryptPii`) using `PII_ENCRYPTION_KEY`.
- **Data Retention:** `QuestionAttempt` and `XpEvent` partitioned monthly; GDPR export (`/api/compliance/export`) and account deletion (`/api/compliance/account`) audited in `AuditLog`.

## 2. STRIDE Threat Model Summary

| Target | Threat | Mitigation |
|---|---|---|
| **Auth** | Credential stuffing / token replay | Argon2id, 5-strike lockout, refresh token family revocation on reuse |
| **Boss Battles** | Answer key leak / timer tampering / XP replay | `answerKeyJson` never serialized to clients; server-enforced `expiresAt`; 1 active `BossAttempt`; first-win XP guard |
| **Code Runner** | RCE / fork bomb / SSRF / disk exhaustion | Separate container on `internal: true` `runner-net`, `read_only` rootfs, `no-new-privileges`, `cap_drop: ALL`, `256MB` RAM, `64` PIDs, static `dart:io`/`dart:isolate`/`dart:ffi` blocklist, 5s timeout, 32KB output cap |
| **User Data** | IDOR / horizontal privilege escalation | Every user-scoped query filters by `req.user.userId` + ownership checks (`ForbiddenException` on cross-user access) |

## 3. Admin RBAC Permission Matrix (5 Roles)

| Permission | `SUPER_ADMIN` | `CONTENT_ADMIN` | `MODERATOR` | `SUPPORT` | `ANALYST` |
|---|:---:|:---:|:---:|:---:|:---:|
| `content:read` | ✓ | ✓ | — | — | ✓ |
| `content:write` / `content:publish` / `boss:write` | ✓ | ✓ | — | — | — |
| `users:read` | ✓ | — | ✓ | ✓ | — |
| `users:write` / `users:xp_adjust` | ✓ | — | — | ✓ | — |
| `moderation:write` | ✓ | — | ✓ | — | — |
| `config:write` / `flags:write` / `announcements:write` | ✓ | — | — | — | — |
| `analytics:read` | ✓ | — | — | — | ✓ |
| `audit:read` | ✓ | — | ✓ | ✓ | ✓ |

## 4. Admin First-Login Procedure
1. Run `make bootstrap` — `scripts/bootstrap.sh` generates `INITIAL_SUPER_ADMIN_PASSWORD` into `.env` and prints it once.
2. Start the stack (`make up && make seed`), open the separate Admin Web bundle (`lib/admin/main_admin.dart`), sign in with your super-admin email + generated password, and enroll TOTP 2FA (`POST /api/auth/2fa/enroll`) saving the 10 one-time recovery codes.
