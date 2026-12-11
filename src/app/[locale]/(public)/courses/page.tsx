import { notFound } from "next/navigation";
import { CourseMarketplace } from "@/components/public-site/course-marketplace";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { JsonLd } from "@/components/public-site/seo-structured-data";
import { getPublicCopy } from "@/content/public-pages";
import { isLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/seo";
import { getPublicCourses } from "@/server/repositories/public-site-repository";
import { metadataForPublicPage } from "@/content/public-seo";

export const generateMetadata = metadataForPublicPage("courses");

export default async function CoursesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const catalog = await getPublicCourses();
  const copy = getPublicCopy(locale);
  return (
    <main id="main-content">
      {locale === "en" && catalog.length > 0 ? <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: catalog.map(({ slug }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: siteUrl(`/en/courses/${slug}`),
        })),
      }} /> : null}
      <PublicPageHero eyebrow={copy.hero.courses[0]} title={copy.hero.courses[1]} description={copy.hero.courses[2]} />
      <CourseMarketplace locale={locale} courses={catalog} copy={copy} />
    </main>
  );
}
