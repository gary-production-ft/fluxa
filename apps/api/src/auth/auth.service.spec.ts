import { ForbiddenException, UnauthorizedException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import type { JwtService } from "@nestjs/jwt";
import { hasPermission, ROLE_PERMISSIONS } from "../common/rbac/rbac";
import type { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "./auth.service";
import { checkPasswordPolicy } from "./password-policy";
import {
  buildOtpAuthUri,
  generateRecoveryCodes,
  generateTotpCode,
  generateTotpSecret,
  verifyTotpCode,
} from "./totp.util";

describe("Auth Hardening, TOTP 2FA & 5-Role RBAC", () => {
  it("rejects common breached passwords and scores strong passwords", () => {
    const weak = checkPasswordPolicy("password123");
    expect(weak.breached).toBe(true);
    expect(weak.error).toBeTruthy();

    const strong = checkPasswordPolicy("FluxaArena#2026!");
    expect(strong.breached).toBe(false);
    expect(strong.score).toBe(4);
    expect(strong.error).toBeUndefined();
  });

  it("generates and verifies RFC-6238 TOTP codes and 10 recovery codes", () => {
    const secret = generateTotpSecret();
    const code = generateTotpCode(secret);
    expect(verifyTotpCode(secret, code)).toBe(true);
    expect(verifyTotpCode(secret, "000000")).toBe(false);
    expect(buildOtpAuthUri("admin@fluxa.dev", secret)).toContain("otpauth://totp/");

    const recovery = generateRecoveryCodes(10);
    expect(recovery.plain).toHaveLength(10);
    expect(recovery.hashes).toHaveLength(10);
  });

  it("enforces strict 5-role RBAC permission matrix", () => {
    expect(hasPermission("STUDENT", "content:read")).toBe(false);
    expect(hasPermission("CONTENT_ADMIN", "content:publish")).toBe(true);
    expect(hasPermission("CONTENT_ADMIN", "users:xp_adjust")).toBe(false);
    expect(hasPermission("MODERATOR", "moderation:write")).toBe(true);
    expect(hasPermission("MODERATOR", "content:publish")).toBe(false);
    expect(hasPermission("SUPPORT", "users:xp_adjust")).toBe(true);
    expect(hasPermission("SUPPORT", "config:write")).toBe(false);
    expect(hasPermission("ANALYST", "analytics:read")).toBe(true);
    expect(hasPermission("ANALYST", "users:write")).toBe(false);
    expect(ROLE_PERMISSIONS.SUPER_ADMIN.length).toBeGreaterThanOrEqual(12);
  });

  it("blocks suspended users on login and rejects invalid password reset codes", async () => {
    const mockPrisma = {
      user: {
        findUnique: jest.fn(async () => ({
          id: "u-susp",
          email: "susp@fluxa.dev",
          suspended: true,
        })),
      },
      otpCode: {
        findFirst: jest.fn(async () => null),
      },
    } as unknown as PrismaService;

    const svc = new AuthService(
      mockPrisma,
      {} as JwtService,
      { get: () => "test-secret" } as unknown as ConfigService
    );

    await expect(
      svc.login({ email: "susp@fluxa.dev", password: "FluxaPass123!" })
    ).rejects.toThrow(ForbiddenException);

    await expect(
      svc.confirmPasswordReset("aria@fluxa.dev", "000000", "FluxaArena#2026!")
    ).rejects.toThrow(UnauthorizedException);
  });
});
