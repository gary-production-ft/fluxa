# Product Requirements Document (PRD) — Fluxa Phase 1

**Product:** Fluxa (*"Learn. Code. Compete."*) — Learn Flutter & Dart  
**Target Platforms:** Android (minSdk 23+), iOS (15+), Web (one Flutter codebase)  
**Scale Target:** Architected for 1,000,000 registered users (~150k DAU, ~10k peak concurrent)

## 1. Personas
| Persona | Background | Primary Goal | Key Friction Solved |
|---|---|---|---|
| **Asha (Beginner)** | New to mobile dev, 10 min/day on Android | Build first working Flutter app | Avoids setup confusion via 60s first-win & guided Level 0/1 |
| **Marcus (Switcher)** | Knows JS/Python, wants Dart & Flutter fast | Master null safety & widget architecture | Placement quiz skips syntax basics; adaptive questions focus on gaps |
| **Elena (Competitor)** | CS student aiming for top mastery | Pass boss battles cleanly & collect badges | Timed boss challenges, Mistake Notebook, deterministic Momentum rewards |

## 2. Core User Journeys (Phase 1 P0)
1. **First-Win Guest Onboarding (< 60s):** Animated splash (<= 1.8s, overlaps startup) -> 60s interactive Dart predict-output win (+50 XP, Flux celebrates) -> Daily pace picker (5/10/20 min) -> Notification prompt (after reward) -> Guest-to-account merge.
2. **Auth & Recovery:** Email+password (Argon2id), 6-digit email OTP, password reset with 6-digit verification code, session management, GDPR export & account deletion, COPPA under-13 gate.
3. **Core Learning Loop:** Home ("Next best step" with time estimate) -> Constellation Map (15 levels, zoom/pan) -> Concept Lesson (solid surface + interactive predict check) -> Adaptive Practice (6 Phase-1 question types, server-validated) -> Mistake Notebook & SM-2 Revision -> Chapter Boss Battle (20m timer, 85% pass, +500 XP) -> Results & Badge Unlock.
4. **Profile, Flux Evolution & Settings:** 5-stage Flux evolution, earned cosmetics, holofoil trophy shelf, skill radar & heatmap, Dark/Light theme, Effects tier (Full/Balanced/Lite/Reduced), Sound/Haptics, 7-language structure.

## 3. Acceptance Criteria Matrix
| ID | Requirement | Verification |
|---|---|---|
| AC-1 | `make bootstrap && make up && make seed` runs with zero external keys | Verified in clean env / CI |
| AC-2 | Cold start < 2.5s; Balanced tier < 2% janky frames | Measured & logged in `/docs/performance.md` |
| AC-3 | Every text/surface pair in Dark & Light passes WCAG AA (4.5:1 / 3.0:1) | Automated `tokens_contrast_test.dart` |
| AC-4 | Zero dark patterns (no loot boxes, guilt copy, or fake urgency) | Automated `ethics_guardrails_test.dart` |
| AC-5 | Level 0 & Level 1 complete with >= 15 validated questions/topic + boss | Verified in `seed.ts` & CI |
