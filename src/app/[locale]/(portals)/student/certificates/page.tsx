import { notFound } from "next/navigation";

import { MyCertificatesView } from "@/components/portal/academics/my-academics";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { requirePermission } from "@/server/authorization/access";
import { getMyCertificates } from "@/server/repositories/my-academics-repository";

export default async function StudentCertificatesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requirePermission(locale, PERMISSIONS.PORTAL_STUDENT_VIEW, `/${locale}/student/certificates`);
  const data = await getMyCertificates();

  return (
    <MyCertificatesView
      locale={locale}
      ready={data.ready}
      certificates={data.certificates.filter((certificate) => certificate.viewer_role === "student")}
    />
  );
}
