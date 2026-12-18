import { ValidationPipe } from "@nestjs/common";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";

describe("Flutter Arena API (e2e)", () => {
  let app: NestFastifyApplication;

  const mockUser = {
    id: "u-1",
    email: "student@flutterarena.dev",
    passwordHash: "",
    name: "Test Student",
    handle: "@test_student",
    avatarInitials: "TS",
    role: "STUDENT" as const,
    level: 0,
    totalXp: 0,
    rankTitle: "Foundation Initiate",
    onboardingProfile: null,
    streak: {
      currentDays: 0,
      longestDays: 0,
      timezone: "UTC",
      freezeCount: 1,
      restDaysPerWeek: 1,
      dailyGoalXp: 50,
      todayXp: 0,
      lastActiveDate: null,
    },
    lessonCompletions: [],
    topicMasteries: [],
    userBadges: [],
    certificates: [],
    locale: "en",
    failedLoginCount: 0,
    lockedUntil: null,
  };

  const mockPrisma = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $queryRaw: jest.fn(async () => [{ "?column?": 1 }]),
    $transaction: jest.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
    idempotencyRecord: {
      findUnique: jest.fn(async () => null),
      create: jest.fn(async () => ({})),
    },
    user: {
      findUnique: jest.fn(async ({ where }: { where: { email?: string; id?: string } }) =>
        where.email === mockUser.email || where.id === mockUser.id ? mockUser : null
      ),
      findUniqueOrThrow: jest.fn(async () => mockUser),
      create: jest.fn(async ({ data }: { data: { email: string; passwordHash: string; name: string } }) => {
        mockUser.email = data.email;
        mockUser.passwordHash = data.passwordHash;
        mockUser.name = data.name;
        return mockUser;
      }),
      update: jest.fn(async ({ data }: { data: { totalXp?: number; level?: number; rankTitle?: string } }) => {
        if (typeof data.totalXp === "number") mockUser.totalXp = data.totalXp;
        if (typeof data.level === "number") mockUser.level = data.level;
        if (data.rankTitle) mockUser.rankTitle = data.rankTitle;
        return mockUser;
      }),
    },
    refreshToken: {
      create: jest.fn(async () => ({ id: "rt-1" })),
      findUnique: jest.fn(async () => null),
      update: jest.fn(async () => ({})),
      updateMany: jest.fn(async () => ({ count: 1 })),
    },
    question: {
      findUnique: jest.fn(async () => ({
        id: "q-vt-1",
        topicId: "dart-variables-types",
        type: "mcq",
        difficulty: "easy",
        prompt: "Which keyword creates a compile-time constant?",
        payloadJson: { options: ["var", "final", "const"] },
        answerKeyJson: { correctIndex: 2 },
        hint: "Compile-time",
        explanation: "const creates compile-time constants.",
        xpValue: 20,
        topic: { title: "Variables, Data Types & Operators" },
      })),
      findMany: jest.fn(async () => [
        {
          id: "q-vt-1",
          topicId: "dart-variables-types",
          type: "mcq",
          difficulty: "easy",
          prompt: "Which keyword creates a compile-time constant?",
          code: null,
          payloadJson: { options: ["var", "final", "const"] },
          answerKeyJson: { correctIndex: 2 },
          hint: "Compile-time",
          explanation: "const creates compile-time constants.",
          xpValue: 20,
        },
      ]),
    },
    questionAttempt: {
      count: jest.fn(async () => 0),
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => ({
        id: "att-1",
        createdAt: new Date(),
        ...data,
      })),
      findMany: jest.fn(async () => [
        {
          questionId: "q-vt-1",
          isCorrect: true,
          usedHint: false,
          attemptNo: 1,
          createdAt: new Date(),
          question: { difficulty: "easy", type: "mcq" },
        },
      ]),
    },
    xpEvent: { create: jest.fn(async () => ({ id: "xp-1" })) },
    streak: {
      findUnique: jest.fn(async () => mockUser.streak),
      update: jest.fn(async () => mockUser.streak),
    },
    userBadge: { findUnique: jest.fn(async () => null), create: jest.fn(async () => ({})) },
    badge: { findUnique: jest.fn(async () => null) },
    dailyMission: { findUnique: jest.fn(async () => null) },
    topicMastery: { upsert: jest.fn(async () => ({})) },
    revisionSchedule: {
      findUnique: jest.fn(async () => null),
      upsert: jest.fn(async () => ({})),
      count: jest.fn(async () => 0),
    },
    bossBattle: {
      findUnique: jest.fn(async () => ({
        id: "boss-dart-guardian",
        title: "The Dart Guardian",
        subtitle: "Level 1 Gatekeeper",
        levelNumber: 1,
        durationSeconds: 1200,
        passScorePercent: 85,
        xpReward: 500,
        badgeId: "badge-dart-guardian",
        questionCount: 1,
        published: true,
      })),
    },
    bossAttempt: {
      updateMany: jest.fn(async () => ({ count: 0 })),
      findFirst: jest.fn(async ({ where }: { where: { status?: string } }) =>
        where.status === "active"
          ? {
              id: "ba-1",
              questionIds: ["q-vt-1"],
              expiresAt: new Date(Date.now() + 600000),
              status: "active",
            }
          : null
      ),
      create: jest.fn(async () => ({
        id: "ba-1",
        questionIds: ["q-vt-1"],
        expiresAt: new Date(Date.now() + 600000),
        status: "active",
      })),
      update: jest.fn(async () => ({})),
      count: jest.fn(async () => 1),
    },
    leaderboardSnapshot: { upsert: jest.fn(async () => ({})) },
    mistakeNotebook: { create: jest.fn(async () => ({ id: "m-1", createdAt: new Date() })) },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleRef.createNestApplication<NestFastifyApplication>(
      new FastifyAdapter()
    );
    app.setGlobalPrefix("api");
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("authenticates, submits a practice answer, and completes a boss battle", async () => {
    const signup = await request(app.getHttpServer())
      .post("/api/auth/signup")
      .send({
        email: "newcoder@flutterarena.dev",
        password: "Password123!",
        name: "New Coder",
      })
      .expect(201);

    const token = signup.body.accessToken as string;
    expect(token).toBeTruthy();

    const practice = await request(app.getHttpServer())
      .post("/api/practice/submit")
      .set("Authorization", `Bearer ${token}`)
      .send({
        questionId: "q-vt-1",
        topicId: "dart-variables-types",
        submittedAnswer: "const",
        selectedIndex: 2,
      })
      .expect(201);

    expect(practice.body.isCorrect).toBe(true);
    expect(practice.body.xpEarned).toBe(20);

    const boss = await request(app.getHttpServer())
      .post("/api/boss/boss-dart-guardian/submit")
      .set("Authorization", `Bearer ${token}`)
      .send({
        answers: {
          "q-vt-1": {
            questionId: "q-vt-1",
            topicId: "dart-variables-types",
            submittedAnswer: "const",
            selectedIndex: 2,
          },
        },
      })
      .expect(201);

    expect(boss.body.passed).toBe(true);
    expect(boss.body.scorePercent).toBe(100);

    // Health & RBAC check: student cannot access admin endpoint
    await request(app.getHttpServer()).get("/api/health").expect(200);
    await request(app.getHttpServer())
      .get("/api/admin/questions")
      .set("Authorization", `Bearer ${token}`)
      .expect(403);
  });
});
