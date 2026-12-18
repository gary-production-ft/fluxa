import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { SubmitAnswerRequest } from "../learning/learning.service";
import { BossService } from "./boss.service";

@ApiTags("boss")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("boss")
export class BossController {
  constructor(private boss: BossService) {}

  @Get(":battleId")
  startOrResume(
    @CurrentUser() user: AuthUserPayload,
    @Param("battleId") battleId: string
  ) {
    return this.boss.getOrStartBossBattle(user.userId, battleId);
  }

  @Post(":battleId/submit")
  submit(
    @CurrentUser() user: AuthUserPayload,
    @Param("battleId") battleId: string,
    @Body() body: { answers: Record<string, SubmitAnswerRequest> }
  ) {
    return this.boss.submitBossBattle(
      user.userId,
      battleId,
      body.answers ?? {}
    );
  }
}
