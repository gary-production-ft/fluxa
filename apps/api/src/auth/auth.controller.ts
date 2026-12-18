import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import {
  ConfirmPasswordResetDto,
  LoginDto,
  OnboardingDto,
  RefreshDto,
  SignUpDto,
} from "./auth.dto";
import { AuthService } from "./auth.service";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("signup")
  signUp(@Body() dto: SignUpDto) {
    return this.auth.signUp(dto);
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post("refresh")
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  @Post("logout")
  logout(@Body() dto: RefreshDto) {
    return this.auth.logout(dto.refreshToken);
  }

  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @Post("password-reset")
  passwordReset(@Body() body: { email: string }) {
    return this.auth.requestPasswordReset(body.email);
  }

  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @Post("password-reset/confirm")
  confirmPasswordReset(@Body() dto: ConfirmPasswordResetDto) {
    return this.auth.confirmPasswordReset(dto.email, dto.code, dto.newPassword);
  }

  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @Post("otp/request")
  requestOtp(@Body() body: { email: string }) {
    return this.auth.requestOtp(body.email);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("otp/verify")
  verifyOtp(@Body() body: { email: string; code: string }) {
    return this.auth.verifyOtp(body.email, body.code);
  }

  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("admin/login")
  adminLogin(
    @Body() body: { email: string; password: string; code: string }
  ) {
    return this.auth.adminLogin(body.email, body.password, body.code ?? "");
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("2fa/enroll")
  enrollTotp(@CurrentUser() user: AuthUserPayload) {
    return this.auth.enrollTotp(user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("2fa/enable")
  enableTotp(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { code: string }
  ) {
    return this.auth.enableTotp(user.userId, body.code);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("guest-merge")
  mergeGuest(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { guestXp: number; completedTopics: string[] }
  ) {
    return this.auth.mergeGuestProgress(
      user.userId,
      body.guestXp ?? 0,
      body.completedTopics ?? []
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch("avatar")
  updateAvatar(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { avatarId: string }
  ) {
    return this.auth.updateAvatar(user.userId, body.avatarId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("logout-all")
  logoutAll(@CurrentUser() user: AuthUserPayload) {
    return this.auth.logoutAll(user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("sessions")
  sessions(@CurrentUser() user: AuthUserPayload) {
    return this.auth.getSessions(user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@CurrentUser() user: AuthUserPayload) {
    return this.auth.getUserProfile(user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch("locale")
  updateLocale(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { locale: string }
  ) {
    return this.auth.updateLocale(user.userId, body.locale);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("onboarding")
  onboarding(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: OnboardingDto
  ) {
    return this.auth.completeOnboarding(user.userId, dto);
  }
}
