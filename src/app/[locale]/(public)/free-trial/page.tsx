import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { PublicRequestForm } from "@/components/public-site/public-request-form";
import { TrialRequestForm } from "@/components/public-site/trial-request-form";
import { countries } from "@/content/countries";
import { getPublicCopy } from "@/content/public-pages";
import { isLocale } from "@/i18n/config";
import { metadataForPublicPage } from "@/content/public-seo";

export const generateMetadata = metadataForPublicPage("free-trial");

const countryCodes = Object.fromEntries(countries.map(({ slug, code }) => [slug, code]));

export default async function FreeTrialPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const copy = getPublicCopy(locale);
  return (
    <main id="main-content">
      <PublicPageHero eyebrow={copy.hero.trial[0]} title={copy.hero.trial[1]} description={copy.hero.trial[2]} />
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* The static page shows the plain form; the browser then fills in the course or country from the link. */}
        <Suspense fallback={<PublicRequestForm kind="trial" locale={locale} copy={copy} />}>
          <TrialRequestForm locale={locale} copy={copy} countryCodes={countryCodes} />
        </Suspense>
      </section>
    </main>
  );
}
