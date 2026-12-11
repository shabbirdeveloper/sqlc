import { notFound } from "next/navigation";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { academyOrganization, JsonLd } from "@/components/public-site/seo-structured-data";
import { PublicRequestForm } from "@/components/public-site/public-request-form";
import { getPublicCopy } from "@/content/public-pages";
import { isLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/seo";
import { metadataForPublicPage } from "@/content/public-seo";

export const generateMetadata = metadataForPublicPage("contact");

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getPublicCopy(locale);
  const [eyebrow, title, description] = copy.hero.contact;

  return (
    <main id="main-content">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: title,
        description,
        url: siteUrl(`/${locale}/contact`),
        inLanguage: locale,
        mainEntity: academyOrganization(),
      }} />
      <PublicPageHero eyebrow={eyebrow} title={title} description={description} />
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <PublicRequestForm kind="contact" locale={locale} copy={copy} />
      </section>
    </main>
  );
}
