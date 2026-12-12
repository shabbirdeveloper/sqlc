import { notFound } from "next/navigation";
import { FileBadgeIcon } from "lucide-react";

import { AdminPageHeader, MigrationNotice } from "@/components/portal/academics/admin-ui";
import { CertificatesAdmin } from "@/components/portal/academics/certificates-admin";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { requireAdminPermission } from "@/server/authorization/admin-access";
import { getAcademySettings, getAdminCertificatesData } from "@/server/repositories/academics-repository";

export default async function AdminCertificatesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdminPermission(locale, PERMISSIONS.COURSES_MANAGE, `/${locale}/admin/certificates`);
  const [data, settings] = await Promise.all([getAdminCertificatesData(), getAcademySettings()]);

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader
        icon={FileBadgeIcon}
        title="Certificates"
        description="Issue course completion certificates and achievement awards. Each one has a unique ID and a QR code anyone can scan to verify it."
      />
      {data.ready ? (
        <CertificatesAdmin
          locale={locale}
          certificates={data.certificates}
          enrollments={data.enrollments}
          hasSignatory={Boolean(settings?.signatoryName || settings?.signaturePath)}
        />
      ) : (
        <MigrationNotice />
      )}
    </main>
  );
}
