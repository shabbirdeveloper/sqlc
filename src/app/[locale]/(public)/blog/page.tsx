import { notFound } from "next/navigation";

import { BlogLibrary } from "@/components/public-site/blog-library";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { publicMetadata } from "@/lib/seo";
import { getBlogSitemapContent, getPublicBlogPosts } from "@/server/repositories/content-library-repository";

const pageCopy = {
  en: ["Shia Quran Learning Center Journal", "Insights for meaningful Quran learning", "Practical guidance for learners and families, thoughtful teaching ideas, and news from our online academy."],
  ur: ["Shia Quran Learning Center جرنل", "بامقصد قرآنی تعلیم کے لیے رہنمائی", "طلبہ اور خاندانوں کے لیے عملی رہنمائی، تدریسی خیالات اور ہماری آن لائن اکیڈمی کی خبریں۔"],
  ar: ["مجلة Shia Quran Learning Center", "رؤى لتعلّم قرآني هادف", "إرشادات عملية للطلاب والعائلات، وأفكار تعليمية، وأخبار أكاديميتنا عبر الإنترنت."],
  fa: ["مجله Shia Quran Learning Center", "نگاه‌هایی برای یادگیری معنادار قرآن", "راهنمای عملی برای دانش‌آموزان و خانواده‌ها، ایده‌های آموزشی و تازه‌های آکادمی آنلاین ما."],
} as const;

const searchDescriptions: Partial<Record<Locale, string>> = {
  en: "Quran learning guides for families and learners: building a daily routine, learning Tajweed with confidence, first-lesson tips and academy news.",
  fa: "راهنمای عملی یادگیری قرآن برای دانش‌آموزان و خانواده‌ها: برنامه روزانه، تجوید با اطمینان، آمادگی برای جلسه نخست و تازه‌های آکادمی.",
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const posts = await getPublicBlogPosts(locale);
  const contentLocale = posts.some((post) => post.locale === locale) ? locale : defaultLocale;

  return publicMetadata({
    locale: contentLocale,
    path: "/blog",
    title: contentLocale === "en" ? "Quran Learning Blog & Parent Guides" : pageCopy[contentLocale][1],
    description: searchDescriptions[contentLocale] ?? pageCopy[contentLocale][2],
    alternateLocales: locale === contentLocale ? (await getBlogSitemapContent()).indexLocales : [],
  });
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const posts = await getPublicBlogPosts(locale);
  const copy = pageCopy[locale];
  return <main id="main-content"><PublicPageHero eyebrow={copy[0]} title={copy[1]} description={copy[2]} /><BlogLibrary locale={locale} posts={posts} /></main>;
}
