import type { Metadata } from "next";
import { ArrowRightIcon, Clock3Icon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleBody } from "@/components/public-site/article-body";
import { ManagedContentImage } from "@/components/public-site/managed-content-image";
import { breadcrumbSchema, BreadcrumbTrail, JsonLd } from "@/components/public-site/seo-structured-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTextDirection, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { publicMetadata, searchDescription, shareImageUrl, siteUrl } from "@/lib/seo";
import { getBlogAlternateLocales, getPublicBlogPost, getPublicBlogPosts } from "@/server/repositories/content-library-repository";

const labels = {
  en: { minutes: "min read", by: "By", more: "More guides" },
  ur: { minutes: "منٹ مطالعہ", by: "تحریر", more: "مزید مضامین" },
  ar: { minutes: "دقائق قراءة", by: "بقلم", more: "مقالات أخرى" },
  fa: { minutes: "دقیقه مطالعه", by: "نویسنده", more: "مقاله‌های دیگر" },
} as const;

type PostParams = { params: Promise<{ locale: string; slug: string }> };

/** Nothing at build time: each page is built on its first visit, then reused. */
export function generateStaticParams() {
  return [];
}

async function getPagePost({ params }: PostParams) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const post = await getPublicBlogPost(locale, slug);
  if (!post) notFound();

  return { locale, post };
}

const postDescriptionEnding: Partial<Record<Locale, string>> = {
  en: "A practical guide from Shia Quran Learning Center.",
  fa: "راهنمایی عملی از آکادمی آنلاین قرآن شیعه.",
};

export async function generateMetadata(props: PostParams): Promise<Metadata> {
  const { locale, post } = await getPagePost(props);
  return publicMetadata({
    locale: post.locale,
    path: `/blog/${post.slug}`,
    title: post.title,
    description: searchDescription(post.excerpt, postDescriptionEnding[post.locale]),
    alternateLocales: locale === post.locale ? await getBlogAlternateLocales(post) : [],
    article: { publishedTime: post.published_at ?? undefined, modifiedTime: post.updated_at },
  });
}

export default async function BlogPostPage(props: PostParams) {
  const { locale, post } = await getPagePost(props);
  const dictionary = await getDictionary(locale);
  const copy = labels[post.locale];
  const morePosts = (await getPublicBlogPosts(locale)).filter(({ slug }) => slug !== post.slug).slice(0, 3);
  const canonical = siteUrl(`/${post.locale}/blog/${post.slug}`);
  const publicationDate = post.published_at
    ? new Intl.DateTimeFormat(post.locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(post.published_at))
    : null;
  const breadcrumbs = [
    { name: dictionary.common.navigation.find((item) => item.href === "")?.label ?? "Home", href: `/${locale}` },
    { name: dictionary.common.navigation.find((item) => item.href === "/blog")?.label ?? "Blog", href: `/${locale}/blog` },
    { name: post.title, href: `/${locale}/blog/${post.slug}` },
  ];

  return <main id="main-content">
    {locale === post.locale ? <JsonLd data={{
      "@context": "https://schema.org",
      "@graph": [
        breadcrumbSchema(breadcrumbs),
        {
          "@type": "BlogPosting",
          "@id": `${canonical}#article`,
          url: canonical,
          mainEntityOfPage: canonical,
          headline: post.title,
          description: post.excerpt,
          inLanguage: post.locale,
          image: [shareImageUrl(post.cover_image_url)],
          datePublished: post.published_at ?? undefined,
          dateModified: post.updated_at,
          author: {
            "@type": /shia (taleem|quran learning center)/i.test(post.author_name) ? "Organization" : "Person",
            name: post.author_name,
          },
          publisher: { "@id": siteUrl("/#organization") },
        },
      ],
    }} /> : null}
    <article lang={post.locale} dir={getTextDirection(post.locale)}>
      <header className="public-page-hero-pattern border-b border-sidebar-border text-sidebar-foreground">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <BreadcrumbTrail items={breadcrumbs} className="mb-7 text-sidebar-foreground/75" />
          <div className="flex flex-wrap items-center gap-3"><Badge className="bg-gold text-sidebar hover:bg-gold">{post.category}</Badge><span className="inline-flex items-center gap-1.5 text-sm text-sidebar-foreground/65"><Clock3Icon className="size-4" />{post.reading_time_minutes} {copy.minutes}</span></div>
          <h1 className="mt-6 max-w-4xl font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl">{post.title}</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-sidebar-foreground/75">{post.excerpt}</p>
          <p className="mt-7 text-sm font-medium text-gold">
            {copy.by} {post.author_name}
            {publicationDate && post.published_at ? (
              <> · <time dateTime={post.published_at}>{publicationDate}</time></>
            ) : null}
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="relative aspect-[16/8] overflow-hidden rounded-[2rem] border border-border/70 shadow-xl"><ManagedContentImage src={post.cover_image_url} alt={post.cover_image_alt} priority sizes="(max-width: 1024px) 100vw, 960px" className="object-cover" /></div>
        <div className="mx-auto mt-12 max-w-3xl space-y-7 text-lg leading-9 text-foreground/80"><ArticleBody body={post.body} /></div>
      </div>
    </article>
    <aside className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 sm:pb-20">
      <div className="rounded-3xl border border-border/70 bg-warm-surface p-7 sm:p-9">
        <h2 className="font-heading text-2xl font-semibold tracking-tight">{dictionary.home.trialTitle}</h2>
        <p className="mt-3 leading-7 text-muted-foreground">{dictionary.home.trialDescription}</p>
        <Button asChild className="mt-6">
          <Link href={`/${locale}/free-trial`}>{dictionary.common.bookTrial} <ArrowRightIcon className="rtl:rotate-180" /></Link>
        </Button>
      </div>
      {morePosts.length ? <nav aria-labelledby="more-guides" className="mt-12">
        <h2 id="more-guides" className="font-heading text-2xl font-semibold tracking-tight">{labels[locale].more}</h2>
        <ul className="mt-5 space-y-3">
          {morePosts.map(({ slug, title, locale: language }) => <li key={slug} lang={language}>
            <Link href={`/${locale}/blog/${slug}`} className="font-medium text-primary underline underline-offset-4">{title}</Link>
          </li>)}
        </ul>
      </nav> : null}
    </aside>
  </main>;
}
