import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { PrismaService } from "../prisma/prisma.service";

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
  constructor(private prisma: PrismaService) {}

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

  async upsertLevel(data: {
    id: string;
    levelNumber: number;
    title: string;
    subtitle: string;
    badgeName: string;
    published?: boolean;
  }) {
    return this.prisma.level.upsert({
      where: { id: data.id },
      update: data,
      create: data,
    });
  }

  async upsertChapter(data: {
    id: string;
    levelId: string;
    levelNumber: number;
    title: string;
    orderIndex?: number;
    published?: boolean;
  }) {
    return this.prisma.chapter.upsert({
      where: { id: data.id },
      update: data,
      create: data,
    });
  }

  async upsertTopic(data: {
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
  }) {
    return this.prisma.topic.upsert({
      where: { id: data.id },
      update: data,
      create: data,
    });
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

  async upsertLesson(data: {
    topicId: string;
    title: string;
    subtitle: string;
    estimatedMinutes?: number;
    xpReward?: number;
    sectionsJson: Prisma.InputJsonValue;
    predictJson: Prisma.InputJsonValue;
    published?: boolean;
  }) {
    return this.prisma.lesson.upsert({
      where: { topicId: data.topicId },
      update: data,
      create: data,
    });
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
      ...(q.payloadJson as Record<string, unknown>),
      ...(q.answerKeyJson as Record<string, unknown>),
    }));
  }

  async upsertQuestion(raw: unknown) {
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
    return this.prisma.question.upsert({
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
      },
    });
  }

  async setQuestionPublished(id: string, published: boolean) {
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

    return this.prisma.question.update({
      where: { id },
      data: { published },
    });
  }

  async bulkImportQuestions(items: unknown[]) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new BadRequestException("Provide a non-empty array of questions");
    }

    const results = [];
    for (const item of items) {
      const saved = await this.upsertQuestion(item);
      results.push(saved.id);
    }
    return { imported: results.length, ids: results };
  }
}
