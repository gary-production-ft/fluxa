import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PERMISSIONS_KEY, ROLES_KEY } from "../decorators/roles.decorator";
import { AdminPermission, hasPermission } from "../rbac/rbac";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPerms = this.reflector.getAllAndOverride<AdminPermission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()]
    );
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    const req = context.switchToHttp().getRequest();
    const user = req.user as { role?: string } | undefined;

    if (requiredPerms && requiredPerms.length > 0) {
      const ok = requiredPerms.every((p) => hasPermission(user?.role, p));
      if (!ok) {
        throw new ForbiddenException("Missing required admin permission");
      }
      return true;
    }

    if (!requiredRoles || requiredRoles.length === 0) return true;

    if (!user?.role || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException("Insufficient role permissions");
    }
    return true;
  }
}
