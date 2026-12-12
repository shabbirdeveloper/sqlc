import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { CertificateDocument } from "@/components/certificates/certificate-document";
import { PrintCertificateButton } from "@/components/certificates/print-certificate-button";
import { certificatesCopy } from "@/content/certificates-page";
import { isLocale } from "@/i18n/config";
import { siteName } from "@/lib/seo";
import { getSampleCertificate } from "@/server/repositories/certificate-repository";

export const metadata: Metadata = {
  title: { absolute: `Sample certificate | ${siteName}` },
  robots: { index: false, follow: false },
};

export default async function SampleCertificatePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ kind?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { kind } = await searchParams;
  const copy = certificatesCopy[locale];
  const certificateKind = kind === "achievement" ? "achievement" : "completion";

  return (
    <main id="main-content" data-certificate-print className="bg-warm-surface py-10 sm:py-14">
      <div data-print-hide className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={`/${locale}/certificates`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-sidebar"
        >
          <ArrowLeftIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
          {copy.sampleBack}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex rounded-full border border-border bg-card p-1 text-sm font-semibold" aria-label={copy.typesTitle}>
            {(["completion", "achievement"] as const).map((option, index) => (
              <Link
                key={option}
                href={`/${locale}/certificates/sample${option === "achievement" ? "?kind=achievement" : ""}`}
                aria-current={certificateKind === option ? "page" : undefined}
                className="rounded-full px-4 py-2 text-foreground/70 transition-colors hover:text-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                {copy.types[index]?.title}
              </Link>
            ))}
          </nav>
          <PrintCertificateButton label={copy.samplePrint} />
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div data-certificate-sheet className="shadow-[0_40px_90px_-40px_rgb(0_0_0_/_50%)] ring-1 ring-black/5">
          <CertificateDocument data={getSampleCertificate(certificateKind)} sample />
        </div>
        <p data-print-hide className="mt-5 text-center text-sm text-muted-foreground">{copy.sampleNote}</p>
      </div>
    </main>
  );
}
