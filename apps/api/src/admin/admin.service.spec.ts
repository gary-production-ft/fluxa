import { AdminService, validateQuestionAnswerKey } from "./admin.service";
import type { PrismaService } from "../prisma/prisma.service";
import type { RedisService } from "../redis/redis.service";

describe("Admin Question Validation & Audit Completeness", () => {
  it("rejects MCQ with invalid correctIndex", () => {
    const err = validateQuestionAnswerKey(
      "mcq",
      { options: ["A", "B"] },
      { correctIndex: 5 }
    );
    expect(err).toContain("correctIndex");
  });

  it("accepts valid MCQ and fill_code payloads", () => {
    expect(
      validateQuestionAnswerKey("mcq", { options: ["A", "B"] }, { correctIndex: 1 })
    ).toBeNull();
    expect(
      validateQuestionAnswerKey(
        "fill_code",
        { codeTemplate: "___ x = 1;" },
        { blanks: [{ id: "b1", acceptedAnswers: ["const"] }] }
      )
    ).toBeNull();
  });

  it("emits an immutable AuditLog on every mutating admin action", async () => {
    const auditLogCreate = jest.fn(async ({ data }: { data: Record<string, unknown> }) => data);
    const mockPrisma = {
      auditLog: { create: auditLogCreate },
      level: { upsert: jest.fn(async () => ({ id: "lvl-1" })) },
      question: {
        findUnique: jest.fn(async () => ({
          id: "q-1",
          type: "mcq",
          payloadJson: { options: ["A", "B"] },
          answerKeyJson: { correctIndex: 0 },
        })),
        update: jest.fn(async () => ({ id: "q-1", published: true })),
      },
      xpEvent: { create: jest.fn(async () => ({})) },
      user: {
        findUnique: jest.fn(async () => ({ id: "u-1", role: "STUDENT" })),
        update: jest.fn(async () => ({ id: "u-1", totalXp: 150, role: "MODERATOR" })),
      },
      featureFlag: { upsert: jest.fn(async () => ({ key: "beta", enabled: true })) },
      $transaction: jest.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    } as unknown as PrismaService;

    const mockRedis = {
      incrVersion: jest.fn(async () => 2),
      isHealthy: jest.fn(() => true),
    } as unknown as RedisService;

    const svc = new AdminService(mockPrisma, mockRedis);
    await svc.upsertLevel("adm-1", {
      id: "lvl-1",
      levelNumber: 1,
      title: "Dart",
      subtitle: "Core",
      badgeName: "Tactician",
    });
    await svc.setQuestionPublished("adm-1", "q-1", true);
    await svc.adjustUserXp("adm-1", "u-1", 50, "Competition bonus");
    await svc.upsertFeatureFlag("adm-1", "beta", true, "Beta");
    await svc.updateUserRole("adm-1", "u-1", "MODERATOR");

    expect(auditLogCreate).toHaveBeenCalledTimes(5);
    await expect(svc.updateUserRole("adm-1", "adm-1", "STUDENT")).rejects.toThrow(
      "Cannot demote your own admin account"
    );
  });
});
