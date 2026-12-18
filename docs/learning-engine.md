# FLUTTER ARENA — Learning Engine Specification

## 1. Learning Cycle per Topic
Every topic follows: **Learn** (lesson + snippets + Predict-the-Output) → **Understand** (adaptive practice) → **Build** (Code Playground) → **Boss Challenge** (timed gatekeeper) → **Unlock Next**.

## 2. Adaptive Question Selection
- **Beginner (`mastery < 35%`):** Prioritizes `easy` syntax & `mcq` / `predict_output`.
- **Intermediate (`35% <= mastery < 75%`):** Prioritizes `medium` logic & `fill_code`.
- **Advanced (`mastery >= 75%`):** Prioritizes `hard` `debugging`, `find_error`, and `code_writing`.

## 3. Mastery Formula (`apps/api/src/domain/mastery.engine.ts`)
$$\text{Mastery} = \text{round}\big(100 \times (0.45 \cdot A + 0.25 \cdot D + 0.15 \cdot R + 0.15 \cdot C)\big)$$
- **Accuracy ($A$):** Correct attempts / last 20 attempts.
- **Difficulty ($D$):** Mean weight of solved questions (`easy=0.5`, `medium=0.75`, `hard=1.0`).
- **Recency ($R$):** $\max(0.2, \min(1.0, e^{-0.05 \cdot \Delta\text{days}}))$.
- **Consistency ($C$):** First-attempt passes without hints / total recent attempts.
- **Mastered Threshold:** `masteryPercent >= 80` and `distinctCorrect >= 5`.

## 4. Spaced Repetition (Leitner / SM-2 Hybrid)
- Correct answer advances Leitner box `1 → 2 → 3 → 4 → 5` (`1, 3, 7, 14, 30` days scaled by `easeFactor`).
- Wrong answer resets `box = 1`, `intervalDays = 1`, and auto-creates a `MistakeNotebook` entry.
