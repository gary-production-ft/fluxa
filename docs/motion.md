# Fluxa — Physics Motion & Effects System

All animations live in `/apps/mobile/lib/core/motion/`. Screens must never hand-roll ad-hoc animation curves.

## 1. Spring Physics Tokens (`SpringTokens`)
| Token | Mass | Stiffness | Damping | Usage |
|---|---|---|---|---|
| `bouncy` | 1.0 | 180 | 12 | `BouncyTap`, badge pops, mascot reactions |
| `snappy` | 1.0 | 320 | 24 | Tab indicators, chip transitions, quick drawers |
| `gentle` | 1.0 | 120 | 18 | Page slides, card entrances, splash convergence |
| `wobbly` | 1.0 | 150 | 8 | `JellyProgressBar` settle, celebratory overshoots |
| `heavy` | 1.4 | 220 | 26 | Boss battle screen shake, modal drops |

## 2. Effects Tiers & Auto-Adaptation (`EffectsTierController`)
- **Full:** Blur (`sigma=10`), confetti particles (capped at 40), parallax tilt, spring physics.
- **Balanced (default mid-range Android):** Blur (`sigma=6`, max 2 layers), reduced particles (20), spring physics.
- **Lite:** No backdrop blur (solid translucent tint), no confetti, no parallax, minimal spring scale.
- **Reduced Motion:** Forced when OS `MediaQuery.disableAnimations` is true or user overrides in Settings -> Effects. Static fades only; disables parallax, confetti, and shake.
- **Runtime Frame-Timing Guard:** `SchedulerBinding.addTimingsCallback` monitors frame durations over 10s windows; if `>5%` of frames exceed `16.6ms`, the tier automatically steps down one level and persists the preference.
