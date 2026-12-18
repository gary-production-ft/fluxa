import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { RequirePermission } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { AdminService } from "./admin.service";

@ApiTags("admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("admin")
export class AdminController {
  constructor(private admin: AdminService) {}

  @RequirePermission("content:read")
  @Get("levels")
  listLevels() {
    return this.admin.listLevels();
  }

  @RequirePermission("content:write")
  @Post("levels")
  upsertLevel(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: Parameters<AdminService["upsertLevel"]>[1]
  ) {
    return this.admin.upsertLevel(user.userId, body);
  }

  @RequirePermission("content:write")
  @Post("chapters")
  upsertChapter(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: Parameters<AdminService["upsertChapter"]>[1]
  ) {
    return this.admin.upsertChapter(user.userId, body);
  }

  @RequirePermission("content:write")
  @Post("topics")
  upsertTopic(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: Parameters<AdminService["upsertTopic"]>[1]
  ) {
    return this.admin.upsertTopic(user.userId, body);
  }

  @RequirePermission("content:read")
  @Get("lessons")
  listLessons() {
    return this.admin.listLessons();
  }

  @RequirePermission("content:write")
  @Post("lessons")
  upsertLesson(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: Parameters<AdminService["upsertLesson"]>[1]
  ) {
    return this.admin.upsertLesson(user.userId, body);
  }

  @RequirePermission("content:read")
  @Get("questions")
  listQuestions() {
    return this.admin.listQuestions();
  }

  @RequirePermission("content:write")
  @Post("questions")
  upsertQuestion(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: unknown
  ) {
    return this.admin.upsertQuestion(user.userId, body);
  }

  @RequirePermission("content:publish")
  @Patch("questions/:id/publish")
  publishQuestion(
    @CurrentUser() user: AuthUserPayload,
    @Param("id") id: string,
    @Body() body: { published: boolean }
  ) {
    return this.admin.setQuestionPublished(
      user.userId,
      id,
      Boolean(body.published)
    );
  }

  @RequirePermission("content:write")
  @Post("questions/bulk-import")
  bulkImport(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { questions: unknown[] }
  ) {
    return this.admin.bulkImportQuestions(user.userId, body.questions ?? []);
  }

  @RequirePermission("users:read")
  @Get("users")
  listUsers(
    @Query("q") q = "",
    @Query("role") role = "",
    @Query("status") status = "",
    @Query("page") page = "1",
    @Query("limit") limit = "25"
  ) {
    return this.admin.listUsers({
      q,
      role,
      status,
      page: Number(page) || 1,
      limit: Number(limit) || 25,
    });
  }

  @RequirePermission("users:write")
  @Patch("users/:id/role")
  updateUserRole(
    @CurrentUser() user: AuthUserPayload,
    @Param("id") id: string,
    @Body() body: { role: string }
  ) {
    return this.admin.updateUserRole(user.userId, id, body.role);
  }

  @RequirePermission("users:xp_adjust")
  @Post("users/:id/xp")
  adjustXp(
    @CurrentUser() user: AuthUserPayload,
    @Param("id") id: string,
    @Body() body: { delta: number; reason: string }
  ) {
    return this.admin.adjustUserXp(user.userId, id, body.delta, body.reason);
  }

  @RequirePermission("users:write")
  @Patch("users/:id/suspend")
  suspendUser(
    @CurrentUser() user: AuthUserPayload,
    @Param("id") id: string,
    @Body() body: { suspended: boolean }
  ) {
    return this.admin.setUserSuspended(
      user.userId,
      id,
      Boolean(body.suspended)
    );
  }

  @RequirePermission("analytics:read")
  @Get("analytics/overview")
  analyticsOverview() {
    return this.admin.getAnalyticsOverview();
  }

  @RequirePermission("config:write")
  @Get("config/gamification")
  getConfig() {
    return this.admin.getGamificationConfig();
  }

  @RequirePermission("config:write")
  @Post("config/gamification")
  updateConfig(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: Parameters<AdminService["updateGamificationConfig"]>[1]
  ) {
    return this.admin.updateGamificationConfig(user.userId, body);
  }

  @RequirePermission("flags:write")
  @Get("flags")
  listFlags() {
    return this.admin.listFeatureFlags();
  }

  @RequirePermission("flags:write")
  @Post("flags")
  upsertFlag(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { key: string; enabled: boolean; description?: string }
  ) {
    return this.admin.upsertFeatureFlag(
      user.userId,
      body.key,
      Boolean(body.enabled),
      body.description
    );
  }

  @RequirePermission("announcements:write")
  @Post("announcements")
  createAnnouncement(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { title: string; body: string }
  ) {
    return this.admin.createAnnouncement(user.userId, body.title, body.body);
  }

  @RequirePermission("moderation:write")
  @Delete("moderation/leaderboard/:userId")
  removeLeaderboard(
    @CurrentUser() user: AuthUserPayload,
    @Param("userId") userId: string
  ) {
    return this.admin.removeLeaderboardEntry(user.userId, userId);
  }

  @RequirePermission("audit:read")
  @Get("audit-logs")
  listAuditLogs(@Query("action") action = "", @Query("limit") limit = "100") {
    return this.admin.listAuditLogs(action, Number(limit) || 100);
  }
}
