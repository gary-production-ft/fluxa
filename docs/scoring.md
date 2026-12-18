# FLUTTER ARENA — Scoring, Mastery & Gamification Formulas

## 1. Topic Mastery Formula (0 – 100%)

Mastery is computed per `(userId, topicId)` on the server after every `QuestionAttempt` using four signals:

$$\text{Mastery} = \text{round}\big(100 \times (0.45 \cdot A + 0.25 \cdot D + 0.15 \cdot R + 0.15 \cdot C)\big)$$

Where:
- **Accuracy ($A \in [0, 1]$):** Weighted ratio of correct attempts over recent attempts (last 20 attempts for the topic).
- **Difficulty Coverage ($D \in [0, 1]$):** Weighted average difficulty of correctly solved questions (`easy = 0.5`, `medium = 0.75`, `hard = 1.0`).
- **Recency ($R \in [0, 1]$):** Exponential decay from the last practice timestamp: $R = e^{-0.05 \cdot \Delta\text{days}}$, clamped to $[0.2, 1.0]$.
- **Consistency ($C \in [0, 1]$):** Ratio of first-attempt passes without hints or repeated failures, plus spaced-repetition stability.

### Topic & Level Unlock Rules
- A topic is `unlocked` when all `prerequisites` have `masteryPercent >= 70` (or the topic has no prerequisites).
- A topic becomes `mastered` when `masteryPercent >= 80` and at least 5 distinct questions have been answered correctly.
- A level's **Boss Battle** unlocks when all topics in that level are at least `unlocked` and average level mastery $\ge 70\%$. Passing the Boss Battle ($\ge 85\%$) unlocks the next Level.

---

## 2. Leaderboard Composite Score Formula

Leaderboard score **never** depends solely on raw speed. It combines correctness, difficulty, consistency, and practical coding using configurable weights (via `SCORE_WEIGHT_*` environment variables):

$$\text{Score} = \text{round}\big(w_{\text{acc}} \cdot S_{\text{acc}} + w_{\text{diff}} \cdot S_{\text{diff}} + w_{\text{cons}} \cdot S_{\text{cons}} + w_{\text{prac}} \cdot S_{\text{prac}}\big)$$

Default configurable weights (`ScoringConfig`):
- `weightCorrectness` (`SCORE_WEIGHT_CORRECTNESS`, default `0.35`): Correct answers $\times 100$ scaled by accuracy rate.
- `weightDifficulty` (`SCORE_WEIGHT_DIFFICULTY`, default `0.25`): Bonus points for `medium` ($1.5\times$) and `hard` ($2.2\times$) questions solved.
- `weightConsistency` (`SCORE_WEIGHT_CONSISTENCY`, default `0.20`): Active streak days (capped at 30) + scheduled revisions completed on time.
- `weightPractical` (`SCORE_WEIGHT_PRACTICAL`, default `0.20`): Code-runner challenges, debugging tasks, and boss battle victories.

---

## 3. Spaced Repetition (Leitner / SM-2 Hybrid)

Each `(userId, topicId)` maintains a `RevisionSchedule` row:
- `box` (`1..5`), `easeFactor` (default `2.5`), `intervalDays`, `nextReviewAt`.
- Passing a revision or answering correctly advances the box (`1 -> 3 -> 7 -> 14 -> 30` days scaled by `easeFactor`).
- Failing a question resets `box = 1`, `intervalDays = 1`, and creates/updates a `MistakeNotebook` entry.
