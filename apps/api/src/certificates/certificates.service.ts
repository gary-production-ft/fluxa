import { Injectable, NotFoundException } from "@nestjs/common";
import * as crypto from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CertificatesService {
  constructor(private prisma: PrismaService) {}

  async issueCertificate(userId: string, levelNumber: number, title: string) {
    const verificationCode = `FA-${levelNumber}-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
    return this.prisma.certificate.upsert({
      where: { userId_levelNumber: { userId, levelNumber } },
      update: {},
      create: { userId, levelNumber, title, verificationCode },
    });
  }

  async verifyByCode(code: string) {
    const cert = await this.prisma.certificate.findUnique({
      where: { verificationCode: code },
      include: { user: { select: { name: true, handle: true } } },
    });
    if (!cert) throw new NotFoundException("Certificate not found");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="#080B16"/>
  <rect x="24" y="24" width="752" height="452" rx="20" fill="#11172A" stroke="#8B5CF6" stroke-width="3"/>
  <text x="400" y="90" text-anchor="middle" fill="#22D3EE" font-family="sans-serif" font-size="20" font-weight="bold">FLUTTER ARENA — VERIFIED CERTIFICATE</text>
  <text x="400" y="190" text-anchor="middle" fill="#F8FAFC" font-family="sans-serif" font-size="36" font-weight="bold">${cert.user.name}</text>
  <text x="400" y="250" text-anchor="middle" fill="#FBBF24" font-family="sans-serif" font-size="24">${cert.title}</text>
  <text x="400" y="340" text-anchor="middle" fill="#94A3B8" font-family="monospace" font-size="16">Verification Code: ${cert.verificationCode}</text>
  <text x="400" y="375" text-anchor="middle" fill="#34D399" font-family="monospace" font-size="14">Issued: ${cert.issuedAt.toISOString().slice(0, 10)}</text>
</svg>`;

    return {
      valid: true,
      verificationCode: cert.verificationCode,
      recipientName: cert.user.name,
      recipientHandle: cert.user.handle,
      title: cert.title,
      levelNumber: cert.levelNumber,
      issuedAt: cert.issuedAt.toISOString().slice(0, 10),
      svg,
    };
  }
}
