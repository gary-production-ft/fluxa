import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AuthService } from "../auth/auth.service";
import { evaluateAnswerServerSide } from "../domain/mastery.engine";
import { LearningService, SubmitAnswerRequest } from "../learning/learning.service";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class BossService {
  constructor(
    private prisma: PrismaService,
    private learning: LearningService,
    private authService: AuthService
  ) {}

  async getOrStartBossBattle(userId: string, battleId: string) {
    const battle = await this.prisma.bossBattle.findUnique({
      where: { id: battleId },
    });
    if (!battle || !battle.published) {
      throw new NotFoundException("Boss battle not found");
    }

    // Expire stale active attempts
    const now = new Date();
    await this.prisma.bossAttempt.updateMany({
      where: { userId, bossBattleId: battleId, status: "active", expiresAt: { lt: now } },
      data: { status: "expired" },
    });

    // Enforce one active attempt at a time
    let active = await this.prisma.bossAttempt.findFirst({
      where: { userId, bossBattleId: battleId, status: "active" },
    });

    if (!active) {
      // Server-chosen question set from that level's published questions
      const pool = await this.prisma.question.findMany({
        where: {
          published: true,
          topic: { levelNumber: battle.levelNumber },
        },
        take: battle.questionCount,
      });

      const expiresAt = new Date(now.getTime() + battle.durationSeconds * 1000);
      active = await this.prisma.bossAttempt.create({
        data: {
          userId,
          bossBattleId: battleId,
          questionIds: pool.map((q) => q.id),
          status: "active",
          expiresAt,
        },
      });
    }

    const questions = await this.prisma.question.findMany({
      where: { id: { in: active.questionIds } },
    });

    return {
      id: battle.id,
      attemptId: active.id,
      title: battle.title,
      subtitle: battle.subtitle,
      levelNumber: battle.levelNumber,
      durationSeconds: Math.max(
        0,
        Math.floor((active.expiresAt.getTime() - now.getTime()) / 1000)
      ),
      passScorePercent: battle.passScorePercent,
      xpReward: battle.xpReward,
      badgeId: battle.badgeId,
      questions: questions.map((q) => this.learning.sanitizeQuestionForClient(q)),
    };
  }

  async submitBossBattle(
    userId: string,
    battleId: string,
    answers: Record<string, SubmitAnswerRequest>
  ) {
    const battle = await this.prisma.bossBattle.findUnique({
      where: { id: battleId },
    });
    if (!battle) throw new NotFoundException("Boss battle not found");

    const active = await this.prisma.bossAttempt.findFirst({
      where: { userId, bossBattleId: battleId, status: "active" },
      orderBy: { startedAt: "desc" },
    });

    if (!active) {
      throw new ConflictException(
        "No active boss attempt found (anti-replay: start a new attempt)"
      );
    }

    const now = new Date();
    if (now > active.expiresAt) {
      await this.prisma.bossAttempt.update({
        where: { id: active.id },
        data: { status: "expired", completedAt: now },
      });
      throw new BadRequestException("Boss battle timer expired");
    }

    const questions = await this.prisma.question.findMany({
      where: { id: { in: active.questionIds } },
    });

    let correctCount = 0;
    for (const q of questions) {
      const given = answers[q.id];
      if (!given) continue;
      const evalRes = evaluateAnswerServerSide(
        q.type,
        (q.payloadJson ?? {}) as Record<string, unknown>,
        (q.answerKeyJson ?? {}) as Record<string, unknown>,
        given
      );
      if (evalRes.isCorrect) correctCount += 1;
    }

    const total = Math.max(1, questions.length);
    const scorePercent = Math.round((correctCount / total) * 100);
    const passed = scorePercent >= battle.passScorePercent;

    // Anti-replay: only grant full boss XP reward on first victory
    const priorWin = await this.prisma.bossAttempt.findFirst({
      where: { userId, bossBattleId: battleId, status: "passed" },
    });

    let xpEarned = correctCount * 15;
    if (passed && !priorWin) {
      xpEarned += battle.xpReward;
    }

    await this.prisma.bossAttempt.update({
      where: { id: active.id },
      data: {
        status: passed ? "passed" : "failed",
        scorePercent,
        correctCount,
        xpEarned,
        completedAt: now,
      },
    });

    await this.learning.awardXpAndStreak(
      userId,
      xpEarned,
      "boss",
      passed
        ? `Defeated Boss: ${battle.title} (${scorePercent}%)`
        : `Challenged ${battle.title} (${scorePercent}%)`,
      active.id
    );

    const unlockedBadges: Array<Record<string, unknown>> = [];
    if (passed) {
      const bossBadge = await this.learning.tryUnlockBadge(userId, battle.badgeId);
      if (bossBadge) unlockedBadges.push(bossBadge);
      const fnBadge = await this.learning.tryUnlockBadge(
        userId,
        "badge-function-expert"
      );
      if (fnBadge) unlockedBadges.push(fnBadge);
    }

    await this.learning.refreshLeaderboardSnapshot(userId);
    const updatedUser = await this.authService.getUserProfile(userId);

    return {
      battleId,
      scorePercent,
      correctCount,
      totalQuestions: questions.length,
      passed,
      xpEarned,
      unlockedBadges,
      updatedUser,
    };
  }
}
