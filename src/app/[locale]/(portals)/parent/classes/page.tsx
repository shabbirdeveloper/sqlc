import { notFound } from "next/navigation";

import { MyClassesView } from "@/components/portal/academics/my-academics";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { requirePermission } from "@/server/authorization/access";
import { getMyClassesData } from "@/server/repositories/my-academics-repository";

function validTimeZone(value: string | null | undefined): string {
  if (!value) return "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value;
  } catch {
    return "UTC";
  }
}

export default async function ParentClassesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const access = await requirePermission(locale, PERMISSIONS.PORTAL_PARENT_VIEW, `/${locale}/parent/classes`);
  const data = await getMyClassesData();

  return (
    <MyClassesView
      locale={locale}
      role="parent"
      ready={data.ready}
      sessions={data.sessions.filter((session) => session.viewer_role === "parent")}
      enrollments={data.enrollments.filter((enrollment) => enrollment.viewer_role === "parent")}
      timeZone={validTimeZone(access.timeZone)}
      now={data.now}
    />
  );
}
