export type DifficultyLevel = "easy" | "medium" | "hard";

export interface ScoringWeights {
  correctness: number;
  difficulty: number;
  consistency: number;
  practical: number;
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  correctness: 0.35,
  difficulty: 0.25,
  consistency: 0.2,
  practical: 0.2,
};

export interface MasteryAttemptInput {
  isCorrect: boolean;
  difficulty: DifficultyLevel;
  usedHint: boolean;
  attemptNo: number;
  createdAt: Date;
}

/**
 * Documented mastery formula (0..100):
 * 0.45 * accuracy + 0.25 * difficultyCoverage + 0.15 * recency + 0.15 * consistency
 */
export function computeMasteryPercent(
  attempts: MasteryAttemptInput[],
  now: Date = new Date()
): number {
  if (attempts.length === 0) return 0;

  const recent = attempts.slice(0, 20);
  const correctAttempts = recent.filter((a) => a.isCorrect);
  const accuracy = correctAttempts.length / recent.length;

  const diffWeight = (d: DifficultyLevel) =>
    d === "hard" ? 1.0 : d === "medium" ? 0.75 : 0.5;
  const difficultyCoverage =
    correctAttempts.length === 0
      ? 0
      : correctAttempts.reduce((sum, a) => sum + diffWeight(a.difficulty), 0) /
        correctAttempts.length;

  const latest = recent.reduce(
    (max, a) => (a.createdAt > max ? a.createdAt : max),
    recent[0].createdAt
  );
  const deltaDays = Math.max(
    0,
    (now.getTime() - latest.getTime()) / (1000 * 60 * 60 * 24)
  );
  const recency = Math.max(0.2, Math.min(1.0, Math.exp(-0.05 * deltaDays)));

  const cleanFirstTries = recent.filter(
    (a) => a.isCorrect && !a.usedHint && a.attemptNo === 1
  ).length;
  const consistency = cleanFirstTries / recent.length;

  const raw =
    100 *
    (0.45 * accuracy +
      0.25 * difficultyCoverage +
      0.15 * recency +
      0.15 * consistency);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function isTopicMastered(
  masteryPercent: number,
  distinctCorrectCount: number
): boolean {
  return masteryPercent >= 80 && distinctCorrectCount >= 5;
}

export function computeLevelAndRank(totalXp: number): {
  level: number;
  xpInLevel: number;
  xpToNextLevel: number;
  rankTitle: string;
} {
  let level = 0;
  let remaining = Math.max(0, totalXp);
  let threshold = 500;

  while (remaining >= threshold && level < 14) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(threshold * 1.25);
  }

  const rankTitle =
    level >= 12
      ? "Flutter Grandmaster"
      : level >= 8
        ? "State Commander"
        : level >= 5
          ? "Flutter Explorer"
          : level >= 3
            ? "Tree Crafter"
            : level >= 1
              ? "Dart Tactician"
              : "Foundation Initiate";

  return {
    level,
    xpInLevel: remaining,
    xpToNextLevel: threshold,
    rankTitle,
  };
}

