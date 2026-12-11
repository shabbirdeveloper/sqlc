import type { Metadata } from "next";

import { defaultLocale, getLocalizedPath, type Locale } from "@/i18n/config";

export const siteName = "Shia Quran Learning Center";
export const homeShareImage = {
  url: "/images/shia-taleem-hero-learning.png",
  alt: "A student reading the Quran during a live online lesson",
};

const productionOrigin = "https://shiataleem4.vercel.app";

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

type ShareImage = { url: string; alt: string };
type ArticleMetadata = { publishedTime?: string; modifiedTime?: string };

export function publicMetadata({
  locale,
  path,
  title,
  description,
  alternateLocales = [],
  image = homeShareImage,
  article,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  alternateLocales?: readonly Locale[];
  image?: ShareImage;
  article?: ArticleMetadata;
}): Metadata {
  const canonical = siteUrl(getLocalizedPath(locale, path));
  const fullTitle = `${title} | ${siteName}`;
  const languages = alternateLocales.length > 1
    ? Object.fromEntries([
        ...alternateLocales.map((language) => [language, siteUrl(getLocalizedPath(language, path))]),
        ...(alternateLocales.includes(defaultLocale) ? [["x-default", siteUrl(getLocalizedPath(defaultLocale, path))]] : []),
      ])
    : undefined;
  const images = [{ url: shareImageUrl(image.url), alt: image.alt }];
  const openGraph = { title: fullTitle, description, url: canonical, siteName, images };

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical, languages },
    openGraph: article
      ? { ...openGraph, type: "article", ...article }
      : { ...openGraph, type: "website" },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

export function shareImageUrl(path: string): string {
  if (URL.canParse(path) || /^\/(?![/\\])/.test(path)) {
    const url = new URL(path, getSiteOrigin());
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  }

  return siteUrl(homeShareImage.url);
}
