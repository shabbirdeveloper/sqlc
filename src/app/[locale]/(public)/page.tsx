import { notFound } from "next/navigation";

import { HomeAboutHow } from "@/components/public-site/home-about-how";
import { HomeFaq } from "@/components/public-site/home-faq";
import { HomeDiscoverySections } from "@/components/public-site/home-discovery-sections";
import { HomeHero } from "@/components/public-site/home-hero";
import { HomeLearning } from "@/components/public-site/home-learning";
import { HomeSocialConnect } from "@/components/public-site/home-social-connect";
import { HomeTrust } from "@/components/public-site/home-trust";
import { academyOrganization, JsonLd } from "@/components/public-site/seo-structured-data";
import { metadataForPublicPage } from "@/content/public-seo";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { siteName, siteUrl } from "@/lib/seo";
import {
  getPublicBlogPosts,
  getPublicGalleryItems,
} from "@/server/repositories/content-library-repository";

export const generateMetadata = metadataForPublicPage("home");

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeValue } = await params;

  if (!isLocale(localeValue)) {
    notFound();
  }

  const [dictionary, posts, gallery] = await Promise.all([
    getDictionary(localeValue),
    getPublicBlogPosts(localeValue),
    getPublicGalleryItems(localeValue),
  ]);

  return (
    <main id="main-content" data-home-page className="overflow-x-clip">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          academyOrganization(),
          {
            "@type": "WebSite",
            "@id": siteUrl("/#website"),
            url: siteUrl("/"),
            name: siteName,
            inLanguage: locales,
            publisher: { "@id": siteUrl("/#organization") },
          },
          {
            "@type": "FAQPage",
            mainEntity: dictionary.home.faqs.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
        ],
      }} />
      <HomeHero locale={localeValue} dictionary={dictionary} />
      <HomeLearning locale={localeValue} dictionary={dictionary} />
      <HomeTrust locale={localeValue} dictionary={dictionary} />
      <HomeFaq locale={localeValue} dictionary={dictionary} />
      <HomeAboutHow locale={localeValue} />
      <HomeDiscoverySections
        locale={localeValue}
        posts={posts}
        gallery={gallery}
      />
      <HomeSocialConnect locale={localeValue} />
    </main>
  );
}
