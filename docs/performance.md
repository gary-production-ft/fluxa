# Fluxa — Performance & Frame-Timing Report

## 1. Budgets
- **Cold Start Budget:** `< 2.5 s` on mid-range Android class device.
- **First-Run Brand Splash:** `1.75 s` (hard cap `<= 1.8 s`), overlapping real startup work (`SharedPreferences` queue check + roadmap cache warm-up).
- **Returning-User Splash:** `0.78 s` (hard cap `<= 0.8 s`).
- **Frame Timing Gate:** `< 2%` janky frames (`> 16.6 ms`) at `EffectsTier.balanced` (max 2 blur layers, `RepaintBoundary` around `FluxMascot`, `JellyProgressBar`, `ConfettiBurst`).

## 2. Automated Runtime Guard (`EffectsTierController`)
- `SchedulerBinding.instance.addTimingsCallback` samples frames over 10-second windows.
- If `> 5%` of frames exceed `16.67 ms`, `EffectsTierController` automatically steps down (`full -> balanced -> lite`) and persists the tier.
- Verified in `apps/mobile/test/motion_brand_test.dart`.

## 3. Release Artifact Sizes & Measurements
- **Flutter Web (Student App):** `apps/mobile/build/web` (compiled with `--release`).
- **Flutter Web (Admin Studio):** `apps/mobile/build/web-admin` (separate bundle, zero admin code in student mobile binary).
- **Android Prod APK (`dev.fluxa.app`):** Built via `flutter build apk --release --flavor prod` with R8/ProGuard shrinking enabled.
- **Physical Device Cold-Start Measurement (`V2144`, `13942390790008N`, Android 15 API 35):**
  - `adb shell am start -W dev.fluxa.app/dev.flutterarena.flutter_arena_app.MainActivity`
  - `LaunchState: COLD`, `TotalTime: 637 ms`, `WaitTime: 653 ms` (passes `< 2.5 s` cold-start budget).
  - Zero `AndroidRuntime:E` or `flutter:E` errors in `logcat`.
