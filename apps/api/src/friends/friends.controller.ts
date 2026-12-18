import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
  AuthUserPayload,
  CurrentUser,
} from "../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { FriendsService } from "./friends.service";

@ApiTags("friends")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("friends")
export class FriendsController {
  constructor(private friends: FriendsService) {}

  @Get()
  list(@CurrentUser() user: AuthUserPayload) {
    return this.friends.listFriends(user.userId);
  }

  @Post("invite")
  invite(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { handle: string }
  ) {
    return this.friends.sendInvite(user.userId, body.handle);
  }

  @Post(":id/accept")
  accept(@CurrentUser() user: AuthUserPayload, @Param("id") id: string) {
    return this.friends.acceptInvite(user.userId, id);
  }
}
