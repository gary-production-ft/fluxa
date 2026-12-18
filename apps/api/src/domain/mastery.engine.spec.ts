import {
  computeLeaderboardScore,
  computeLevelAndRank,
  computeMasteryPercent,
  computeNextRevision,
  computeStreakUpdate,
  evaluateAnswerServerSide,
  getLocalDateKey,
  isTopicMastered,
  selectAdaptiveDifficulty,
} from "./mastery.engine";

describe("Mastery & Gamification Engine", () => {
  it("computes topic mastery from accuracy, difficulty, recency, and consistency", () => {
    const now = new Date("2026-12-18T12:00:00Z");
    expect(computeMasteryPercent([], now)).toBe(0);

    const mastery = computeMasteryPercent(
      [
        { isCorrect: true, difficulty: "hard", usedHint: false, attemptNo: 1, createdAt: now },
        { isCorrect: true, difficulty: "medium", usedHint: false, attemptNo: 1, createdAt: now },
        { isCorrect: true, difficulty: "easy", usedHint: false, attemptNo: 1, createdAt: now },
      ],
      now
    );
    expect(mastery).toBeGreaterThanOrEqual(85);
    expect(isTopicMastered(mastery, 5)).toBe(true);
    expect(isTopicMastered(mastery, 3)).toBe(false);

    const allWrong = computeMasteryPercent(
      [{ isCorrect: false, difficulty: "easy", usedHint: true, attemptNo: 2, createdAt: now }],
      now
    );
    expect(allWrong).toBeLessThan(20);
  });

  it("computes XP level curve and all rank titles", () => {
    expect(computeLevelAndRank(0)).toMatchObject({ level: 0, rankTitle: "Foundation Initiate" });
    expect(computeLevelAndRank(650)).toMatchObject({ level: 1, rankTitle: "Dart Tactician" });
    expect(computeLevelAndRank(2200).rankTitle).toBe("Tree Crafter");
    expect(computeLevelAndRank(6000).rankTitle).toBe("Flutter Explorer");
    expect(computeLevelAndRank(20000).rankTitle).toBe("State Commander");
    expect(computeLevelAndRank(90000).rankTitle).toBe("Flutter Grandmaster");
  });

  it("updates streaks with timezone awareness, freeze protection, and gap reset", () => {
    const tzKey = getLocalDateKey(new Date("2026-12-10T23:30:00Z"), "Asia/Kolkata");
    expect(tzKey).toBe("2026-12-11");
    expect(getLocalDateKey(new Date("2026-12-10T10:00:00Z"), "Invalid/TZ")).toBe("2026-12-10");

    const day3 = new Date("2026-12-12T10:00:00Z");
    const afterFreeze = computeStreakUpdate(
      {
        currentDays: 4,
        longestDays: 4,
        timezone: "UTC",
        freezeCount: 1,
        dailyGoalXp: 50,
        todayXp: 50,
        lastActiveDate: "2026-12-10",
      },
      30,
      day3
    );
    expect(afterFreeze.currentDays).toBe(5);
    expect(afterFreeze.freezeCount).toBe(0);

    const sameDay = computeStreakUpdate(afterFreeze, 20, day3);
    expect(sameDay.todayXp).toBe(50);

    const firstDay = computeStreakUpdate(
      { ...afterFreeze, currentDays: 0, lastActiveDate: null },
      25,
      day3
    );
    expect(firstDay.currentDays).toBe(1);

    const nextDay = computeStreakUpdate(
      { ...afterFreeze, lastActiveDate: "2026-12-11" },
      25,
      day3
    );
    expect(nextDay.currentDays).toBe(6);

    const resetDay = computeStreakUpdate(
      { ...afterFreeze, freezeCount: 0, lastActiveDate: "2026-12-08" },
      25,
      day3
    );
    expect(resetDay.currentDays).toBe(1);
  });

  it("computes composite leaderboard score with configurable weights", () => {
    const score = computeLeaderboardScore({
      correctCount: 10,
      totalAttempts: 10,
      mediumCorrect: 4,
      hardCorrect: 2,
      streakDays: 7,
      revisionsCompleted: 2,
      practicalPassed: 2,
      bossWins: 1,
    });
    expect(score.compositeScore).toBeGreaterThan(0);
    expect(score.accuracyScore).toBe(1000);
    expect(computeLeaderboardScore({
      correctCount: 0,
      totalAttempts: 0,
      mediumCorrect: 0,
      hardCorrect: 0,
      streakDays: 0,
      revisionsCompleted: 0,
      practicalPassed: 0,
      bossWins: 0,
    }).compositeScore).toBe(0);
  });

  it("advances or resets spaced-repetition revision boxes and selects adaptive difficulty", () => {
    const now = new Date("2026-12-18T00:00:00Z");
    const pass = computeNextRevision(1, 2.5, true, now);
    expect(pass.box).toBe(2);
    expect(pass.intervalDays).toBe(3);

    const fail = computeNextRevision(3, 2.5, false, now);
    expect(fail.box).toBe(1);
    expect(fail.intervalDays).toBe(1);

    expect(selectAdaptiveDifficulty(80, "easy")).toBe("hard");
    expect(selectAdaptiveDifficulty(45, "easy")).toBe("medium");
    expect(selectAdaptiveDifficulty(10, "easy")).toBe("easy");
  });

  it("evaluates all question types strictly on the server", () => {
    expect(
      evaluateAnswerServerSide("mcq", { options: ["var", "final", "const"] }, { correctIndex: 2 }, { selectedIndex: 2 }).isCorrect
    ).toBe(true);
    expect(
      evaluateAnswerServerSide("find_error", {}, { correctLineNumber: 3 }, { selectedLine: 3 }).isCorrect
    ).toBe(true);
    expect(
      evaluateAnswerServerSide(
        "fill_code",
        {},
        { blanks: [{ id: "b1", acceptedAnswers: ["const"] }] },
        { blankAnswers: { b1: "const" } }
      ).isCorrect
    ).toBe(true);
    expect(
      evaluateAnswerServerSide(
        "debugging",
        {},
        { requiredTokens: ["num", "12.5"] },
        { submittedAnswer: "num p = 12.5;" }
      ).isCorrect
    ).toBe(true);
    expect(
      evaluateAnswerServerSide(
        "ui_challenge",
        {},
        { requiredWidgets: ["const", "Text"] },
        { submittedAnswer: "const Text('Hi')" }
      ).isCorrect
    ).toBe(true);
    expect(
      evaluateAnswerServerSide("unknown", {}, {}, {}).isCorrect
    ).toBe(false);
  });
});
