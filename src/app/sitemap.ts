import type { MetadataRoute } from "next";

import { countries } from "@/content/countries";
import { publicPagesForSitemap } from "@/content/public-seo";
import { defaultLocale, getLocalizedPath } from "@/i18n/config";
import { internationalRegions } from "@/i18n/regions";
import { siteUrl } from "@/lib/seo";
import { getBlogSitemapContent, getGallerySitemapLocales } from "@/server/repositories/content-library-repository";
import { getPublicCourses, getPublicTeachers } from "@/server/repositories/public-site-repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, teachers, blog, galleryLocales] = await Promise.all([
    getPublicCourses(),
    getPublicTeachers(),
    getBlogSitemapContent(),
    getGallerySitemapLocales(),
  ]);

  return [
    ...Object.entries(publicPagesForSitemap).flatMap(([path, languages]) =>
      languages.map((locale) => ({ url: siteUrl(getLocalizedPath(locale, path)) }))
    ),
    ...courses.map(({ slug }) => ({ url: siteUrl(getLocalizedPath(defaultLocale, `/courses/${slug}`)) })),
    ...teachers.map(({ slug }) => ({ url: siteUrl(getLocalizedPath(defaultLocale, `/teachers/${slug}`)) })),
    ...blog.indexLocales.map((locale) => ({ url: siteUrl(getLocalizedPath(locale, "/blog")) })),
    ...galleryLocales.map((locale) => ({ url: siteUrl(getLocalizedPath(locale, "/gallery")) })),
    ...blog.posts.map(({ locale, slug, lastModified }) => ({
      url: siteUrl(getLocalizedPath(locale, `/blog/${slug}`)),
      lastModified,
    })),
    ...countries.map(({ slug }) => ({ url: siteUrl(getLocalizedPath(defaultLocale, `/countries/${slug}`)) })),
    ...internationalRegions.map((region) => ({
      url: siteUrl(getLocalizedPath(defaultLocale, `/locations/${region}`)),
    })),
  ];
}
