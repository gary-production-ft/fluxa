import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ComplianceService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService
  ) {}

  encryptPii(plaintext: string): string {
    const rawKey =
      this.config.get<string>("PII_ENCRYPTION_KEY") ??
      "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const key = Buffer.from(rawKey.slice(0, 64), "hex");
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString("hex")}:${tag.toString("hex")}:${enc.toString("hex")}`;
  }

  async recordConsent(userId: string, consentType: string, granted: boolean) {
    return this.prisma.consentRecord.upsert({
      where: { userId_consentType: { userId, consentType } },
      update: { granted },
      create: { userId, consentType, granted },
    });
  }

  async exportUserData(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        onboardingProfile: true,
        streak: true,
        topicMasteries: true,
        xpEvents: { orderBy: { createdAt: "desc" }, take: 200 },
        userBadges: true,
        mistakes: true,
        certificates: true,
        consents: true,
      },
    });

    const { passwordHash: _omit, ...safeUser } = user;
    void _omit;

    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: "GDPR_EXPORT",
        targetType: "User",
        targetId: userId,
      },
    });

    return {
      exportedAt: new Date().toISOString(),
      user: safeUser,
    };
  }

  async deleteAccount(userId: string) {
    await this.prisma.auditLog.create({
      data: {
        actorId: userId,
        action: "ACCOUNT_DELETION",
        targetType: "User",
        targetId: userId,
      },
    });
    await this.prisma.user.delete({ where: { id: userId } });
    return { deleted: true };
  }
}
