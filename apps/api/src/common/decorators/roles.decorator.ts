import { SetMetadata } from "@nestjs/common";
import type { AdminPermission, AppRole } from "../rbac/rbac";

export const ROLES_KEY = "roles";
export const PERMISSIONS_KEY = "permissions";

export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);

export const RequirePermission = (...permissions: AdminPermission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
