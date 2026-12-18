import type {
  ApiClient,
  BossBattleResult,
  BossBattleSubmission,
  LeaderboardScope,
  PlaygroundRunResult,
  SubmitAnswerInput,
  SubmitAnswerResult,
} from "@/lib/api/client";
import {
  BOSS_BATTLE_GUARDIAN,
  INITIAL_ACTIVITY,
  INITIAL_BADGES,
  INITIAL_COURSE_LEVELS,
  INITIAL_LEADERBOARD,
  INITIAL_LESSONS,
  INITIAL_MISSIONS,
  INITIAL_MISTAKES,
  INITIAL_PLAYGROUND_CHALLENGES,
  INITIAL_PROJECTS,
  INITIAL_QUESTIONS,
  INITIAL_TOURNAMENTS,
  INITIAL_USER,
} from "@/lib/api/seed";
import type {
  ActivityItem,
  Badge,
  BossBattle,
  CourseLevel,
  ExperienceLevel,
  LeaderboardEntry,
  LearningGoal,
  Lesson,
  Mission,
  MistakeEntry,
  PlaygroundChallenge,
  ProjectTask,
  Question,
  TopicSummary,
  Tournament,
  User,
} from "@/lib/schemas";

const delay = (ms = 80) => new Promise((res) => setTimeout(res, ms));

function computeRankTitle(level: number): string {
  if (level >= 12) return "Flutter Grandmaster";
  if (level >= 8) return "State Commander";
  if (level >= 4) return "Tree Crafter";
  if (level >= 2) return "Dart Tactician";
  return "Widget Apprentice";
}

function evaluateQuestion(
  question: Question,
  input: SubmitAnswerInput
): { isCorrect: boolean; correctAnswerDisplay: string } {
  switch (question.type) {
    case "mcq":
    case "predict_output":
    case "conceptual": {
      const idx = input.selectedIndex ?? -1;
      return {
        isCorrect: idx === question.correctIndex,
        correctAnswerDisplay: question.options[question.correctIndex] ?? "",
      };
    }
    case "find_error": {
      const line = input.selectedLine ?? -1;
      return {
        isCorrect: line === question.correctLineNumber,
        correctAnswerDisplay: `Line ${question.correctLineNumber}`,
      };
    }
    case "fill_code": {
      const answers = input.blankAnswers ?? {};
      const allCorrect = question.blanks.every((blank) => {
        const given = (answers[blank.id] ?? "").trim();
        return blank.acceptedAnswers.some(
          (acc) => acc.toLowerCase() === given.toLowerCase()
        );
      });
      return {
        isCorrect: allCorrect,
        correctAnswerDisplay: question.blanks
          .map((b) => b.acceptedAnswers[0])
          .join(" | "),
      };
    }
    case "debugging":
    case "code_writing":
    case "practical_task": {
      const code = input.submittedAnswer.trim();
      const hasAll = question.requiredTokens.every((tok) =>
        code.includes(tok)
      );
      return {
        isCorrect: hasAll,
        correctAnswerDisplay: `Code containing: ${question.requiredTokens.join(", ")}`,
      };
    }
    case "ui_challenge": {
      const code = input.submittedAnswer.trim();
      const hasAll = question.requiredWidgets.every((w) => code.includes(w));
      return {
        isCorrect: hasAll,
        correctAnswerDisplay: `Widgets: ${question.requiredWidgets.join(", ")}`,
      };
    }
  }
}

export class MockApiClient implements ApiClient {
  private user: User = structuredClone(INITIAL_USER);
  private levels: CourseLevel[] = structuredClone(INITIAL_COURSE_LEVELS);
  private lessons: Record<string, Lesson> = structuredClone(INITIAL_LESSONS);
  private questions: Question[] = structuredClone(INITIAL_QUESTIONS);
  private missions: Mission[] = structuredClone(INITIAL_MISSIONS);
  private badges: Badge[] = structuredClone(INITIAL_BADGES);
  private activity: ActivityItem[] = structuredClone(INITIAL_ACTIVITY);
  private leaderboard: LeaderboardEntry[] = structuredClone(INITIAL_LEADERBOARD);
  private tournaments: Tournament[] = structuredClone(INITIAL_TOURNAMENTS);
  private mistakes: MistakeEntry[] = structuredClone(INITIAL_MISTAKES);
  private challenges: PlaygroundChallenge[] = structuredClone(
    INITIAL_PLAYGROUND_CHALLENGES
  );
  private projects: ProjectTask[] = structuredClone(INITIAL_PROJECTS);
  private consecutiveCorrectNoHint = 0;
  private debugResolvedCount = 0;

