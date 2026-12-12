import { notFound } from "next/navigation";
import { SettingsIcon } from "lucide-react";

import { CertificateDocument } from "@/components/certificates/certificate-document";
import { AdminPageHeader, MigrationNotice } from "@/components/portal/academics/admin-ui";
import { AcademySettingsForm, SignatureForm } from "@/components/portal/academics/settings-admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PERMISSIONS } from "@/config/permissions";
import { isLocale } from "@/i18n/config";
import { requireAdminPermission } from "@/server/authorization/admin-access";
import { getAcademySettings } from "@/server/repositories/academics-repository";
import { getSampleCertificate } from "@/server/repositories/certificate-repository";

export default async function AdminSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdminPermission(locale, PERMISSIONS.SETTINGS_MANAGE, `/${locale}/admin/settings`);
  const settings = await getAcademySettings();

  return (
    <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <AdminPageHeader
        icon={SettingsIcon}
        title="Settings"
        description="Academy contact details, the schedule time zone and who signs the certificates."
      />
      {settings ? (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <AcademySettingsForm locale={locale} settings={settings} />
            <SignatureForm locale={locale} settings={settings} />
          </div>
          <Card className="self-start">
            <CardHeader>
              <CardTitle className="text-xl">Certificate preview</CardTitle>
              <CardDescription>How new certificates will look with the current signatory. Save to refresh.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="shadow-[0_24px_60px_-40px_rgb(0_0_0_/_50%)] ring-1 ring-black/5">
                <CertificateDocument
                  sample
                  data={{
                    ...getSampleCertificate("completion"),
                    signatoryName: settings.signatoryName ?? undefined,
                    signatoryTitle: settings.signatoryTitle ?? undefined,
                    signatureSrc: settings.signatureUrl ?? undefined,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <MigrationNotice />
      )}
    </main>
  );
}
