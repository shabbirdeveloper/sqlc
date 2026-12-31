import type { Metadata } from "next";
import { Clock3Icon } from "lucide-react";
import { notFound } from "next/navigation";

import { ManagedContentImage } from "@/components/public-site/managed-content-image";
import { breadcrumbSchema, BreadcrumbTrail, JsonLd } from "@/components/public-site/seo-structured-data";
import { Badge } from "@/components/ui/badge";
import { getTextDirection, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { publicMetadata, searchDescription, shareImageUrl, siteUrl } from "@/lib/seo";
import { getBlogAlternateLocales, getPublicBlogPost } from "@/server/repositories/content-library-repository";

const labels = {
  en: { minutes: "min read", by: "By" },
  ur: { minutes: "منٹ مطالعہ", by: "تحریر" },
  ar: { minutes: "دقائق قراءة", by: "بقلم" },
  fa: { minutes: "دقیقه مطالعه", by: "نویسنده" },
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
        <div className="mx-auto mt-12 max-w-3xl space-y-7 text-lg leading-9 text-foreground/80">{post.body.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </div>
    </article>
  </main>;
}
