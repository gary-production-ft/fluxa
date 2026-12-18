import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import * as crypto from "node:crypto";
import { computeLevelAndRank } from "../domain/mastery.engine";
import { PrismaService } from "../prisma/prisma.service";
import { LocalEmailProvider } from "../providers/providers";
import { LoginDto, OnboardingDto, SignUpDto } from "./auth.dto";
import { checkPasswordPolicy } from "./password-policy";
import {
  buildOtpAuthUri,
  generateRecoveryCodes,
  generateTotpSecret,
  verifyTotpCode,
} from "./totp.util";

@Injectable()
export class AuthService {
  private readonly emailProvider = new LocalEmailProvider();

  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService
  ) {}

  private hashRefreshToken(raw: string): string {
    return crypto.createHash("sha256").update(raw).digest("hex");
  }

  private async issueTokens(
    userId: string,
    email: string,
    role: string,
    familyId?: string,
    deviceName = "Fluxa Client",
    accessTtl: "15m" | "30m" = "15m"
  ) {
    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, role },
      {
        secret:
          this.config.get<string>("JWT_ACCESS_SECRET") ??
          "dev-access-secret-change-me",
        expiresIn: accessTtl,
      }
    );

    const rawRefresh = crypto.randomBytes(40).toString("hex");
    const tokenHash = this.hashRefreshToken(rawRefresh);
    const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        familyId: familyId ?? crypto.randomUUID(),
        deviceName,
        expiresAt,
      },
    });

    return { accessToken, refreshToken: rawRefresh };
  }

  async signUp(dto: SignUpDto & { isUnder13?: boolean; locale?: string }) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const policy = checkPasswordPolicy(dto.password);
    if (policy.error) {
      throw new BadRequestException(policy.error);
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });
    const parts = dto.name.trim().split(/\s+/);
    const avatarInitials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : dto.name.slice(0, 2).toUpperCase();
    const handleBase = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 12);
    const handle = `@${handleBase || "coder"}_${Math.floor(100 + Math.random() * 900)}`;

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        passwordHash,
        name: dto.name.trim(),
        handle,
        avatarInitials,
        role: "STUDENT",
        locale: dto.locale ?? "en",
        isUnder13: Boolean(dto.isUnder13),
        streak: {
          create: {
            timezone: dto.timezone ?? "UTC",
            freezeCount: 1,
            restDaysPerWeek: 1,
            dailyGoalXp: 50,
          },
        },
      },
    });

    await this.emailProvider.send(
      user.email,
      "Welcome to Fluxa",
      `Verify your email with token: verify-${user.id.slice(0, 8)}`
    );

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    const profile = await this.getUserProfile(user.id);
    return { ...tokens, user: profile };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    if (user.suspended) {
      throw new ForbiddenException(
        "Your account has been suspended. Please contact support."
      );
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new ForbiddenException(
        "Account temporarily locked due to repeated failed attempts. Try again later."
      );
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);
    if (!valid) {
      const nextFails = user.failedLoginCount + 1;
      const backoffMins = nextFails >= 3 ? Math.min(15, Math.pow(2, nextFails - 3)) : 0;
      const lockedUntil =
        backoffMins > 0 ? new Date(Date.now() + backoffMins * 60 * 1000) : null;
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount: nextFails, lockedUntil },
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    if (user.failedLoginCount > 0 || user.lockedUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount: 0, lockedUntil: null },
      });
    }

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    const profile = await this.getUserProfile(user.id);
    return { ...tokens, user: profile };
  }

  async refresh(rawRefresh: string) {
    const tokenHash = this.hashRefreshToken(rawRefresh);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException("Refresh token invalid or expired");
    }

    // Reuse detection: if an already-revoked token is replayed, revoke entire family
    if (stored.revokedAt !== null) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, familyId: stored.familyId },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException(
        "Refresh token reuse detected; session family revoked"
      );
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const tokens = await this.issueTokens(
      stored.user.id,
      stored.user.email,
      stored.user.role,
      stored.familyId
    );
    const profile = await this.getUserProfile(stored.user.id);
    return { ...tokens, user: profile };
  }

  async logout(rawRefresh: string) {
    const tokenHash = this.hashRefreshToken(rawRefresh);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async logoutAll(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async getSessions(userId: string) {
    return this.prisma.refreshToken.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, deviceName: true, createdAt: true, expiresAt: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async requestPasswordReset(email: string) {
    const clean = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: clean },
    });
    if (user && !user.suspended) {
      const code = String(crypto.randomInt(100000, 999999));
      const codeHash = this.hashRefreshToken(code);
      await this.prisma.otpCode.create({
        data: {
          email: `reset:${clean}`,
          codeHash,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });
      await this.emailProvider.send(
        user.email,
        "Fluxa Password Reset Code",
        `Your 6-digit password reset code is: ${code} (expires in 15 minutes)`
      );
    }
    return {
      ok: true,
      message:
        "If an account exists for that email, a 6-digit reset code has been sent.",
    };
  }

  async confirmPasswordReset(email: string, code: string, newPassword: string) {
    const clean = email.trim().toLowerCase();
    const policy = checkPasswordPolicy(newPassword);
    if (policy.error) {
      throw new BadRequestException(policy.error);
    }

    const codeHash = this.hashRefreshToken(code.trim());
    const resetRecord = await this.prisma.otpCode.findFirst({
      where: {
        email: `reset:${clean}`,
        codeHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!resetRecord) {
      throw new UnauthorizedException("Invalid or expired password reset code");
    }

    const user = await this.prisma.user.findUnique({ where: { email: clean } });
    if (!user) {
      throw new UnauthorizedException("Invalid or expired password reset code");
    }

    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
    });

    await this.prisma.$transaction([
      this.prisma.otpCode.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          failedLoginCount: 0,
          lockedUntil: null,
        },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    return { ok: true, message: "Password updated. Please sign in." };
  }

  async updateLocale(userId: string, locale: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { locale },
    });
    return this.getUserProfile(userId);
  }

  async requestOtp(email: string) {
    const clean = email.toLowerCase();
    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = this.hashRefreshToken(code);
    await this.prisma.otpCode.create({
      data: {
        email: clean,
        codeHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
    await this.emailProvider.send(
      clean,
      "Fluxa Magic Login Code",
      `Your one-time login code is: ${code}`
    );
    return { ok: true };
  }

  async verifyOtp(email: string, code: string) {
    const clean = email.toLowerCase();
    const codeHash = this.hashRefreshToken(code.trim());
    const otp = await this.prisma.otpCode.findFirst({
      where: {
        email: clean,
        codeHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
    if (!otp) throw new UnauthorizedException("Invalid or expired code");

    await this.prisma.otpCode.update({
      where: { id: otp.id },
      data: { usedAt: new Date() },
    });

    const user = await this.prisma.user.findUnique({ where: { email: clean } });
    if (!user) throw new UnauthorizedException("Invalid or expired code");
    if (user.suspended) {
      throw new ForbiddenException(
        "Your account has been suspended. Please contact support."
      );
    }

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    const profile = await this.getUserProfile(user.id);
    return { ...tokens, user: profile };
  }

  async mergeGuestProgress(
    userId: string,
    guestXp: number,
    completedTopics: string[]
  ) {
    const safeXp = Math.max(0, Math.min(300, guestXp));
    if (safeXp > 0) {
      await this.prisma.$transaction([
        this.prisma.xpEvent.create({
          data: {
            userId,
            amount: safeXp,
            category: "practice",
            label: "Merged guest first-win progress",
          },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { totalXp: { increment: safeXp } },
        }),
      ]);
    }
    for (const topicId of completedTopics.slice(0, 3)) {
      const lesson = await this.prisma.lesson.findUnique({ where: { topicId } });
      if (lesson) {
        await this.prisma.lessonCompletion.upsert({
          where: { userId_topicId: { userId, topicId } },
          update: {},
          create: { userId, lessonId: lesson.id, topicId },
        });
      }
    }
    return this.getUserProfile(userId);
  }

  async enrollTotp(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const secret = generateTotpSecret();
    const { plain, hashes } = generateRecoveryCodes(10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { totpSecretEnc: secret, recoveryCodeHashes: hashes },
    });
    return {
      secret,
      otpauthUri: buildOtpAuthUri(user.email, secret),
      recoveryCodes: plain,
    };
  }

  async enableTotp(userId: string, code: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!user.totpSecretEnc || !verifyTotpCode(user.totpSecretEnc, code)) {
      throw new UnauthorizedException("Invalid 2FA code");
    }
    await this.prisma.user.update({
      where: { id: userId },
      data: { totpEnabled: true },
    });
    return { totpEnabled: true };
  }

  async adminLogin(email: string, password: string, totpOrRecovery: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (!user || user.role === "STUDENT") {
      throw new UnauthorizedException("Invalid admin credentials");
    }
    if (user.suspended) {
      throw new ForbiddenException("Admin account is suspended");
    }
    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) throw new UnauthorizedException("Invalid admin credentials");

    if (user.totpEnabled && user.totpSecretEnc) {
      const okTotp = verifyTotpCode(user.totpSecretEnc, totpOrRecovery);
      if (!okTotp) {
        const recHash = this.hashRefreshToken(totpOrRecovery.trim().toUpperCase());
        const idx = user.recoveryCodeHashes.indexOf(recHash);
        if (idx === -1) {
          throw new UnauthorizedException("Invalid 2FA or recovery code");
        }
        const nextHashes = [...user.recoveryCodeHashes];
        nextHashes.splice(idx, 1);
        await this.prisma.user.update({
          where: { id: user.id },
          data: { recoveryCodeHashes: nextHashes },
        });
      }
    }

    const tokens = await this.issueTokens(
      user.id,
      user.email,
      user.role,
      undefined,
      "Fluxa Admin Web",
      "30m"
    );
    const profile = await this.getUserProfile(user.id);
    return { ...tokens, user: profile };
  }

  async updateAvatar(userId: string, avatarId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarId },
    });
    return this.getUserProfile(userId);
  }

  async completeOnboarding(userId: string, dto: OnboardingDto) {
    const startingDifficulty =
      dto.assessmentScore >= 2 || dto.experienceLevel === "flutter_intermediate"
        ? "medium"
        : "easy";

    await this.prisma.onboardingProfile.upsert({
      where: { userId },
      update: {
        experienceLevel: dto.experienceLevel,
        learningGoal: dto.learningGoal,
        startingDifficulty,
        assessmentScore: dto.assessmentScore,
      },
      create: {
        userId,
        experienceLevel: dto.experienceLevel,
        learningGoal: dto.learningGoal,
        startingDifficulty,
        assessmentScore: dto.assessmentScore,
      },
    });

    if (dto.assessmentScore >= 2) {
      await this.prisma.$transaction([
        this.prisma.xpEvent.create({
          data: {
            userId,
            amount: 100,
            category: "practice",
            label: "Completed Skill Assessment",
          },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { totalXp: { increment: 100 } },
        }),
      ]);
    }

    return this.getUserProfile(userId);
  }

  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        onboardingProfile: true,
        streak: true,
        lessonCompletions: true,
        topicMasteries: true,
        userBadges: true,
        certificates: true,
      },
    });

    const curve = computeLevelAndRank(user.totalXp);
    const avgMastery =
      user.topicMasteries.length === 0
        ? 0
        : Math.round(
            user.topicMasteries.reduce((s, m) => s + m.masteryPercent, 0) /
              Math.max(4, user.topicMasteries.length)
          );

    return {
      id: user.id,
      name: user.name,
      handle: user.handle,
      email: user.email,
      avatarInitials: user.avatarInitials,
      role: user.role,
      locale: user.locale,
      level: curve.level,
      xp: curve.xpInLevel,
      xpToNextLevel: curve.xpToNextLevel,
      rankTitle: curve.rankTitle,
      streakDays: user.streak?.currentDays ?? 0,
      masteryPercent: avgMastery,
      experienceLevel:
        user.onboardingProfile?.experienceLevel ?? "some_programming",
      learningGoal: user.onboardingProfile?.learningGoal ?? "build_apps",
      onboardingCompleted: Boolean(user.onboardingProfile),
      completedLessons: user.lessonCompletions.map((l) => l.topicId),
      masteredTopics: user.topicMasteries
        .filter((m) => m.status === "mastered")
        .map((m) => m.topicId),
      unlockedBadges: user.userBadges.map((b) => b.badgeId),
      certificates: user.certificates.map((c) => ({
        id: c.id,
        title: c.title,
        issuedAt: c.issuedAt.toISOString().slice(0, 10),
        levelNumber: c.levelNumber,
        verificationCode: c.verificationCode,
      })),
    };
  }
}