  private awardXp(amount: number, label: string, category: ActivityItem["category"]) {
    this.user.xp += amount;
    while (this.user.xp >= this.user.xpToNextLevel) {
      this.user.xp -= this.user.xpToNextLevel;
      this.user.level += 1;
      this.user.xpToNextLevel = Math.round(this.user.xpToNextLevel * 1.25);
      this.user.rankTitle = computeRankTitle(this.user.level);
    }
    this.user.masteryPercent = Math.min(
      100,
      Math.round(this.user.masteryPercent + amount / 40)
    );
    this.activity.unshift({
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      xpDelta: amount,
      timestamp: "Just now",
      category,
    });
    this.leaderboard = this.leaderboard
      .map((entry) =>
        entry.isCurrentUser
          ? {
              ...entry,
              xp: this.user.xp + this.user.level * 1000,
              level: this.user.level,
              rankTitle: this.user.rankTitle,
              streakDays: this.user.streakDays,
            }
          : entry
      )
      .sort((a, b) => b.xp - a.xp)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }

  private unlockBadge(badgeId: string): Badge | null {
    const target = this.badges.find((b) => b.id === badgeId);
    if (!target || target.unlocked) return null;
    target.unlocked = true;
    target.unlockedAt = new Date().toISOString().slice(0, 10);
    if (!this.user.unlockedBadges.includes(badgeId)) {
      this.user.unlockedBadges.push(badgeId);
    }
    this.awardXp(50, `Unlocked Badge: ${target.name}`, "badge");
    return structuredClone(target);
  }

  async getCurrentUser(): Promise<User> {
    await delay(40);
    return structuredClone(this.user);
  }

  async signIn(email: string, name?: string): Promise<User> {
    await delay(120);
    this.user.email = email;
    if (name && name.trim()) {
      this.user.name = name.trim();
      const parts = name.trim().split(/\s+/);
      this.user.avatarInitials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase();
    }
    return structuredClone(this.user);
  }

  async completeOnboarding(input: {
    experienceLevel: ExperienceLevel;
    learningGoal: LearningGoal;
    assessmentScore: number;
  }): Promise<User> {
    await delay(120);
    this.user.experienceLevel = input.experienceLevel;
    this.user.learningGoal = input.learningGoal;
    this.user.onboardingCompleted = true;
    if (input.assessmentScore >= 2) {
      this.awardXp(100, "Completed Skill Assessment", "practice");
    }
    return structuredClone(this.user);
  }

  async getRoadmap(): Promise<CourseLevel[]> {
    await delay(50);
    return structuredClone(this.levels);
  }

  async getTopic(topicId: string): Promise<TopicSummary | null> {
    await delay(40);
    for (const lvl of this.levels) {
      for (const ch of lvl.chapters) {
        const found = ch.topics.find((t) => t.id === topicId);
        if (found) return structuredClone(found);
      }
    }
    return null;
  }

  async getLesson(topicId: string): Promise<Lesson | null> {
    await delay(50);
    const lesson = this.lessons[topicId];
    return lesson ? structuredClone(lesson) : null;
  }

  async completeLesson(
    topicId: string
  ): Promise<{ user: User; xpEarned: number }> {
    await delay(80);
    const lesson = this.lessons[topicId];
    let xpEarned = 0;
    if (!this.user.completedLessons.includes(topicId)) {
      this.user.completedLessons.push(topicId);
      xpEarned = lesson?.xpReward ?? 120;
      this.awardXp(
        xpEarned,
        `Completed Lesson: ${lesson?.title ?? topicId}`,
        "lesson"
      );
    }
    return { user: structuredClone(this.user), xpEarned };
  }

  async getQuestionsForTopic(topicId: string): Promise<Question[]> {
    await delay(60);
    return structuredClone(
      this.questions.filter((q) => q.topicId === topicId)
    );
  }

