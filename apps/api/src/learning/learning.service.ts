import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { Prisma } from "@prisma/client";
import {
  computeLeaderboardScore,
  computeLevelAndRank,
  computeMasteryPercent,
  computeNextRevision,
  computeStreakUpdate,
  DifficultyLevel,
  evaluateAnswerServerSide,
  getLocalDateKey,
  isTopicMastered,
  selectAdaptiveDifficulty,
} from "../domain/mastery.engine";
import { practiceAttemptsTotal } from "../observability/observability.controller";
import { PrismaService } from "../prisma/prisma.service";
import { DeterministicMentorProvider } from "../providers/providers";
import { RedisService } from "../redis/redis.service";

export interface SubmitAnswerRequest {
  idempotencyKey?: string;
  questionId: string;
  topicId: string;
  submittedAnswer: string;
  selectedIndex?: number;
  selectedLine?: number;
  blankAnswers?: Record<string, string>;
  responseTimeMs?: number;
  usedHint?: boolean;
}

@Injectable()
export class LearningService {
  private readonly mentor = new DeterministicMentorProvider();

  constructor(
    private prisma: PrismaService,
    private authService: AuthService,
    private redis: RedisService
  ) {}

  async awardXpAndStreak(
    userId: string,
    amount: number,
    category: string,
    label: string,
    refId?: string
  ) {
    if (amount <= 0) return;

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { streak: true },
    });

    const nextTotalXp = user.totalXp + amount;
    const curve = computeLevelAndRank(nextTotalXp);

    await this.prisma.$transaction([
      this.prisma.xpEvent.create({
        data: { userId, amount, category, label, refId },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          totalXp: nextTotalXp,
          level: curve.level,
          rankTitle: curve.rankTitle,
        },
      }),
    ]);

    if (user.streak) {
      const nextStreak = computeStreakUpdate(
        {
          currentDays: user.streak.currentDays,
          longestDays: user.streak.longestDays,
          timezone: user.streak.timezone,
          freezeCount: user.streak.freezeCount,
          dailyGoalXp: user.streak.dailyGoalXp,
          todayXp: user.streak.todayXp,
          lastActiveDate: user.streak.lastActiveDate,
        },
        amount
      );
      await this.prisma.streak.update({
        where: { userId },
        data: nextStreak,
      });
    }
  }

  async tryUnlockBadge(userId: string, badgeId: string) {
    const existing = await this.prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId } },
    });
    if (existing) return null;

    const badge = await this.prisma.badge.findUnique({ where: { id: badgeId } });
    if (!badge) return null;

    await this.prisma.userBadge.create({
      data: { userId, badgeId },
    });
    await this.awardXpAndStreak(
      userId,
      50,
      "badge",
      `Unlocked Badge: ${badge.name}`,
      badgeId
    );
    return {
      ...badge,
      unlocked: true,
      unlockedAt: new Date().toISOString().slice(0, 10),
    };
  }

  async incrementMission(userId: string, code: string, delta = 1) {
    const mission = await this.prisma.dailyMission.findUnique({
      where: { code },
    });
    if (!mission) return;

    const streak = await this.prisma.streak.findUnique({ where: { userId } });
    const dateKey = getLocalDateKey(new Date(), streak?.timezone ?? "UTC");

    const current = await this.prisma.userDailyMission.findUnique({
      where: {
        userId_missionId_dateKey: {
          userId,
          missionId: mission.id,
          dateKey,
        },
      },
    });

    if (current?.completed) return;

    const nextProgress = Math.min(
      mission.target,
      (current?.progress ?? 0) + delta
    );
    const completed = nextProgress >= mission.target;

    await this.prisma.userDailyMission.upsert({
      where: {
        userId_missionId_dateKey: {
          userId,
          missionId: mission.id,
          dateKey,
        },
      },
      update: { progress: nextProgress, completed },
      create: {
        userId,
        missionId: mission.id,
        dateKey,
        progress: nextProgress,
        completed,
      },
    });

    if (completed) {
      await this.awardXpAndStreak(
        userId,
        mission.xpReward,
        "mission",
        `Mission Complete: ${mission.title}`,
        mission.id
      );
    }
  }

  async refreshLeaderboardSnapshot(userId: string) {
    const [attempts, streak, revisions, bossWins] = await Promise.all([
      this.prisma.questionAttempt.findMany({
        where: { userId },
        include: { question: { select: { difficulty: true, type: true } } },
      }),
      this.prisma.streak.findUnique({ where: { userId } }),
      this.prisma.revisionSchedule.count({
        where: { userId, box: { gte: 2 } },
      }),
      this.prisma.bossAttempt.count({
        where: { userId, status: "passed" },
      }),
    ]);

    const correct = attempts.filter((a) => a.isCorrect);
    const score = computeLeaderboardScore({
      correctCount: correct.length,
      totalAttempts: attempts.length,
      mediumCorrect: correct.filter((a) => a.question.difficulty === "medium")
        .length,
      hardCorrect: correct.filter((a) => a.question.difficulty === "hard")
        .length,
      streakDays: streak?.currentDays ?? 0,
      revisionsCompleted: revisions,
      practicalPassed: correct.filter((a) =>
        ["debugging", "code_writing", "practical_task"].includes(
          a.question.type
        )
      ).length,
      bossWins,
    });

    await this.prisma.leaderboardSnapshot.upsert({
      where: { userId_scope: { userId, scope: "global" } },
      update: score,
      create: { userId, scope: "global", ...score },
    });

    await this.redis.zaddScore("lb:global", score.compositeScore, userId);
    await this.redis.zaddScore(
      "lb:weekly",
      Math.round(score.compositeScore * 0.35),
      userId
    );
  }

  async getRoadmap(userId: string) {
    const [levels, masteries, bossWins] = await Promise.all([
      this.prisma.level.findMany({
        where: { published: true },
        orderBy: { levelNumber: "asc" },
        include: {
          bossBattles: { where: { published: true }, take: 1 },
          chapters: {
            where: { published: true },
            orderBy: { orderIndex: "asc" },
            include: {
              topics: {
                where: { published: true },
                orderBy: { orderIndex: "asc" },
                include: {
                  _count: {
                    select: { questions: { where: { published: true } } },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.topicMastery.findMany({ where: { userId } }),
      this.prisma.bossAttempt.findMany({
        where: { userId, status: "passed" },
      }),
    ]);

    const masteryMap = new Map(masteries.map((m) => [m.topicId, m]));
    const passedBossLevels = new Set(bossWins.map((b) => b.bossBattleId));

    return levels.map((lvl) => {
      const prevLevelBossPassed =
        lvl.levelNumber <= 1 ||
        levels.some(
          (prev) =>
            prev.levelNumber === lvl.levelNumber - 1 &&
            prev.bossBattles.some((bb) => passedBossLevels.has(bb.id))
        );

      return {
        id: lvl.id,
        levelNumber: lvl.levelNumber,
        title: lvl.title,
        subtitle: lvl.subtitle,
        badgeName: lvl.badgeName,
        isUnlocked: prevLevelBossPassed,
        bossBattleId: lvl.bossBattles[0]?.id,
        chapters: lvl.chapters.map((ch) => ({
          id: ch.id,
          levelNumber: ch.levelNumber,
          title: ch.title,
          topics: ch.topics.map((t) => {
            const m = masteryMap.get(t.id);
            const prereqsMet = t.prerequisites.every((pId) => {
              const pm = masteryMap.get(pId);
              return (pm?.masteryPercent ?? 0) >= 70 || pm?.status === "mastered";
            });
            const status = !prevLevelBossPassed || !prereqsMet
              ? "locked"
              : m?.status ?? "unlocked";

            return {
              id: t.id,
              chapterId: t.chapterId,
              levelNumber: t.levelNumber,
              title: t.title,
              description: t.description,
              estimatedMinutes: t.estimatedMinutes,
              xpReward: t.xpReward,
              prerequisites: t.prerequisites,
              status,
              questionCount: t._count.questions,
              masteryPercent: m?.masteryPercent ?? 0,
            };
          }),
        })),
      };
    });
  }

  async getTopic(userId: string, topicId: string) {
    const roadmap = await this.getRoadmap(userId);
    for (const lvl of roadmap) {
      for (const ch of lvl.chapters) {
        const found = ch.topics.find((t) => t.id === topicId);
        if (found) return found;
      }
    }
    return null;
  }

  async getLesson(topicId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { topicId },
    });
    if (!lesson || !lesson.published) return null;
    return {
      id: lesson.id,
      topicId: lesson.topicId,
      title: lesson.title,
      subtitle: lesson.subtitle,
      estimatedMinutes: lesson.estimatedMinutes,
      xpReward: lesson.xpReward,
      sections: lesson.sectionsJson,
      predictExample: lesson.predictJson,
    };
  }

  async completeLesson(userId: string, topicId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { topicId },
    });
    if (!lesson) throw new NotFoundException("Lesson not found");

    const existing = await this.prisma.lessonCompletion.findUnique({
      where: { userId_topicId: { userId, topicId } },
    });

    let xpEarned = 0;
    if (!existing) {
      await this.prisma.lessonCompletion.create({
        data: { userId, lessonId: lesson.id, topicId },
      });
      xpEarned = lesson.xpReward;
      await this.awardXpAndStreak(
        userId,
        xpEarned,
        "lesson",
        `Completed Lesson: ${lesson.title}`,
        lesson.id
      );
      await this.tryUnlockBadge(userId, "badge-first-step");
      await this.incrementMission(userId, "complete_lesson", 1);
      await this.prisma.revisionSchedule.upsert({
        where: { userId_topicId: { userId, topicId } },
        update: {},
        create: {
          userId,
          topicId,
          box: 1,
          nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
    }

    const user = await this.authService.getUserProfile(userId);
    return { user, xpEarned };
  }

  /**
   * Adaptive question selection: NEVER exposes answerKeyJson to client.
   */
  async getQuestionsForTopic(userId: string, topicId: string) {
    const [mastery, onboarding, questions] = await Promise.all([
      this.prisma.topicMastery.findUnique({
        where: { userId_topicId: { userId, topicId } },
      }),
      this.prisma.onboardingProfile.findUnique({ where: { userId } }),
      this.prisma.question.findMany({
        where: { topicId, published: true },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    const targetDiff = selectAdaptiveDifficulty(
      mastery?.masteryPercent ?? 0,
      (onboarding?.startingDifficulty as DifficultyLevel) ?? "easy"
    );

    const sorted = [...questions].sort((a, b) => {
      const aMatch = a.difficulty === targetDiff ? 0 : 1;
      const bMatch = b.difficulty === targetDiff ? 0 : 1;
      return aMatch - bMatch;
    });

    return sorted.map((q) => this.sanitizeQuestionForClient(q));
  }

  sanitizeQuestionForClient(q: {
    id: string;
    topicId: string;
    type: string;
    difficulty: string;
    prompt: string;
    code: string | null;
    payloadJson: unknown;
    hint: string;
    explanation: string;
    xpValue: number;
  }) {
    const payload = (q.payloadJson ?? {}) as Record<string, unknown>;
    return {
      id: q.id,
      topicId: q.topicId,
      type: q.type,
      difficulty: q.difficulty,
      prompt: q.prompt,
      code: q.code ?? undefined,
      hint: q.hint,
      explanation: q.explanation,
      xpValue: q.xpValue,
      ...payload,
    };
  }

  async submitAnswer(userId: string, dto: SubmitAnswerRequest) {
    if (dto.idempotencyKey && this.prisma.idempotencyRecord) {
      const existing = await this.prisma.idempotencyRecord.findUnique({
        where: { key: dto.idempotencyKey },
      });
      if (existing) {
        return existing.responseJson;
      }
    }

    const question = await this.prisma.question.findUnique({
      where: { id: dto.questionId },
      include: { topic: true },
    });
    if (!question) throw new NotFoundException("Question not found");

    const priorCount = await this.prisma.questionAttempt.count({
      where: { userId, questionId: question.id },
    });

    const evalRes = evaluateAnswerServerSide(
      question.type,
      (question.payloadJson ?? {}) as Record<string, unknown>,
      (question.answerKeyJson ?? {}) as Record<string, unknown>,
      dto
    );

    const xpEarned = evalRes.isCorrect ? question.xpValue : 0;

    const attempt = await this.prisma.questionAttempt.create({
      data: {
        userId,
        questionId: question.id,
        topicId: dto.topicId,
        submittedJson: {
          submittedAnswer: dto.submittedAnswer,
          selectedIndex: dto.selectedIndex,
          selectedLine: dto.selectedLine,
          blankAnswers: dto.blankAnswers,
        },
        isCorrect: evalRes.isCorrect,
        responseTimeMs: dto.responseTimeMs ?? 0,
        attemptNo: priorCount + 1,
        usedHint: Boolean(dto.usedHint),
        xpEarned,
      },
    });

    const unlockedBadges: Array<Record<string, unknown>> = [];
    let mistakeSaved: Record<string, unknown> | undefined;

    const firstBadge = await this.tryUnlockBadge(userId, "badge-first-step");
    if (firstBadge) unlockedBadges.push(firstBadge);

    if (evalRes.isCorrect) {
      await this.awardXpAndStreak(
        userId,
        xpEarned,
        "practice",
        `Solved ${question.type.replace("_", " ")} challenge`,
        question.id
      );
      await this.incrementMission(userId, "solve_5_questions", 1);

      if (question.type === "debugging" || question.type === "find_error") {
        await this.incrementMission(userId, "debug_widget", 1);
        const debugCount = await this.prisma.questionAttempt.count({
          where: {
            userId,
            isCorrect: true,
            question: { type: { in: ["debugging", "find_error"] } },
          },
        });
        if (debugCount >= 3) {
          const b = await this.tryUnlockBadge(userId, "badge-debug-master");
          if (b) unlockedBadges.push(b);
        }
      }

      const totalCorrect = await this.prisma.questionAttempt.count({
        where: { userId, isCorrect: true },
      });
      if (totalCorrect >= 5) {
        const b = await this.tryUnlockBadge(userId, "badge-problem-solver");
        if (b) unlockedBadges.push(b);
      }
    } else {
      const saved = await this.prisma.mistakeNotebook.create({
        data: {
          userId,
          questionId: question.id,
          topicId: dto.topicId,
          topicTitle: question.topic.title,
          questionPrompt: question.prompt,
          questionType: question.type,
          userAnswer: dto.submittedAnswer || "(No answer)",
          correctAnswer: evalRes.correctAnswerDisplay,
          explanation: question.explanation,
        },
      });
      mistakeSaved = {
        ...saved,
        createdAt: saved.createdAt.toISOString().slice(0, 10),
      };
    }

    // Recompute TopicMastery
    const topicAttempts = await this.prisma.questionAttempt.findMany({
      where: { userId, topicId: dto.topicId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { question: { select: { difficulty: true } } },
    });

    const masteryPercent = computeMasteryPercent(
      topicAttempts.map((a) => ({
        isCorrect: a.isCorrect,
        difficulty: a.question.difficulty as DifficultyLevel,
        usedHint: a.usedHint,
        attemptNo: a.attemptNo,
        createdAt: a.createdAt,
      }))
    );

    const distinctCorrect = new Set(
      topicAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)
    ).size;

    const mastered = isTopicMastered(masteryPercent, distinctCorrect);
    const status = mastered
      ? "mastered"
      : topicAttempts.length > 0
        ? "in_progress"
        : "unlocked";

    await this.prisma.topicMastery.upsert({
      where: { userId_topicId: { userId, topicId: dto.topicId } },
      update: {
        masteryPercent,
        accuracyRate:
          topicAttempts.filter((a) => a.isCorrect).length /
          Math.max(1, topicAttempts.length),
        correctCount: distinctCorrect,
        attemptCount: topicAttempts.length,
        status,
        lastPracticed: new Date(),
      },
      create: {
        userId,
        topicId: dto.topicId,
        masteryPercent,
        accuracyRate: evalRes.isCorrect ? 1 : 0,
        correctCount: distinctCorrect,
        attemptCount: 1,
        status,
      },
    });

    if (masteryPercent >= 80) {
      const sharp = await this.tryUnlockBadge(userId, "badge-sharp-mind");
      if (sharp) unlockedBadges.push(sharp);
    }

    // Update Spaced Repetition (Leitner / SM-2)
    const rev = await this.prisma.revisionSchedule.findUnique({
      where: { userId_topicId: { userId, topicId: dto.topicId } },
    });
    const nextRev = computeNextRevision(
      rev?.box ?? 1,
      rev?.easeFactor ?? 2.5,
      evalRes.isCorrect
    );
    await this.prisma.revisionSchedule.upsert({
      where: { userId_topicId: { userId, topicId: dto.topicId } },
      update: { ...nextRev, lastReviewAt: new Date() },
      create: { userId, topicId: dto.topicId, ...nextRev, lastReviewAt: new Date() },
    });

    await this.refreshLeaderboardSnapshot(userId);
    const updatedUser = await this.authService.getUserProfile(userId);

    practiceAttemptsTotal.inc({ correct: String(evalRes.isCorrect) });

    const mentorInsight = !evalRes.isCorrect
      ? this.mentor.explainMistake({
          questionPrompt: question.prompt,
          userAnswer: dto.submittedAnswer,
          correctAnswer: evalRes.correctAnswerDisplay,
          baseExplanation: question.explanation,
          topicId: dto.topicId,
        })
      : undefined;

    const response = {
      attempt: {
        id: attempt.id,
        questionId: attempt.questionId,
        topicId: attempt.topicId,
        submittedAnswer: dto.submittedAnswer,
        isCorrect: attempt.isCorrect,
        xpEarned: attempt.xpEarned,
        createdAt: attempt.createdAt.toISOString(),
      },
      isCorrect: evalRes.isCorrect,
      xpEarned,
      correctAnswerDisplay: evalRes.correctAnswerDisplay,
      explanation: mentorInsight?.explanation ?? question.explanation,
      mentorTip: mentorInsight?.tip,
      mistakeSaved,
      unlockedBadges,
      updatedUser,
    };

    if (dto.idempotencyKey && this.prisma.idempotencyRecord) {
      await this.prisma.idempotencyRecord
        .create({
          data: {
            key: dto.idempotencyKey,
            userId,
            responseJson: response as unknown as Prisma.InputJsonValue,
          },
        })
        .catch(() => {});
    }

    return response;
  }

  async getWeaknesses(userId: string) {
    const masteries = await this.prisma.topicMastery.findMany({
      where: { userId },
      include: { topic: true },
    });
    return this.mentor.detectWeaknesses(
      masteries.map((m) => ({
        topicId: m.topicId,
        title: m.topic.title,
        masteryPercent: m.masteryPercent,
      }))
    );
  }

  generateDeterministicQuestion(topicId: string, seed: number) {
    return this.mentor.generateDeterministicQuestion(topicId, seed);
  }

  async getMistakes(userId: string) {
    const rows = await this.prisma.mistakeNotebook.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      questionId: r.questionId,
      topicId: r.topicId,
      topicTitle: r.topicTitle,
      questionPrompt: r.questionPrompt,
      questionType: r.questionType,
      userAnswer: r.userAnswer,
      correctAnswer: r.correctAnswer,
      explanation: r.explanation,
      createdAt: r.createdAt.toISOString().slice(0, 10),
      resolved: r.resolved,
    }));
  }

  async resolveMistake(userId: string, mistakeId: string) {
    const row = await this.prisma.mistakeNotebook.findUnique({
      where: { id: mistakeId },
    });
    if (!row) throw new NotFoundException("Mistake not found");
    if (row.userId !== userId) {
      throw new ForbiddenException("Cannot modify another user's mistake");
    }
    await this.prisma.mistakeNotebook.update({
      where: { id: mistakeId },
      data: { resolved: true },
    });
    await this.incrementMission(userId, "revise_topic", 1);
  }

  async getRevisionQueue(userId: string) {
    const now = new Date();
    return this.prisma.revisionSchedule.findMany({
      where: { userId, nextReviewAt: { lte: now } },
      include: { topic: true },
      orderBy: { nextReviewAt: "asc" },
    });
  }

  async getDailyMissions(userId: string) {
    const streak = await this.prisma.streak.findUnique({ where: { userId } });
    const dateKey = getLocalDateKey(new Date(), streak?.timezone ?? "UTC");

    const missions = await this.prisma.dailyMission.findMany();
    const userProgress = await this.prisma.userDailyMission.findMany({
      where: { userId, dateKey },
    });
    const map = new Map(userProgress.map((p) => [p.missionId, p]));

    return missions.map((m) => {
      const p = map.get(m.id);
      return {
        id: m.id,
        title: m.title,
        description: m.description,
        progress: p?.progress ?? 0,
        target: m.target,
        xpReward: m.xpReward,
        completed: p?.completed ?? false,
      };
    });
  }

  async getRecentActivity(userId: string) {
    const events = await this.prisma.xpEvent.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    return events.map((e) => ({
      id: e.id,
      label: e.label,
      xpDelta: e.amount,
      timestamp: e.createdAt.toISOString(),
      category: e.category,
    }));
  }

  async getBadges(userId: string) {
    const [all, unlocked] = await Promise.all([
      this.prisma.badge.findMany(),
      this.prisma.userBadge.findMany({ where: { userId } }),
    ]);
    const map = new Map(unlocked.map((u) => [u.badgeId, u.unlockedAt]));
    return all.map((b) => ({
      id: b.id,
      name: b.name,
      description: b.description,
      rarity: b.rarity,
      iconName: b.iconName,
      unlocked: map.has(b.id),
      unlockedAt: map.get(b.id)?.toISOString().slice(0, 10),
    }));
  }
}
