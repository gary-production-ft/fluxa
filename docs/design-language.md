# Design Language — "Prism Arena"

## 1. Concept
A premium dark **"arena at night"**: deep obsidian space (`#080B16`), prismatic light refracting through restrained glass and foil (`#8B5CF6` violet -> `#22D3EE` cyan -> warm `#FBBF24` highlight), and a glowing path of progress. First-class **Light Theme** (`#F8FAFC` / `#FFFFFF`) with equal craft and verified WCAG AA contrast.

## 2. Foundations (`/packages/design_tokens/tokens.json`)
- **Dark Surface Ladder:** Base `#080B16`, Raised `#11172A`, Code/Input `#0B1020`, Glass `rgba(255,255,255,0.07)` + 10px blur + specular top-left hairline.
- **Light Surface Ladder:** Base `#F4F6FB`, Raised `#FFFFFF`, Code `#0F172A` (high-contrast code block), Glass `rgba(255,255,255,0.78)` + subtle border.
- **Typography:** `SpaceGrotesk` (Display/Headings), `Inter` (UI/Body/Navigation), `JetBrainsMono` (Code & tabular metrics).
- **Shape:** 4/8dp grid, radii `14`–`28`px, 3 elevation levels, specular top-left border highlight on glass chrome.

## 3. Signature Elements
1. **Living Background:** `shaders/prism_aurora.frag` (`FragmentProgram`) pre-warmed at startup; static gradient fallback on Lite/Reduced Motion.
2. **Layered Glass Restraint:** Max 2 blur layers per screen; lesson text, code, question statements, and forms always sit on solid high-contrast surfaces (`SolidSurface`).
3. **Constellation Map:** 15-level interactive zoom/pan star-map (`InteractiveViewer`) with traveling path light, mastered gold orbit rings, breathing current node, and prerequisite tap reveal.
4. **Holofoil Badges & Rank Emblems:** Vector emblems with pointer/tilt-reactive prismatic sheen and shareable in-app achievement cards.
5. **Flux 5-Stage Evolution & Wardrobe:** Vector companion evolving deterministically through 5 mastery forms (*Spark -> Sprout -> Tactician -> Prism -> Nova*) with earned cosmetics.
6. **Liquid Progress:** Wave/jelly progress rings and bars (`JellyProgressBar`), `NumberTicker`, `ShineSweep`.
7. **Answer Feedback Choreography:** Correct = pop + prismatic glow + `FloatingXP` + combo tick + haptic + chime + Flux cheers; Wrong = soft `ShakeNo` + warm rose tint + rule hint + `Added to Review Queue`.
8. **Boss Battles:** <=2s skippable intro, Boss HP bar drain with hit-shake, 20% timer pulse, victory confetti or friendly defeat review link.
9. **Data-Viz Kit:** Custom skill radar, 7-day/heatmap activity, mastery distribution with screen-reader table alternatives.
10. **Illustrated Vector States:** Original empty, error, and success vector illustrations with clear next actions.
11. **Motion & Effects Tiers:** Single source of truth in `core/motion/`, physics springs (`bouncy`, `snappy`, `gentle`, `wobbly`, `heavy`), runtime frame-timing auto-step-down (`Full` / `Balanced` / `Lite` / `Reduced`).
