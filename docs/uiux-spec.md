# UI/UX Specification — Fluxa Phase 1

## Screen-by-Screen Wireframes & Rules
1. **Splash (`SplashScreen`):** Native `#080B16` pixel-matched to first Flutter frame -> converging particles -> logo spring overshoot -> tagline pop -> Flux peek -> shared-element handoff. <= 1.8s first run, <= 0.8s returning; tap-to-skip; static fade under Reduced Motion.
2. **First-Win Guest Onboarding (`GuestOnboardingScreen`):** 60s interactive Dart predict check (+50 XP) -> Daily pace picker (5/10/20 min) -> Notification opt-in after reward -> Guest-to-account merge CTA.
3. **Auth & Recovery (`AuthOnboardingScreen`):** Responsive split layout (`>= 880px`) / single card (`< 880px`) with Sign In (Password or 6-digit Email OTP), Create Account (strength bar + confirm + Terms + COPPA + Biometrics), and 2-step Password Recovery.
4. **Today / Home (`DashboardScreen`):** Living aurora background, Flux greeting + rest-day toggle, Daily Goal Ring, Streak Flame tier + 7-day check-ins, "Next Best Step" card with honest time estimate (`~4 min`), Daily Missions, Deterministic Daily Reward, Chapter Boss card.
5. **Constellation Map (`RoadmapScreen`):** Zoomable/pannable 15-level star-map with animated light along unlocked edges, gold orbit rings on mastered topics, breathing current node, and bottom-sheet prerequisite inspector on locked nodes.
6. **Lesson (`LessonScreen`):** Solid high-contrast `CONCEPT BRIEF`, syntax-clean `JetBrainsMono` code block, interactive `QUICK CHECK · PREDICT THE OUTPUT` with Flux reaction, and `+150 XP` Practice CTA.
7. **Practice (`PracticeScreen`):** 6 Phase-1 question types, `JellyProgressBar`, combo multiplier pill, `ShakeNo` on wrong answer, instant explanation, auto-save to Mistake Notebook.
8. **Boss Battle (`BossBattleScreen`):** Skippable intro -> Guardian Integrity HP bar + pulsing countdown -> Victory confetti or friendly defeat review.
9. **Mistake Notebook (`MistakesRevisionScreen`):** Illustrated empty state when clear; missed questions with `Your answer` vs `Expected`, explanation, and SM-2 resolve action.
10. **Profile & Settings (`ProfileScreen`):** 5-stage Flux evolution preview + earned cosmetics wardrobe, Skill Radar & activity heatmap, Holofoil Trophy Shelf, Theme switcher (Dark/Light/System), Effects Tier, Sound/Haptics, 7-Language selector, GDPR Export & Delete Account confirmation.

## Accessibility & Responsiveness
- Minimum `48x48`dp touch targets; WCAG AA contrast (`>= 4.5:1` body, `>= 3.0:1` large); full RTL (`Directionality`) and dynamic text scaling (`1.0x`–`1.6x`) without overflow.