export function getLocalDateKey(date: Date, timezone = "UTC"): string {
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return fmt.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function diffCalendarDays(fromKey: string, toKey: string): number {
  const a = new Date(`${fromKey}T00:00:00Z`).getTime();
  const b = new Date(`${toKey}T00:00:00Z`).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export interface StreakStateInput {
  currentDays: number;
  longestDays: number;
  timezone: string;
  freezeCount: number;
  dailyGoalXp: number;
  todayXp: number;
  lastActiveDate: string | null;
}

export function computeStreakUpdate(
  state: StreakStateInput,
  xpDelta: number,
  now: Date = new Date()
): StreakStateInput {
  const todayKey = getLocalDateKey(now, state.timezone);

  if (state.lastActiveDate === todayKey) {
    const nextTodayXp = state.todayXp + xpDelta;
    return {
      ...state,
      todayXp: nextTodayXp,
    };
  }

  const gap = state.lastActiveDate
    ? diffCalendarDays(state.lastActiveDate, todayKey)
    : 1;

  let nextDays = state.currentDays;
  let nextFreezes = state.freezeCount;

  if (!state.lastActiveDate) {
    nextDays = 1;
  } else if (gap === 1) {
    nextDays = state.currentDays + 1;
  } else if (gap === 2 && state.freezeCount > 0) {
    // Healthy consistency: 1 missed day covered by streak freeze
    nextFreezes -= 1;
    nextDays = state.currentDays + 1;
  } else if (gap > 1) {
    nextDays = 1;
  }

  const nextTodayXp = xpDelta;
  return {
    ...state,
    currentDays: nextDays,
    longestDays: Math.max(state.longestDays, nextDays),
    freezeCount: nextFreezes,
    todayXp: nextTodayXp,
    lastActiveDate: todayKey,
  };
}

export interface CompositeScoreInput {
  correctCount: number;
  totalAttempts: number;
  mediumCorrect: number;
  hardCorrect: number;
  streakDays: number;
  revisionsCompleted: number;
  practicalPassed: number;
  bossWins: number;
}

export function computeLeaderboardScore(
  input: CompositeScoreInput,
  weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS
): {
  compositeScore: number;
  accuracyScore: number;
  difficultyScore: number;
  consistencyScore: number;
  practicalScore: number;
} {
  const accuracyRate =
    input.totalAttempts > 0 ? input.correctCount / input.totalAttempts : 0;
  const accuracyScore = Math.round(input.correctCount * 100 * accuracyRate);
  const difficultyScore = Math.round(
    input.mediumCorrect * 150 + input.hardCorrect * 220
  );
  const consistencyScore = Math.round(
    Math.min(30, input.streakDays) * 40 + input.revisionsCompleted * 80
  );
  const practicalScore = Math.round(
    input.practicalPassed * 180 + input.bossWins * 450
  );

  const compositeScore = Math.round(
    weights.correctness * accuracyScore +
      weights.difficulty * difficultyScore +
      weights.consistency * consistencyScore +
      weights.practical * practicalScore
  );

  return {
    compositeScore,
    accuracyScore,
    difficultyScore,
    consistencyScore,
    practicalScore,
  };
}

export function computeNextRevision(
  box: number,
  easeFactor: number,
  isCorrect: boolean,
  now: Date = new Date()
): { box: number; easeFactor: number; intervalDays: number; nextReviewAt: Date } {
  if (!isCorrect) {
    const next = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    return {
      box: 1,
      easeFactor: Math.max(1.3, Number((easeFactor - 0.2).toFixed(2))),
      intervalDays: 1,
      nextReviewAt: next,
    };
  }

  const nextBox = Math.min(5, box + 1);
  const baseIntervals = [1, 3, 7, 14, 30];
  const intervalDays = Math.round(
    baseIntervals[nextBox - 1] * (easeFactor / 2.5)
  );
  const nextReviewAt = new Date(
    now.getTime() + intervalDays * 24 * 60 * 60 * 1000
  );
  return {
    box: nextBox,
    easeFactor: Math.min(3.0, Number((easeFactor + 0.05).toFixed(2))),
    intervalDays,
    nextReviewAt,
  };
}

export function selectAdaptiveDifficulty(
  masteryPercent: number,
  startingDifficulty: DifficultyLevel = "easy"
): DifficultyLevel {
  if (masteryPercent >= 75) return "hard";
  if (masteryPercent >= 35) return "medium";
  return startingDifficulty;
}

export function evaluateAnswerServerSide(
  type: string,
  payloadJson: Record<string, unknown>,
  answerKeyJson: Record<string, unknown>,
  submitted: {
    submittedAnswer?: string;
    selectedIndex?: number;
    selectedLine?: number;
    blankAnswers?: Record<string, string>;
  }
): { isCorrect: boolean; correctAnswerDisplay: string } {
  switch (type) {
    case "mcq":
    case "predict_output":
    case "conceptual": {
      const correctIndex = Number(answerKeyJson.correctIndex ?? -1);
      const options = Array.isArray(payloadJson.options)
        ? (payloadJson.options as string[])
        : [];
      return {
        isCorrect: submitted.selectedIndex === correctIndex,
        correctAnswerDisplay: options[correctIndex] ?? `Option ${correctIndex}`,
      };
    }
    case "find_error": {
      const correctLine = Number(answerKeyJson.correctLineNumber ?? -1);
      return {
        isCorrect: submitted.selectedLine === correctLine,
        correctAnswerDisplay: `Line ${correctLine}`,
      };
    }
    case "fill_code": {
      const blanks = Array.isArray(answerKeyJson.blanks)
        ? (answerKeyJson.blanks as Array<{
            id: string;
            acceptedAnswers: string[];
          }>)
        : [];
      const given = submitted.blankAnswers ?? {};
      const allCorrect =
        blanks.length > 0 &&
        blanks.every((b) =>
          b.acceptedAnswers.some(
            (acc) =>
              acc.toLowerCase() === (given[b.id] ?? "").trim().toLowerCase()
          )
        );
      return {
        isCorrect: allCorrect,
        correctAnswerDisplay: blanks
          .map((b) => b.acceptedAnswers[0])
          .join(" | "),
      };
    }
    case "debugging":
    case "code_writing":
    case "practical_task": {
      const code = (submitted.submittedAnswer ?? "").trim();
      const tokens = Array.isArray(answerKeyJson.requiredTokens)
        ? (answerKeyJson.requiredTokens as string[])
        : [];
      const allMatch =
        tokens.length > 0 && tokens.every((tok) => code.includes(tok));
      return {
        isCorrect: allMatch,
        correctAnswerDisplay: `Code containing: ${tokens.join(", ")}`,
      };
    }
    case "ui_challenge": {
      const code = (submitted.submittedAnswer ?? "").trim();
      const widgets = Array.isArray(answerKeyJson.requiredWidgets)
        ? (answerKeyJson.requiredWidgets as string[])
        : [];
      const allMatch =
        widgets.length > 0 && widgets.every((w) => code.includes(w));
      return {
        isCorrect: allMatch,
        correctAnswerDisplay: `Widgets: ${widgets.join(", ")}`,
      };
    }
    default:
      return { isCorrect: false, correctAnswerDisplay: "Unknown question type" };
  }
}
