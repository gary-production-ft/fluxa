import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface AuthUserPayload {
  userId: string;
  email: string;
  role: "STUDENT" | "ADMIN";
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUserPayload => {
    const req = ctx.switchToHttp().getRequest();
    return req.user as AuthUserPayload;
  }
);
