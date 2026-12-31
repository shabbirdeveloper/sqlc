import type { Metadata } from "next";

import { defaultLocale, getLocalizedPath, type Locale } from "@/i18n/config";

export const siteName = "Shia Quran Learning Center";
const productionOrigin = "https://www.shiaquranlearningcenter.com";
// The share card is served from the live domain, so link previews and search show the academy's own address.
const shareImageOrigin = productionOrigin;

/** Branded card shown when any page is shared. Kept well under 300 KB: WhatsApp skips heavy images. */
export const homeShareImage = {
  url: `${shareImageOrigin}/images/share-card.jpg`,
  alt: `${siteName} logo`,
  width: 1200,
  height: 630,
  type: "image/jpeg",
};

export function getSiteOrigin(): string {
  const configured = process.env.SITE_URL?.trim();
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const url = new URL(configured || (vercelHost ? `https://${vercelHost}` : productionOrigin));

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("SITE_URL must be an HTTP or HTTPS URL.");
  }

  return url.origin;
}

export function siteUrl(path: string): string {
  return new URL(path, getSiteOrigin()).href;
}

export function isPreviewDeployment(): boolean {
  return Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production");
}

export const maxSearchTitleLength = 60;
const minSearchDescriptionLength = 110;
const maxSearchDescriptionLength = 160;

/** Lengthens a short search snippet with a closing sentence, when the result still fits. */
export function searchDescription(text: string, ending?: string): string {
  if (!ending || text.length >= minSearchDescriptionLength) return text;
  const joined = `${text} ${ending}`;
  return joined.length <= maxSearchDescriptionLength ? joined : text;
}

type ArticleMetadata = { publishedTime?: string; modifiedTime?: string };

export function publicMetadata({
  locale,
  path,
  title,
  description,
  alternateLocales = [],
  article,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  alternateLocales?: readonly Locale[];
  article?: ArticleMetadata;
}): Metadata {
  const canonical = siteUrl(getLocalizedPath(locale, path));
  const brandedTitle = `${title} | ${siteName}`;
  // Search results cut titles after about 60 characters, so long titles drop the brand suffix there.
  const fullTitle = brandedTitle.length <= maxSearchTitleLength ? brandedTitle : title;
  const languages = alternateLocales.length > 1
    ? Object.fromEntries([
        ...alternateLocales.map((language) => [language, siteUrl(getLocalizedPath(language, path))]),
        ...(alternateLocales.includes(defaultLocale) ? [["x-default", siteUrl(getLocalizedPath(defaultLocale, path))]] : []),
      ])
    : undefined;
  const images = [homeShareImage];
  const openGraph = { title: brandedTitle, description, url: canonical, siteName, images };

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical, languages },
    openGraph: article
      ? { ...openGraph, type: "article", ...article }
      : { ...openGraph, type: "website" },
    twitter: { card: "summary_large_image", title: brandedTitle, description, images },
  };
}

export function shareImageUrl(path: string): string {
  if (URL.canParse(path) || /^\/(?![/\\])/.test(path)) {
    const url = new URL(path, getSiteOrigin());
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  }

  return homeShareImage.url;
}
