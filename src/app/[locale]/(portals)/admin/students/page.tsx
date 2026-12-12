import { notFound } from "next/navigation";
import { GraduationCapIcon } from "lucide-react";

import { AdminPageHeader, MigrationNotice } from "@/components/portal/academics/admin-ui";
import { StudentsAdmin } from "@/components/portal/academics/students-admin";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { requireAdminPermission } from "@/server/authorization/admin-access";
import { getAdminStudentsData } from "@/server/repositories/academics-repository";

export default async function AdminStudentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdminPermission(locale, PERMISSIONS.COURSES_MANAGE, `/${locale}/admin/students`);
  const data = await getAdminStudentsData();

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader
        icon={GraduationCapIcon}
        title="Students & enrollment"
        description="Enroll students in courses, assign their teacher and mark courses completed."
      />
      {data.ready ? (
        <StudentsAdmin
          locale={locale}
          students={data.students}
          enrollments={data.enrollments}
          teachers={data.teachers}
          courses={data.courses}
        />
      ) : (
        <MigrationNotice />
      )}
    </main>
  );
}
