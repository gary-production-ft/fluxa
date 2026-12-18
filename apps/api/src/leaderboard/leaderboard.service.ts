import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class LeaderboardService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService
  ) {}

  async getLeaderboard(
    currentUserId: string,
    scope: "global" | "weekly" | "friends" | "topic"
  ) {
    const snapshots = await this.prisma.leaderboardSnapshot.findMany({
      where: { scope: "global" },
      include: {
        user: {
          include: { streak: true },
        },
      },
      orderBy: { compositeScore: "desc" },
      take: 50,
    });

    let rows = snapshots.map((s) => ({
      userId: s.userId,
      name: s.user.name,
      handle: s.user.handle,
      avatarInitials: s.user.avatarInitials,
      level: s.user.level,
      rankTitle: s.user.rankTitle,
      xp: s.compositeScore || s.user.totalXp,
      streakDays: s.user.streak?.currentDays ?? 0,
      isCurrentUser: s.userId === currentUserId,
    }));

    if (scope === "weekly") {
      rows = rows.map((r) => ({ ...r, xp: Math.round(r.xp * 0.35) }));
    } else if (scope === "friends") {
      rows = rows.filter((r, i) => r.isCurrentUser || i < 4);
    } else if (scope === "topic") {
      rows = [...rows].sort((a, b) => b.streakDays - a.streakDays);
    }

    return rows.map((r, idx) => ({
      rank: idx + 1,
      ...r,
    }));
  }

  getWeightsConfig() {
    return {
      correctness: Number(this.config.get("SCORE_WEIGHT_CORRECTNESS") ?? 0.35),
      difficulty: Number(this.config.get("SCORE_WEIGHT_DIFFICULTY") ?? 0.25),
      consistency: Number(this.config.get("SCORE_WEIGHT_CONSISTENCY") ?? 0.2),
      practical: Number(this.config.get("SCORE_WEIGHT_PRACTICAL") ?? 0.2),
    };
  }
}