  async submitAnswer(input: SubmitAnswerInput): Promise<SubmitAnswerResult> {
    await delay(90);
    const allPool = [...this.questions, ...BOSS_BATTLE_GUARDIAN.questions];
    const question = allPool.find((q) => q.id === input.questionId);
    if (!question) {
      throw new Error(`Question not found: ${input.questionId}`);
    }

    const { isCorrect, correctAnswerDisplay } = evaluateQuestion(
      question,
      input
    );

    const unlockedBadges: Badge[] = [];
    let mistakeSaved: MistakeEntry | undefined;

    if (isCorrect) {
      this.consecutiveCorrectNoHint += 1;
      this.awardXp(
        question.xpValue,
        `Solved ${question.type.replace("_", " ")} challenge`,
        "practice"
      );

      // Update daily practice mission
      const practiceMission = this.missions.find((m) => m.id === "mis-2");
      if (practiceMission && !practiceMission.completed) {
        practiceMission.progress = Math.min(
          practiceMission.target,
          practiceMission.progress + 1
        );
        if (practiceMission.progress >= practiceMission.target) {
          practiceMission.completed = true;
          this.awardXp(
            practiceMission.xpReward,
            `Mission Complete: ${practiceMission.title}`,
            "practice"
          );
        }
      }

      if (this.consecutiveCorrectNoHint >= 5) {
        const b = this.unlockBadge("badge-sharp-mind");
        if (b) unlockedBadges.push(b);
      }

      if (question.type === "debugging" || question.type === "find_error") {
        this.debugResolvedCount += 1;
        if (this.debugResolvedCount >= 2) {
          const b = this.unlockBadge("badge-debug-master");
          if (b) unlockedBadges.push(b);
        }
      }

      // Mark topic progress
      for (const lvl of this.levels) {
        for (const ch of lvl.chapters) {
          const topic = ch.topics.find((t) => t.id === input.topicId);
          if (topic) {
            topic.masteryPercent = Math.min(100, topic.masteryPercent + 15);
            if (topic.masteryPercent >= 80) {
              topic.status = "mastered";
              if (!this.user.masteredTopics.includes(topic.id)) {
                this.user.masteredTopics.push(topic.id);
              }
              const solver = this.unlockBadge("badge-problem-solver");
              if (solver) unlockedBadges.push(solver);
              if (topic.id === "dart-functions-null-safety") {
                const fnExpert = this.unlockBadge("badge-function-expert");
                if (fnExpert) unlockedBadges.push(fnExpert);
              }
            } else if (topic.status === "unlocked") {
              topic.status = "in_progress";
            }
          }
        }
      }
    } else {
      this.consecutiveCorrectNoHint = 0;
      const topic = await this.getTopic(input.topicId);
      const entry: MistakeEntry = {
        id: `mst-${Date.now()}`,
        questionId: question.id,
        topicId: input.topicId,
        topicTitle: topic?.title ?? input.topicId,
        questionPrompt: question.prompt,
        questionType: question.type,
        userAnswer: input.submittedAnswer || "(No answer)",
        correctAnswer: correctAnswerDisplay,
        explanation: question.explanation,
        createdAt: new Date().toISOString().slice(0, 10),
        resolved: false,
      };
      this.mistakes.unshift(entry);
      mistakeSaved = structuredClone(entry);
    }

    return {
      attempt: {
        id: `att-${Date.now()}`,
        questionId: question.id,
        topicId: input.topicId,
        submittedAnswer: input.submittedAnswer,
        isCorrect,
        xpEarned: isCorrect ? question.xpValue : 0,
        createdAt: new Date().toISOString(),
      },
      isCorrect,
      xpEarned: isCorrect ? question.xpValue : 0,
      correctAnswerDisplay,
      explanation: question.explanation,
      mistakeSaved,
      unlockedBadges,
      updatedUser: structuredClone(this.user),
    };
  }

  async getBossBattle(battleId: string): Promise<BossBattle | null> {
    await delay(60);
    if (battleId === BOSS_BATTLE_GUARDIAN.id) {
      return structuredClone(BOSS_BATTLE_GUARDIAN);
    }
    return null;
  }

  async submitBossBattle(
    input: BossBattleSubmission
  ): Promise<BossBattleResult> {
    await delay(140);
    const battle = BOSS_BATTLE_GUARDIAN;
    let correctCount = 0;
    for (const q of battle.questions) {
      const ans = input.answers[q.id];
      if (ans) {
        const res = evaluateQuestion(q, ans);
        if (res.isCorrect) correctCount += 1;
      }
    }
    const scorePercent = Math.round(
      (correctCount / battle.questions.length) * 100
    );
    const passed = scorePercent >= battle.passScorePercent;
    const unlockedBadges: Badge[] = [];
    let xpEarned = correctCount * 15;

    if (passed) {
      xpEarned += battle.xpReward;
      this.awardXp(
        xpEarned,
        `Defeated Boss: ${battle.title} (${scorePercent}%)`,
        "boss"
      );
      const b = this.unlockBadge(battle.badgeId);
      if (b) unlockedBadges.push(b);
      const lvl2 = this.levels.find((l) => l.levelNumber === 2);
      if (lvl2) lvl2.isUnlocked = true;
    } else {
      this.awardXp(
        xpEarned,
        `Challenged ${battle.title} (${scorePercent}%)`,
        "boss"
      );
    }

    return {
      battleId: battle.id,
      scorePercent,
      correctCount,
      totalQuestions: battle.questions.length,
      passed,
      xpEarned,
      unlockedBadges,
      updatedUser: structuredClone(this.user),
    };
  }

