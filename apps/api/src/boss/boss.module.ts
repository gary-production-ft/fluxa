import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { LearningModule } from "../learning/learning.module";
import { BossController } from "./boss.controller";
import { BossService } from "./boss.service";

@Module({
  imports: [AuthModule, LearningModule],
  controllers: [BossController],
  providers: [BossService],
})
export class BossModule {}
