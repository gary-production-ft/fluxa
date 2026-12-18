# FLUTTER ARENA — Design Specification (Phase 1)

**Tagline:** Learn. Code. Compete.  
**Aesthetic:** Futuristic Developer Arena — dark obsidian surfaces paired with restrained glassmorphism for HUD chrome, and solid high-contrast surfaces for reading and coding.

---

## 1. Design Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg-main` | `#080B16` | Primary canvas background |
| `--bg-secondary` | `#11172A` | Elevated solid panels, code/lesson/question surfaces |
| `--bg-elevated` | `#17203A` | Hover states, active table rows, input wells |
| `--glass-surface` | `rgba(255, 255, 255, 0.06)` – `0.10` | HUD cards, sidebars, floating modals (`backdrop-filter: blur(12px)`) |
| `--glass-border` | `rgba(255, 255, 255, 0.12)` | 1px hairline border on glass surfaces |
| `--accent-primary` | `#8B5CF6` | Violet — primary CTAs, active nodes, XP glow |
| `--accent-secondary` | `#22D3EE` | Cyan — secondary highlights, timer, streak accents |
| `--status-success` | `#34D399` | Passed tests, mastered nodes, correct answers |
| `--status-gold` | `#FBBF24` | Achievements, rank badges, boss rewards |
| `--status-error` | `#FB7185` | Wrong answers, failed tests, boss damage |
| `--text-main` | `#F8FAFC` | Primary copy (WCAG AAA on `#080B16` / `#11172A`) |
| `--text-muted` | `#94A3B8` | Secondary labels, metadata (WCAG AA compliant) |

### Typography
- **Display / Headings:** `Space Grotesk` (or `Plus Jakarta Sans`), tight tracking (`-0.02em`)
- **UI / Body:** `Inter`, `16px` base, `1.6` line-height for lesson prose
- **Code / Metrics:** `JetBrains Mono`, tabular numerals for XP, timers, and ranks

---

## 2. Surface Rules (Hard Constraint)
- **Glassmorphism (`GlassCard`)** is used ONLY for navigation chrome, dashboard HUDs, floating achievement cards, modals, and stat summaries.
- **Solid High-Contrast Surfaces (`#11172A` / `#0D1324`)** are REQUIRED for:
  - Monaco code editors
  - Lesson reading columns
  - Practice & Boss Battle question statements and answer options
  - Test case output logs

---

## 3. Component Inventory
1. `GlassCard` — Translucent container with 1px white-alpha border, optional violet/cyan hover glow.
2. `Button` — Variants: `primary` (violet gradient), `secondary` (cyan outline), `ghost`, `danger`, `gold`. Min `44x44px` touch target.
3. `ProgressBar` — Animated spring/ease fill with optional shimmer and percentage label.
4. `XPBadge` — Tabular XP pill with subtle violet/gold icon.
5. `StreakCounter` — Flame indicator with active/at-risk state.
6. `RankBadge` — Tiered rank emblem (e.g., *Initiate*, *Widget Apprentice*, *State Tactician*, *Dart Guardian*).
7. `AchievementCard` — Floating/elevated badge card with locked/unlocked states and rarity ring.
8. `SkillNode` — Roadmap node with `locked`, `unlocked`, `in_progress`, `mastered`, and `boss` states + prerequisite connector lines.
9. `QuestionCard` — Solid-surface container rendering all 9 question types via discriminated union.
10. `CodeEditorPanel` — Lazy-loaded Monaco Editor (`dart` syntax highlighting, solid `#0B1020` theme, toolbar with Reset/Copy).
11. `TestCaseList` — Pass/fail/pending assertions with expected vs. actual output diff.
12. `Timer` — Countdown clock with warning state (`< 3:00` turns gold, `< 1:00` pulses rose).
13. `LeaderboardRow` — Rank, avatar/initials, player title, level, XP, and current-user highlight.
14. `Modal` — Accessible dialog with focus trap, `Escape` to close, and backdrop click.
15. `Toast` — Non-blocking notification stack (`aria-live="polite"`) for XP gains, badge unlocks, and Mistake Notebook auto-saves.
16. `Tabs` — Keyboard-navigable (`ArrowLeft`/`ArrowRight`) tablist with animated active indicator.
17. `EmptyState` — Clear icon, title, explanation, and primary CTA.
18. `Skeleton` — Shimmering solid/glass placeholders for loading states.

---