  async getDailyMissions(): Promise<Mission[]> {
    await delay(40);
    return structuredClone(this.missions);
  }

  async getRecentActivity(): Promise<ActivityItem[]> {
    await delay(40);
    return structuredClone(this.activity.slice(0, 8));
  }

  async getBadges(): Promise<Badge[]> {
    await delay(40);
    return structuredClone(this.badges);
  }

  async getLeaderboard(scope: LeaderboardScope): Promise<LeaderboardEntry[]> {
    await delay(60);
    const base = structuredClone(this.leaderboard);
    if (scope === "weekly") {
      return base.map((e, i) => ({
        ...e,
        xp: Math.round(e.xp * 0.28),
        rank: i + 1,
      }));
    }
    if (scope === "friends") {
      return base
        .filter((_, i) => i === 1 || i === 3 || i === 4)
        .map((e, i) => ({ ...e, rank: i + 1 }));
    }
    if (scope === "topic") {
      return [...base]
        .sort((a, b) => b.streakDays - a.streakDays)
        .map((e, i) => ({ ...e, rank: i + 1 }));
    }
    return base;
  }

  async getTournaments(): Promise<Tournament[]> {
    await delay(50);
    return structuredClone(this.tournaments);
  }

  async joinTournament(tournamentId: string): Promise<Tournament> {
    await delay(70);
    const trn = this.tournaments.find((t) => t.id === tournamentId);
    if (!trn) throw new Error("Tournament not found");
    if (!trn.joined) {
      trn.joined = true;
      trn.participants += 1;
    }
    return structuredClone(trn);
  }

  async getMistakes(): Promise<MistakeEntry[]> {
    await delay(40);
    return structuredClone(this.mistakes);
  }

  async resolveMistake(mistakeId: string): Promise<void> {
    await delay(50);
    const m = this.mistakes.find((item) => item.id === mistakeId);
    if (m) {
      m.resolved = true;
      const mis3 = this.missions.find((ms) => ms.id === "mis-3");
      if (mis3 && !mis3.completed) {
        mis3.progress = 1;
        mis3.completed = true;
        this.awardXp(mis3.xpReward, "Resolved Mistake Notebook entry", "practice");
      }
    }
  }

  async getPlaygroundChallenges(): Promise<PlaygroundChallenge[]> {
    await delay(40);
    return structuredClone(this.challenges);
  }

  async runPlaygroundCode(
    challengeId: string,
    code: string
  ): Promise<PlaygroundRunResult> {
    await delay(180);
    const ch = this.challenges.find((c) => c.id === challengeId);
    if (!ch) throw new Error("Challenge not found");

    const results = ch.testCases.map((tc) => {
      const passed = tc.requiredTokens.every((tok) => code.includes(tok));
      return {
        testCaseId: tc.id,
        name: tc.name,
        passed,
        actualOutput: passed ? tc.expectedOutput : "Output mismatch (check logic)",
        expectedOutput: tc.expectedOutput,
      };
    });

    const allPassed = results.every((r) => r.passed);
    return {
      passed: allPassed,
      results,
      consoleLog: allPassed
        ? `[dartvm] All ${results.length} test cases passed in 42ms.`
        : `[dartvm] ${results.filter((r) => r.passed).length}/${results.length} tests passed. Inspect failed assertions.`,
    };
  }

  async getProjects(): Promise<ProjectTask[]> {
    await delay(40);
    return structuredClone(this.projects);
  }

  async toggleProjectMilestone(
    projectId: string,
    milestoneId: string
  ): Promise<ProjectTask> {
    await delay(50);
    const prj = this.projects.find((p) => p.id === projectId);
    if (!prj) throw new Error("Project not found");
    const m = prj.milestones.find((ms) => ms.id === milestoneId);
    if (m) m.completed = !m.completed;
    return structuredClone(prj);
  }

  async getAllLessons(): Promise<Lesson[]> {
    await delay(40);
    return structuredClone(Object.values(this.lessons));
  }

  async getAllQuestions(): Promise<Question[]> {
    await delay(40);
    return structuredClone(this.questions);
  }

  async upsertQuestion(question: Question): Promise<Question> {
    await delay(70);
    const idx = this.questions.findIndex((q) => q.id === question.id);
    if (idx >= 0) {
      this.questions[idx] = structuredClone(question);
    } else {
      this.questions.unshift(structuredClone(question));
    }
    return structuredClone(question);
  }
}
