# Offline-First Sync, Push Caps & Native Home Widgets

## 1. Offline-First Conflict Resolution
- **Cached Content:** Roadmap levels, topics, and lesson briefs are cached in `SharedPreferences` (`fa_cache_v1_*`) on every successful fetch.
- **Queued Submissions:** Practice answers submitted offline are queued locally (`fa_offline_attempt_queue_v1`) with client-generated `idempotencyKey` (`mob-<questionId>-<timestamp>`).
- **Conflict Rule (Server Authoritative + Idempotent):** On reconnect, `ApiRepository.syncQueuedAttempts()` flushes queued payloads to `POST /api/practice/submit`. The server deduplicates by `(userId, idempotencyKey)` so retries never award duplicate XP.
- **UI:** Offline banner displays queued count and a one-tap **Sync Queue** action without blocking learning.

## 2. Push Notifications & Quiet Hours
- Default `ConsolePushProvider` requires zero external keys; FCM/APNs activate only when keys are added to `.env`.
- Server enforces a hard cap of `1` notification/day per user, quiet hours, and per-category opt-outs. Under-13 COPPA accounts never receive push.

## 3. Native Home-Screen Widgets (P1 Stretch Setup)
- **Android (Jetpack Glance):** Add `GlanceAppWidget` in `android/app/src/main/kotlin/.../FluxaStreakWidget.kt` reading `streakDays` and `dailyGoalMinutes` from `HomeWidget` / `SharedPreferences`.
- **iOS (WidgetKit):** Add a Widget Extension target (`FluxaWidgets`) sharing App Group `group.dev.fluxa.app` via `UserDefaults(suiteName:)` to display today's streak flame and goal ring.
