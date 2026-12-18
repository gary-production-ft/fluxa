export type AppRole =
  | "STUDENT"
  | "ADMIN"
  | "SUPER_ADMIN"
  | "CONTENT_ADMIN"
  | "MODERATOR"
  | "SUPPORT"
  | "ANALYST";

export type AdminPermission =
  | "content:read"
  | "content:write"
  | "content:publish"
  | "boss:write"
  | "users:read"
  | "users:write"
  | "users:xp_adjust"
  | "moderation:write"
  | "config:write"
  | "analytics:read"
  | "audit:read"
  | "announcements:write"
  | "flags:write";

export const ROLE_PERMISSIONS: Record<AppRole, AdminPermission[]> = {
  STUDENT: [],
  ADMIN: [
    "content:read",
    "content:write",
    "content:publish",
    "boss:write",
    "users:read",
    "users:write",
    "users:xp_adjust",
    "moderation:write",
    "config:write",
    "analytics:read",
    "audit:read",
    "announcements:write",
    "flags:write",
  ],
  SUPER_ADMIN: [
    "content:read",
    "content:write",
    "content:publish",
    "boss:write",
    "users:read",
    "users:write",
    "users:xp_adjust",
    "moderation:write",
    "config:write",
    "analytics:read",
    "audit:read",
    "announcements:write",
    "flags:write",
  ],
  CONTENT_ADMIN: [
    "content:read",
    "content:write",
    "content:publish",
    "boss:write",
  ],
  MODERATOR: ["users:read", "moderation:write", "audit:read"],
  SUPPORT: ["users:read", "users:write", "users:xp_adjust", "audit:read"],
  ANALYST: ["content:read", "analytics:read", "audit:read"],
};

export function hasPermission(
  role: string | undefined,
  permission: AdminPermission
): boolean {
  if (!role) return false;
  const perms = ROLE_PERMISSIONS[role as AppRole];
  return Array.isArray(perms) && perms.includes(permission);
}
