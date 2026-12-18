import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { LeaderboardService } from "./leaderboard.service";

@ApiTags("leaderboard")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("leaderboard")
export class LeaderboardController {
  constructor(private leaderboard: LeaderboardService) {}

  @Get()
  @ApiQuery({
    name: "scope",
    enum: ["global", "weekly", "friends", "topic"],
    required: false,
  })
  getLeaderboard(
    @CurrentUser() user: AuthUserPayload,
    @Query("scope") scope: "global" | "weekly" | "friends" | "topic" = "global"
  ) {
    return this.leaderboard.getLeaderboard(user.userId, scope);
  }

  @Get("weights")
  getWeights() {
    return this.leaderboard.getWeightsConfig();
  }
}
