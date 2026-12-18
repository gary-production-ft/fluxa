import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { z } from "zod";
import { ROLE_PERMISSIONS } from "../common/rbac/rbac";
import { PrismaService } from "../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";

const QuestionUpsertSchema = z.object({
  id: z.string().min(1).optional(),
  topicId: z.string().min(1),
  type: z.enum([
    "mcq",
    "predict_output",
    "find_error",
    "fill_code",
    "debugging",
    "code_writing",
    "ui_challenge",
    "practical_task",
    "conceptual",
  ]),
  difficulty: z.enum(["easy", "medium", "hard"]),
  prompt: z.string().min(3),
  code: z.string().optional().nullable(),
  payloadJson: z.record(z.unknown()),
  answerKeyJson: z.record(z.unknown()),
  hint: z.string().min(1),
  explanation: z.string().min(1),
  xpValue: z.number().int().positive().default(25),
  published: z.boolean().default(false),
  status: z.enum(["draft", "in_review", "published"]).optional(),
});

export function validateQuestionAnswerKey(
  type: string,
  payloadJson: Record<string, unknown>,
  answerKeyJson: Record<string, unknown>
): string | null {
  switch (type) {
    case "mcq":
    case "predict_output":
    case "conceptual": {
      const options = payloadJson.options;
      const idx = answerKeyJson.correctIndex;
      if (!Array.isArray(options) || options.length < 2) {
        return "Choice questions require at least 2 options.";
      }
      if (typeof idx !== "number" || idx < 0 || idx >= options.length) {
        return "correctIndex must point to a valid option.";
      }
      return null;
    }
    case "find_error": {
      if (typeof answerKeyJson.correctLineNumber !== "number") {
        return "find_error requires numeric correctLineNumber.";
      }
      return null;
    }
    case "fill_code": {
      const blanks = answerKeyJson.blanks;
      if (!Array.isArray(blanks) || blanks.length === 0) {
        return "fill_code requires at least 1 blank with acceptedAnswers.";
      }
      return null;
    }
    case "debugging":
    case "code_writing":
    case "practical_task": {
      const tokens = answerKeyJson.requiredTokens;
      if (!Array.isArray(tokens) || tokens.length === 0) {
        return "Coding questions require requiredTokens or testCases.";
      }
      return null;
    }
    case "ui_challenge": {
      const widgets = answerKeyJson.requiredWidgets;
      if (!Array.isArray(widgets) || widgets.length === 0) {
        return "ui_challenge requires requiredWidgets.";
      }
      return null;
    }
    default:
      return `Unsupported question type: ${type}`;
  }
}

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  async recordAudit(
    actorId: string,
    action: string,
    targetType: string,
    targetId: string,
    metaJson?: Record<string, unknown>
  ) {
    return this.prisma.auditLog.create({
      data: {
        actorId,
        action,
        targetType,
        targetId,
        metaJson: (metaJson ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  async listLevels() {
    return this.prisma.level.findMany({
      orderBy: { levelNumber: "asc" },
      include: {
        chapters: {
          orderBy: { orderIndex: "asc" },
          include: { topics: { orderBy: { orderIndex: "asc" } } },
        },
      },
    });
  }

  async upsertLevel(
    actorId: string,
    data: {
      id: string;
      levelNumber: number;
      title: string;
      subtitle: string;
      badgeName: string;
      published?: boolean;
    }
  ) {
    const res = await this.prisma.level.upsert({
      where: { id: data.id },
      update: data,
      create: data,
    });
    await this.recordAudit(actorId, "UPSERT_LEVEL", "Level", res.id);
    await this.redis.incrVersion("roadmap");
    return res;
  }

  async upsertChapter(
    actorId: string,
    data: {
      id: string;
      levelId: string;
      levelNumber: number;
      title: string;
      orderIndex?: number;
      published?: boolean;
    }
  ) {
    const res = await this.prisma.chapter.upsert({
      where: { id: data.id },
      update: data,
      create: data,
    });
    await this.recordAudit(actorId, "UPSERT_CHAPTER", "Chapter", res.id);
    await this.redis.incrVersion("roadmap");
    return res;
  }

  async upsertTopic(
    actorId: string,
    data: {
      id: string;
      chapterId: string;
      levelNumber: number;
      title: string;
      description: string;
      estimatedMinutes?: number;
      xpReward?: number;
      prerequisites?: string[];
      orderIndex?: number;
      published?: boolean;
    }
  ) {
    const res = await this.prisma.topic.upsert({
      where: { id: data.id },
      update: data,
      create: data,
    });
    await this.recordAudit(actorId, "UPSERT_TOPIC", "Topic", res.id);
    await this.redis.incrVersion("roadmap");
    return res;
  }

  async listLessons() {
    const rows = await this.prisma.lesson.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return rows.map((l) => ({
      id: l.id,
      topicId: l.topicId,
      title: l.title,
      subtitle: l.subtitle,
      estimatedMinutes: l.estimatedMinutes,
      xpReward: l.xpReward,
      sections: l.sectionsJson,
      predictExample: l.predictJson,
      published: l.published,
    }));
  }

  async upsertLesson(
    actorId: string,
    data: {
      topicId: string;
      title: string;
      subtitle: string;
      estimatedMinutes?: number;
      xpReward?: number;
      sectionsJson: Prisma.InputJsonValue;
      predictJson: Prisma.InputJsonValue;
      published?: boolean;
    }
  ) {
    const res = await this.prisma.lesson.upsert({
      where: { topicId: data.topicId },
      update: data,
      create: data,
    });
    await this.recordAudit(actorId, "UPSERT_LESSON", "Lesson", res.id);
    await this.redis.incrVersion("roadmap");
    return res;
  }

  async listQuestions() {
    const rows = await this.prisma.question.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return rows.map((q) => ({
      id: q.id,
      topicId: q.topicId,
      type: q.type,
      difficulty: q.difficulty,
      prompt: q.prompt,
      code: q.code ?? undefined,
      hint: q.hint,
      explanation: q.explanation,
      xpValue: q.xpValue,
      published: q.published,
      status: q.status,
      flaggedCount: q.flaggedCount,
      ...(q.payloadJson as Record<string, unknown>),
      ...(q.answerKeyJson as Record<string, unknown>),
    }));
  }

  async upsertQuestion(actorId: string, raw: unknown) {
    const parsed = QuestionUpsertSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    const q = parsed.data;
    const err = validateQuestionAnswerKey(
      q.type,
      q.payloadJson,
      q.answerKeyJson
    );
    if (q.published && err) {
      throw new BadRequestException(`Cannot publish invalid question: ${err}`);
    }

    const id = q.id ?? `q-admin-${Date.now()}`;
    const status = q.status ?? (q.published ? "published" : "draft");
    const saved = await this.prisma.question.upsert({
      where: { id },
      update: {
        topicId: q.topicId,
        type: q.type,
        difficulty: q.difficulty,
        prompt: q.prompt,
        code: q.code ?? null,
        payloadJson: q.payloadJson as Prisma.InputJsonValue,
        answerKeyJson: q.answerKeyJson as Prisma.InputJsonValue,
        hint: q.hint,
        explanation: q.explanation,
        xpValue: q.xpValue,
        published: q.published,
        status,
      },
      create: {
        id,
        topicId: q.topicId,
        type: q.type,
        difficulty: q.difficulty,
        prompt: q.prompt,
        code: q.code ?? null,
        payloadJson: q.payloadJson as Prisma.InputJsonValue,
        answerKeyJson: q.answerKeyJson as Prisma.InputJsonValue,
        hint: q.hint,
        explanation: q.explanation,
        xpValue: q.xpValue,
        published: q.published,
        status,
      },
    });

    const latestVer = await this.prisma.questionVersion.count({
      where: { questionId: saved.id },
    });
    await this.prisma.questionVersion.create({
      data: {
        questionId: saved.id,
        version: latestVer + 1,
        snapshot: saved as unknown as Prisma.InputJsonValue,
        editedBy: actorId,
      },
    });

    await this.recordAudit(actorId, "UPSERT_QUESTION", "Question", saved.id, {
      status,
    });
    await this.redis.incrVersion("roadmap");
    return saved;
  }

  async setQuestionPublished(
    actorId: string,
    id: string,
    published: boolean
  ) {
    const q = await this.prisma.question.findUnique({ where: { id } });
    if (!q) throw new NotFoundException("Question not found");

    if (published) {
      const err = validateQuestionAnswerKey(
        q.type,
        (q.payloadJson ?? {}) as Record<string, unknown>,
        (q.answerKeyJson ?? {}) as Record<string, unknown>
      );
      if (err) {
        throw new BadRequestException(`Cannot publish invalid question: ${err}`);
      }
    }

    const updated = await this.prisma.question.update({
      where: { id },
      data: { published, status: published ? "published" : "draft" },
    });
    await this.recordAudit(
      actorId,
      published ? "PUBLISH_QUESTION" : "UNPUBLISH_QUESTION",
      "Question",
      id
    );
    await this.redis.incrVersion("roadmap");
    return updated;
  }

  async bulkImportQuestions(actorId: string, items: unknown[]) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException("Provide a non-empty array of questions");
    }

    const results = [];
    for (const item of items) {
      const saved = await this.upsertQuestion(actorId, item);
      results.push(saved.id);
    }
    await this.recordAudit(actorId, "BULK_IMPORT", "Question", "batch", {
      count: results.length,
    });
    return { imported: results.length, ids: results };
  }

  async listUsers(params: {
    q?: string;
    role?: string;
    status?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const q = (params.q ?? "").trim();
    const role = (params.role ?? "").trim();
    const status = (params.status ?? "").trim();
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(1, params.limit ?? 25));
    const now = new Date();

    const where: Prisma.UserWhereInput = {
      ...(q
        ? {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
              { handle: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(role && role in ROLE_PERMISSIONS ? { role: role as Role } : {}),
      ...(status === "suspended"
        ? { suspended: true }
        : status === "active"
          ? { suspended: false }
          : status === "locked"
            ? { lockedUntil: { gt: now } }
            : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          handle: true,
          role: true,
          level: true,
          totalXp: true,
          suspended: true,
          lockedUntil: true,
          createdAt: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async updateUserRole(actorId: string, targetUserId: string, role: string) {
    if (!(role in ROLE_PERMISSIONS)) {
      throw new BadRequestException(`Invalid role: ${role}`);
    }
    if (actorId === targetUserId && role === "STUDENT") {
      throw new ForbiddenException("Cannot demote your own admin account");
    }
    const existing = await this.prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!existing) throw new NotFoundException("User not found");

    const updated = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: role as Role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        suspended: true,
      },
    });
    await this.recordAudit(actorId, "UPDATE_USER_ROLE", "User", targetUserId, {
      previousRole: existing.role,
      newRole: role,
    });
    return updated;
  }

  async adjustUserXp(
    actorId: string,
    targetUserId: string,
    delta: number,
    reason: string
  ) {
    if (!reason || reason.trim().length < 3) {
      throw new BadRequestException("Mandatory reason required for XP adjustment");
    }
    const updated = await this.prisma.$transaction([
      this.prisma.xpEvent.create({
        data: {
          userId: targetUserId,
          amount: delta,
          category: "admin_adjustment",
          label: `Admin XP Adjustment: ${reason.trim()}`,
          refId: actorId,
        },
      }),
      this.prisma.user.update({
        where: { id: targetUserId },
        data: { totalXp: { increment: delta } },
      }),
    ]);
    await this.recordAudit(actorId, "ADJUST_XP", "User", targetUserId, {
      delta,
      reason,
    });
    return updated[1];
  }

  async setUserSuspended(
    actorId: string,
    targetUserId: string,
    suspended: boolean
  ) {
    const user = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { suspended },
    });
    await this.recordAudit(
      actorId,
      suspended ? "SUSPEND_USER" : "UNSUSPEND_USER",
      "User",
      targetUserId
    );
    return user;
  }

  async getAnalyticsOverview() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [
      totalUsers,
      newUsers7d,
      suspendedUsers,
      publishedQuestions,
      totalQuestions,
      totalAttempts,
      correctAttempts,
      bossAttempts,
      bossPassed,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      this.prisma.user.count({ where: { suspended: true } }),
      this.prisma.question.count({ where: { published: true } }),
      this.prisma.question.count(),
      this.prisma.questionAttempt.count(),
      this.prisma.questionAttempt.count({ where: { isCorrect: true } }),
      this.prisma.bossAttempt.count(),
      this.prisma.bossAttempt.count({ where: { status: "passed" } }),
    ]);

    return {
      totalUsers,
      newUsers7d,
      suspendedUsers,
      publishedQuestions,
      totalQuestions,
      totalAttempts,
      averageAccuracyPercent:
        totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0,
      bossPassRatePercent:
        bossAttempts > 0 ? Math.round((bossPassed / bossAttempts) * 100) : 0,
      redisHealthy: this.redis.isHealthy(),
    };
  }

  async getGamificationConfig() {
    return this.prisma.gamificationConfig.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });
  }

  async updateGamificationConfig(
    actorId: string,
    patch: {
      baseLevelXp?: number;
      streakFreezeMax?: number;
      weightCorrect?: number;
      weightDiff?: number;
      weightConsist?: number;
      weightPractical?: number;
    }
  ) {
    const saved = await this.prisma.gamificationConfig.upsert({
      where: { id: "default" },
      update: { ...patch, version: { increment: 1 } },
      create: { id: "default", ...patch },
    });
    await this.recordAudit(
      actorId,
      "UPDATE_GAMIFICATION_CONFIG",
      "GamificationConfig",
      "default",
      patch
    );
    await this.redis.incrVersion("gamification");
    return saved;
  }

  async listFeatureFlags() {
    return this.prisma.featureFlag.findMany({ orderBy: { key: "asc" } });
  }

  async upsertFeatureFlag(
    actorId: string,
    key: string,
    enabled: boolean,
    description = ""
  ) {
    const flag = await this.prisma.featureFlag.upsert({
      where: { key },
      update: { enabled, ...(description ? { description } : {}) },
      create: { key, enabled, description },
    });
    await this.recordAudit(actorId, "UPSERT_FLAG", "FeatureFlag", key, {
      enabled,
    });
    return flag;
  }

  async createAnnouncement(actorId: string, title: string, body: string) {
    const ann = await this.prisma.announcement.create({
      data: { title, body, createdBy: actorId },
    });
    await this.recordAudit(actorId, "CREATE_ANNOUNCEMENT", "Announcement", ann.id);
    return ann;
  }

  async removeLeaderboardEntry(actorId: string, targetUserId: string) {
    await this.prisma.leaderboardSnapshot.deleteMany({
      where: { userId: targetUserId },
    });
    await this.recordAudit(
      actorId,
      "MOD_REMOVE_LEADERBOARD",
      "User",
      targetUserId
    );
    return { removed: true };
  }

  async listAuditLogs(action = "", limit = 100) {
    const cleanAction = action.trim();
    return this.prisma.auditLog.findMany({
      where: cleanAction
        ? { action: { contains: cleanAction, mode: "insensitive" } }
        : undefined,
      orderBy: { createdAt: "desc" },
      take: Math.min(200, Math.max(1, limit)),
    });
  }
}
