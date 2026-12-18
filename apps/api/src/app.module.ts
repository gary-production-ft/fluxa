import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { BossModule } from "./boss/boss.module";
import { CertificatesModule } from "./certificates/certificates.module";
import { ComplianceModule } from "./compliance/compliance.module";
import { FriendsModule } from "./friends/friends.module";
import { LeaderboardModule } from "./leaderboard/leaderboard.module";
import { LearningModule } from "./learning/learning.module";
import { ObservabilityModule } from "./observability/observability.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RedisModule } from "./redis/redis.module";
import { SubmissionsModule } from "./submissions/submissions.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 180 }]),
    PrismaModule,
    RedisModule,
    ObservabilityModule,
    AuthModule,
    LearningModule,
    BossModule,
    LeaderboardModule,
    SubmissionsModule,
    AdminModule,
    ComplianceModule,
    FriendsModule,
    CertificatesModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
