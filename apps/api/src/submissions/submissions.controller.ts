import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { SubmissionsService } from "./submissions.service";

@ApiTags("playground")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("playground")
export class SubmissionsController {
  constructor(private submissions: SubmissionsService) {}

  @Get("challenges")
  getChallenges() {
    return this.submissions.getChallenges();
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post("submit")
  submitCode(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { challengeId: string; code: string }
  ) {
    return this.submissions.submitCode(user.userId, body.challengeId, body.code);
  }

  @Get("submissions/:id")
  pollResult(
    @CurrentUser() user: AuthUserPayload,
    @Param("id") id: string
  ) {
    return this.submissions.getSubmissionResult(user.userId, id);
  }
}
