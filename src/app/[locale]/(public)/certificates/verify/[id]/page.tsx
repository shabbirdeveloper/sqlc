import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheckIcon, BanIcon, CircleAlertIcon, CloudOffIcon, SearchXIcon, SparklesIcon } from "lucide-react";

import { CertificateDocument } from "@/components/certificates/certificate-document";
import { CertificateVerifyForm } from "@/components/certificates/certificate-verify-form";
import { PrintCertificateButton } from "@/components/certificates/print-certificate-button";
import { certificatesCopy } from "@/content/certificates-page";
import { isLocale } from "@/i18n/config";
import { normalizeCertificateId } from "@/lib/certificates/certificate-id";
import { siteName } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { findCertificate, type CertificateLookup } from "@/server/repositories/certificate-repository";

export const metadata: Metadata = {
  title: { absolute: `Certificate verification | ${siteName}` },
  robots: { index: false, follow: false },
};

type Tone = "valid" | "sample" | "revoked" | "error";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const copy = certificatesCopy[locale];
  const result = copy.result;

  let rawId = id;
  try {
    rawId = decodeURIComponent(id);
  } catch {
    // Malformed escapes fall through to the "invalid ID" state.
  }
  const certificateId = normalizeCertificateId(rawId.slice(0, 64));
  const lookup: CertificateLookup | null = certificateId ? await findCertificate(certificateId) : null;

  const found =
    lookup && (lookup.status === "sample" || lookup.status === "issued" || lookup.status === "revoked") ? lookup : null;
  const tone: Tone = found ? (found.status === "issued" ? "valid" : found.status) : "error";

  const Icon = found
    ? { issued: BadgeCheckIcon, sample: SparklesIcon, revoked: BanIcon }[found.status]
    : lookup?.status === "unavailable"
      ? CloudOffIcon
      : certificateId
        ? SearchXIcon
        : CircleAlertIcon;

  const [title, description] = found
    ? {
        issued: [result.validTitle, null],
        sample: [result.sampleTitle, result.sampleDescription],
        revoked: [result.revokedTitle, result.revokedDescription],
      }[found.status]
    : lookup?.status === "unavailable"
      ? [result.unavailableTitle, result.unavailableDescription]
      : certificateId
        ? [result.notFoundTitle, result.notFoundDescription]
        : [result.invalidTitle, result.invalidDescription];

  const dateFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const details: Array<[string, string]> = found
    ? [
        [result.recipient, found.certificate.recipientName],
        [result.course, found.certificate.courseTitle],
        [result.issued, dateFormat.format(found.certificate.issuedOn)],
        found.status === "revoked" && found.revokedOn
          ? [result.revokedOn, dateFormat.format(found.revokedOn)]
          : [result.certificateId, found.certificate.certificateId],
      ]
    : [];
  // Only a valid certificate (or the design sample) is shown and printable.
  const printable = found && found.status !== "revoked" ? found : null;

  return (
    <main id="main-content" data-certificate-print={printable ? "" : undefined} className="bg-warm-surface">
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 print:max-w-none print:p-0">
        <div className="overflow-hidden rounded-[2rem] border border-primary/10 bg-card shadow-[0_30px_70px_-45px_rgb(0_0_0_/_45%)] print:overflow-visible print:rounded-none print:border-0 print:bg-transparent print:shadow-none">
          <div
            data-print-hide
            className={cn(
              "flex flex-col items-center gap-4 px-6 py-10 text-center sm:px-10",
              tone === "valid" && "bg-primary text-primary-foreground",
              tone === "sample" && "public-page-hero-pattern text-sidebar-foreground",
              (tone === "error" || tone === "revoked") && "bg-card"
            )}
          >
            <span
              className={cn(
                "flex size-16 items-center justify-center rounded-full ring-1",
                tone === "error" || tone === "revoked"
                  ? "bg-destructive/10 text-destructive ring-destructive/20"
                  : "bg-white/10 text-gold ring-gold/50"
              )}
            >
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <h1 className="font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{title}</h1>
            {description ? (
              <p
                className={cn(
                  "max-w-xl leading-7",
                  tone === "error" || tone === "revoked" ? "text-muted-foreground" : "text-sidebar-foreground/75"
                )}
              >
                {description}
              </p>
            ) : null}
            {printable ? <PrintCertificateButton label={copy.samplePrint} /> : null}
          </div>

          {found ? (
            <>
              <dl data-print-hide className="grid gap-px border-y border-border/70 bg-border/70 sm:grid-cols-2 lg:grid-cols-4">
                {details.map(([label, value]) => (
                  <div key={label} className="bg-card px-6 py-5">
                    <dt className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{label}</dt>
                    <dd className="mt-1.5 font-heading text-base font-semibold break-words text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
              {printable ? (
                <div className="p-5 sm:p-8 print:p-0">
                  <div data-certificate-sheet className="shadow-[0_24px_60px_-40px_rgb(0_0_0_/_50%)] ring-1 ring-black/5">
                    <CertificateDocument data={printable.certificate} sample={printable.status === "sample"} />
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="flex flex-col items-center gap-6 border-t border-border/70 px-6 py-10">
              <CertificateVerifyForm
                locale={locale}
                label={copy.verifyLabel}
                placeholder={copy.verifyPlaceholder}
                button={copy.verifyButton}
              />
            </div>
          )}
        </div>

        <div data-print-hide className="mt-8 text-center">
          <Link href={`/${locale}/certificates#verify`} className="text-sm font-semibold text-primary transition-colors hover:text-sidebar">
            {result.tryAgain}
          </Link>
        </div>
      </section>
    </main>
  );
}
