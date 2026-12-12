import { notFound } from "next/navigation";
import { CalendarDaysIcon } from "lucide-react";

import { AdminPageHeader, MigrationNotice } from "@/components/portal/academics/admin-ui";
import { ClassesAdmin } from "@/components/portal/academics/classes-admin";
import { PERMISSIONS } from "@/config/permissions";
import { zonedLocalToUtc } from "@/features/academics/schemas";
import { isLocale } from "@/i18n/config";
import { requireAdminPermission } from "@/server/authorization/admin-access";
import { getAcademySettings, getAdminClassesData } from "@/server/repositories/academics-repository";

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Monday of the week that contains `now`, as a date in the given zone. */
function currentWeekStart(timeZone: string, now: Date): string {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  return addDays(today, -((weekday + 6) % 7));
}

export default async function AdminClassesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ week?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const access = await requireAdminPermission(locale, PERMISSIONS.SCHEDULING_READ, `/${locale}/admin/classes`);
  const settings = await getAcademySettings();
  const timeZone = settings?.defaultTimeZone ?? access.timeZone ?? "UTC";

  const now = new Date();
  const { week } = await searchParams;
  const requested = Array.isArray(week) ? week[0] : week;
  const weekStart =
    requested && /^\d{4}-\d{2}-\d{2}$/.test(requested) && !Number.isNaN(Date.parse(`${requested}T00:00:00Z`))
      ? addDays(requested, -((new Date(`${requested}T00:00:00Z`).getUTCDay() + 6) % 7))
      : currentWeekStart(timeZone, now);
  const from = zonedLocalToUtc(`${weekStart}T00:00`, timeZone) ?? new Date(`${weekStart}T00:00:00Z`);
  const to = zonedLocalToUtc(`${addDays(weekStart, 7)}T00:00`, timeZone) ?? new Date(`${addDays(weekStart, 7)}T00:00:00Z`);
  const data = await getAdminClassesData(from, to);

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader
        icon={CalendarDaysIcon}
        title="Classes & attendance"
        description="Schedule live online classes, share the meeting link and record attendance after each lesson."
      />
      {data.ready ? (
        <ClassesAdmin
          locale={locale}
          sessions={data.sessions}
          enrollments={data.enrollments}
          timeZone={timeZone}
          weekStart={weekStart}
          previousWeek={addDays(weekStart, -7)}
          nextWeek={addDays(weekStart, 7)}
          nowIso={now.toISOString()}
        />
      ) : (
        <MigrationNotice />
      )}
    </main>
  );
}
