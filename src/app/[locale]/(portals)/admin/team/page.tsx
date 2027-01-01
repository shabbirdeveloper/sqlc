import { notFound } from "next/navigation";

import { TeamAdmin } from "@/components/portal/team-admin";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { requirePermission } from "@/server/authorization/access";
import { getAdminTeamProfiles } from "@/server/repositories/team-repository";

export default async function AdminTeamPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requirePermission(locale, PERMISSIONS.STAFF_MANAGE, `/${locale}/admin/team`);
  const profiles = await getAdminTeamProfiles();
  return <TeamAdmin profiles={profiles} />;
}
