import "server-only";

import { redirect } from "next/navigation";

import { PERMISSIONS, type PermissionKey } from "@/config/permissions";
import { getLocalizedPath, type Locale } from "@/i18n/config";
import { requirePermission } from "@/server/authorization/access";
import { hasPermission, type UserAccess } from "@/server/authorization/permissions";

/**
 * Admin pages need the Super Admin portal permission and the module
 * permission. Some module permissions (for example scheduling.read) are also
 * held by teachers and students for their own records, so the module
 * permission alone must never open an academy-wide admin page.
 */
export async function requireAdminPermission(
  locale: Locale,
  permission: PermissionKey,
  requestedPath: string
): Promise<UserAccess> {
  const access = await requirePermission(locale, PERMISSIONS.PORTAL_ADMIN_VIEW, requestedPath);
  if (!hasPermission(access, permission)) redirect(getLocalizedPath(locale, "/unauthorized"));
  return access;
}
