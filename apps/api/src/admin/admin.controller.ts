import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Roles } from "../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { AdminService } from "./admin.service";

@ApiTags("admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("ADMIN")
@Controller("admin")
export class AdminController {
  constructor(private admin: AdminService) {}

  @Get("levels")
  listLevels() {
    return this.admin.listLevels();
  }

  @Post("levels")
  upsertLevel(@Body() body: Parameters<AdminService["upsertLevel"]>[0]) {
    return this.admin.upsertLevel(body);
  }

  @Post("chapters")
  upsertChapter(@Body() body: Parameters<AdminService["upsertChapter"]>[0]) {
    return this.admin.upsertChapter(body);
  }

  @Post("topics")
  upsertTopic(@Body() body: Parameters<AdminService["upsertTopic"]>[0]) {
    return this.admin.upsertTopic(body);
  }

  @Get("lessons")
  listLessons() {
    return this.admin.listLessons();
  }

  @Post("lessons")
  upsertLesson(@Body() body: Parameters<AdminService["upsertLesson"]>[0]) {
    return this.admin.upsertLesson(body);
  }

  @Get("questions")
  listQuestions() {
    return this.admin.listQuestions();
  }

  @Post("questions")
  upsertQuestion(@Body() body: unknown) {
    return this.admin.upsertQuestion(body);
  }

  @Patch("questions/:id/publish")
  publishQuestion(
    @Param("id") id: string,
    @Body() body: { published: boolean }
  ) {
    return this.admin.setQuestionPublished(id, Boolean(body.published));
  }

  @Post("questions/bulk-import")
  bulkImport(@Body() body: { questions: unknown[] }) {
    return this.admin.bulkImportQuestions(body.questions ?? []);
  }
}