## 4. Layout Grid & Navigation
- **Mobile (`375px–767px`):** Single-column stack, sticky top bar with XP/Streak pill, bottom navigation bar (5 core destinations) + drawer for secondary routes.
- **Tablet (`768px–1023px`):** Collapsible left rail (`72px`), 2-column dashboard/arena grids.
- **Desktop (`1024px+`):** Persistent left sidebar (`240px` glass rail) + `max-w-7xl` fluid content area with 12-column CSS Grid (`gap-6`). Split-pane `50/50` or `45/55` for Playground & Coding Questions.

---

## 5. Per-Screen Wireframes
1. **Landing (`/`)**: Top nav -> Hero (tagline, animated arena preview card, dual CTAs) -> 3-step Learning Loop -> Course Preview (Level 0–14) -> Live Rankings Preview -> Footer CTA.
2. **Auth & Onboarding (`/auth`)**: Centered solid/glass split card. Tabbed Sign In / Sign Up -> 3-step Onboarding wizard (Experience Level -> Learning Goal -> Quick 3-question Skill Assessment) -> Redirect to `/dashboard`.
3. **Dashboard (`/dashboard`)**: Top Player Banner (Level, RankBadge, XP bar, Streak, Mastery %) -> Next Recommended Task hero card -> Daily Missions checklist -> Recent Activity & Unlocked Badges.
4. **Course Roadmap (`/roadmap`)**: Vertical/serpentine 15-level Skill Tree (Level 0 *Developer Foundation* to Level 14 *Professional Projects*). Expandable chapters showing Topic `SkillNode`s, prerequisites, and Boss Battle gate at the end of Level 1.
5. **Lesson (`/learn/[topicId]`)**: Solid reading column (`max-w-3xl`) with concept sections, syntax-highlighted Dart snippets, visual widget/memory diagrams, interactive "Predict the Output" widget, and "Complete Lesson & Enter Arena" CTA.
6. **Practice Arena (`/practice/[topicId]`)**: Top progress bar + XP counter + Mistake Notebook auto-save indicator. Solid `QuestionCard` supporting all 9 types, Hint drawer, instant feedback banner with explanation, and Next/Finish flow.
7. **Code Playground (`/playground`)**: Left pane: Problem selector + statement + `TestCaseList`. Right pane: `CodeEditorPanel` (Monaco) + Run / Submit buttons with simulated Dart test runner output.
8. **Boss Battle (`/boss/[battleId]`)**: Arena HUD ("The Dart Guardian", 20:00 `Timer`, Boss HP bar vs Player Shield, `15` questions, `85%` pass threshold, `+500 XP` reward). Pass/Fail result screen with animated rewards.
9. **Topic Results (`/results/[topicId]`)**: Score ring, XP earned breakdown, streak bonus, newly unlocked `AchievementCard`s (*First Step*, *Problem Solver*, *Sharp Mind*, *Debug Master*, *Function Expert*), and next action CTAs.
10. **Competition (`/compete`)**: `Tabs` for Global, Weekly, Friends, and Topic Leaderboards (`LeaderboardRow` list) + active Tournaments grid with join/status actions.
11. **Mistake Notebook (`/mistakes`)**: Filterable list of wrong answers showing user's answer, correct answer, explanation, topic tag, and "Retry Question" modal/inline flow.
12. **Project Lab (`/projects`) & Profile (`/profile`)**: Guided Flutter mini-projects with milestone checklists; Profile with full badge showcase, earned certificates, and learning history timeline.
13. **Admin Panel (`/admin`)**: Sidebar/Tabs for Lessons List and Question Bank Table with search, type filter, and Create/Edit Question modal form (UI state only).

---

## 6. Interaction, Animation & Accessibility Rules
- **Motion:** Framer Motion spring transitions (`stiffness: 320, damping: 28`) for cards, progress bars, and modals.
- **Reduced Motion:** Global check via `useReducedMotion()` and CSS `@media (prefers-reduced-motion: reduce)` disables particle canvas, floating loops, and large transforms.
- **Performance:** Background particle canvas is lazy-loaded, capped at `28` particles on desktop, and disabled below `768px` or on `prefers-reduced-motion`. Monaco Editor is dynamically imported (`ssr: false`) with a `Skeleton` fallback.
- **Accessibility:**
  - All interactive controls have `min-h-[44px]` or `44x44px` hit areas.
  - Visible `2px` `#22D3EE` focus ring on `:focus-visible`.
  - Semantic landmarks (`<header>`, `<nav>`, `<main>`), `aria-label` on icon-only buttons, `aria-live="polite"` on feedback banners and toasts.
