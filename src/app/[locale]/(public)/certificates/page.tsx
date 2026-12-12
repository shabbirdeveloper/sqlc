import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRightIcon,
  AwardIcon,
  FileDownIcon,
  FingerprintIcon,
  GraduationCapIcon,
  type LucideIcon,
  PenLineIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  StampIcon,
} from "lucide-react";

import { CertificateDocument } from "@/components/certificates/certificate-document";
import { CertificateVerifyForm } from "@/components/certificates/certificate-verify-form";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { certificatesCopy } from "@/content/certificates-page";
import { metadataForPublicPage } from "@/content/public-seo";
import { isLocale } from "@/i18n/config";
import { getSampleCertificate } from "@/server/repositories/certificate-repository";

export const generateMetadata = metadataForPublicPage("certificates");

const typeIcons: LucideIcon[] = [GraduationCapIcon, AwardIcon];
const includeIcons: LucideIcon[] = [ShieldCheckIcon, StampIcon, PenLineIcon, FingerprintIcon, QrCodeIcon, FileDownIcon];

export default async function CertificatesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = certificatesCopy[locale];

  return (
    <main id="main-content">
      <PublicPageHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <>
            <Link
              href={`/${locale}/certificates/sample`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-sidebar transition-colors hover:bg-gold/90"
            >
              {copy.viewSample}
              <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <a
              href="#verify"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-sidebar-foreground transition-colors hover:border-gold/70 hover:text-gold"
            >
              <QrCodeIcon className="size-4" aria-hidden="true" />
              {copy.verifyAction}
            </a>
          </>
        }
      />

      {/* Showcase: the completion certificate, with the achievement award behind it. */}
      <section className="overflow-hidden border-b border-border/70 bg-warm-surface py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-4xl lg:pe-16 lg:pt-14">
            <div className="absolute end-0 top-0 hidden w-[78%] rotate-[4deg] shadow-[0_30px_70px_-40px_rgb(0_0_0_/_45%)] lg:block" aria-hidden="true">
              <CertificateDocument data={getSampleCertificate("achievement")} sample />
            </div>
            <Link
              href={`/${locale}/certificates/sample`}
              aria-label={copy.viewSample}
              className="relative block -rotate-[1.5deg] shadow-[0_40px_90px_-40px_rgb(0_0_0_/_55%)] ring-1 ring-black/5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rotate-0 lg:w-[86%]"
            >
              <CertificateDocument data={getSampleCertificate("completion")} sample />
            </Link>
          </div>
        </div>
      </section>

      {/* Certificate types */}
      <section className="border-b border-border/70 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl">{copy.typesTitle}</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {copy.types.map((type, index) => {
              const Icon = typeIcons[index] ?? AwardIcon;
              return (
                <article
                  key={type.title}
                  className="rounded-3xl border border-primary/10 bg-card p-7 transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_30px_60px_-34px_color-mix(in_oklab,var(--primary)_45%,transparent)] sm:p-8"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl border border-primary/10 bg-warm-surface text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 font-heading text-xl font-bold tracking-tight">{type.title}</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">{type.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* What every certificate includes */}
      <section className="border-b border-border/70 bg-warm-surface py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl">{copy.includesTitle}</h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {copy.includes.map((item, index) => {
              const Icon = includeIcons[index] ?? ShieldCheckIcon;
              return (
                <li key={item.title} className="flex gap-4 rounded-3xl border border-primary/10 bg-card p-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-heading text-base font-bold tracking-tight">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* How students receive it */}
      <section className="border-b border-border/70 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl">{copy.stepsTitle}</h2>
          <ol className="mt-10 grid gap-5 lg:grid-cols-3">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="rounded-3xl border border-primary/10 bg-card p-7">
                <span className="font-heading text-sm font-semibold text-gold tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-heading text-xl font-bold tracking-tight">{step.title}</h3>
                <p className="mt-2 leading-7 text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Verification */}
      <section id="verify" className="public-page-hero-pattern scroll-mt-28 py-16 text-sidebar-foreground sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:px-8">
          <div>
            <span className="flex size-14 items-center justify-center rounded-2xl border border-gold/40 bg-white/[0.06] text-gold">
              <QrCodeIcon className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-6 font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl">{copy.verifyTitle}</h2>
            <p className="mt-4 max-w-xl text-base leading-8 text-sidebar-foreground/75">{copy.verifyDescription}</p>
          </div>
          <CertificateVerifyForm
            locale={locale}
            label={copy.verifyLabel}
            placeholder={copy.verifyPlaceholder}
            button={copy.verifyButton}
            inverse
          />
        </div>
      </section>
    </main>
  );
}
