import { notFound } from "next/navigation";
import { PricingPlans } from "@/components/public-site/pricing-plans";
import { academyOrganization, JsonLd, offersSchema } from "@/components/public-site/seo-structured-data";
import { feesByCurrency } from "@/content/faq";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getPublicPricingData } from "@/server/repositories/pricing-repository";
import { metadataForPublicPage } from "@/content/public-seo";

export const generateMetadata = metadataForPublicPage("pricing");

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const pricingData = await getPublicPricingData();
  return (
    <>
      {locale === defaultLocale ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Online Shia Quran classes",
            serviceType: "Online Shia Quran classes",
            provider: academyOrganization(),
            offers: offersSchema(feesByCurrency(pricingData)),
          }}
        />
      ) : null}
      <PricingPlans locale={locale} data={pricingData} />
    </>
  );
}
