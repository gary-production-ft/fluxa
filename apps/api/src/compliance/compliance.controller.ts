import { Body, Controller, Delete, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { ComplianceService } from "./compliance.service";

@ApiTags("compliance")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("compliance")
export class ComplianceController {
  constructor(private compliance: ComplianceService) {}

  @Post("consent")
  recordConsent(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { consentType: string; granted: boolean }
  ) {
    return this.compliance.recordConsent(
      user.userId,
      body.consentType,
      Boolean(body.granted)
    );
  }

  @Get("export")
  exportData(@CurrentUser() user: AuthUserPayload) {
    return this.compliance.exportUserData(user.userId);
  }

  @Delete("account")
  deleteAccount(@CurrentUser() user: AuthUserPayload) {
    return this.compliance.deleteAccount(user.userId);
  }
}
