import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { LearningService, SubmitAnswerRequest } from "./learning.service";

@ApiTags("learning")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class LearningController {
  constructor(private learning: LearningService) {}

  @Get("roadmap")
  getRoadmap(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getRoadmap(user.userId);
  }

  @Get("topics/:topicId")
  getTopic(
    @CurrentUser() user: AuthUserPayload,
    @Param("topicId") topicId: string
  ) {
    return this.learning.getTopic(user.userId, topicId);
  }

  @Get("topics/:topicId/lesson")
  getLesson(@Param("topicId") topicId: string) {
    return this.learning.getLesson(topicId);
  }

  @Post("topics/:topicId/lesson/complete")
  completeLesson(
    @CurrentUser() user: AuthUserPayload,
    @Param("topicId") topicId: string
  ) {
    return this.learning.completeLesson(user.userId, topicId);
  }

  @Get("topics/:topicId/questions")
  getQuestions(
    @CurrentUser() user: AuthUserPayload,
    @Param("topicId") topicId: string
  ) {
    return this.learning.getQuestionsForTopic(user.userId, topicId);
  }

  @Post("practice/submit")
  submitAnswer(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: SubmitAnswerRequest
  ) {
    return this.learning.submitAnswer(user.userId, body);
  }

  @Get("mistakes")
  getMistakes(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getMistakes(user.userId);
  }

  @Post("mistakes/:id/resolve")
  resolveMistake(
    @CurrentUser() user: AuthUserPayload,
    @Param("id") id: string
  ) {
    return this.learning.resolveMistake(user.userId, id);
  }

  @Get("revisions/due")
  getRevisions(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getRevisionQueue(user.userId);
  }

  @Get("weaknesses")
  getWeaknesses(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getWeaknesses(user.userId);
  }

  @Get("topics/:topicId/generated-question")
  getGeneratedQuestion(@Param("topicId") topicId: string) {
    const seed = Math.floor(Date.now() / 10000);
    return this.learning.generateDeterministicQuestion(topicId, seed);
  }

  @Get("missions")
  getMissions(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getDailyMissions(user.userId);
  }

  @Get("activity")
  getActivity(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getRecentActivity(user.userId);
  }

  @Get("badges")
  getBadges(@CurrentUser() user: AuthUserPayload) {
    return this.learning.getBadges(user.userId);
  }
}
