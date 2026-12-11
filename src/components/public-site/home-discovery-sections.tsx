import Link from "next/link";
import {
  ArrowRightIcon,
  ImagesIcon,
} from "lucide-react";

import { ManagedContentImage } from "@/components/public-site/managed-content-image";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type {
  BlogPost,
  GalleryItem,
} from "@/server/repositories/content-library-repository";

const copy = {
  en: {
    blogTitle: "Guidance for meaningful Quran learning",
    blogDescription:
      "Practical ideas, academy updates, and thoughtful support for learners and families.",
    blogLink: "Visit the journal",
    readArticle: "Read article",
    galleryTitle: "Learning moments from our academy",
    galleryDescription:
      "A closer look at focused lessons, caring teachers, and student journeys around the world.",
    galleryLink: "Explore the gallery",
  },
  ur: {
    blogTitle: "بامقصد قرآنی تعلیم کے لیے رہنمائی",
    blogDescription:
      "طلبہ اور خاندانوں کے لیے عملی خیالات، اکیڈمی کی خبریں اور مفید رہنمائی۔",
    blogLink: "جرنل دیکھیں",
    readArticle: "مضمون پڑھیں",
    galleryTitle: "ہماری اکیڈمی کے تعلیمی لمحات",
    galleryDescription:
      "توجہ سے بھرپور اسباق، شفیق اساتذہ اور دنیا بھر کے طلبہ کے سفر کی ایک جھلک۔",
    galleryLink: "گیلری دیکھیں",
  },
  ar: {
    blogTitle: "إرشاد لتعلّم قرآني هادف",
    blogDescription:
      "أفكار عملية وأخبار الأكاديمية ودعم مدروس للطلاب والعائلات.",
    blogLink: "زيارة المجلة",
    readArticle: "اقرأ المقال",
    galleryTitle: "لحظات تعليمية من أكاديميتنا",
    galleryDescription:
      "نظرة أقرب إلى الدروس المركزة والمعلمين المهتمين ورحلات الطلاب حول العالم.",
    galleryLink: "استكشف المعرض",
  },
  fa: {
    blogTitle: "راهنمای یادگیری معنادار قرآن",
    blogDescription:
      "ایده‌های کاربردی، تازه‌های آکادمی و پشتیبانی سنجیده برای دانش‌آموزان و خانواده‌ها.",
    blogLink: "مشاهده مجله",
    readArticle: "مطالعه مقاله",
    galleryTitle: "لحظه‌های یادگیری در آکادمی",
    galleryDescription:
      "نگاهی نزدیک‌تر به کلاس‌های متمرکز، اساتید دلسوز و مسیر دانش‌آموزان در سراسر جهان.",
    galleryLink: "مشاهده گالری",
  },
} as const;

function SectionHeading({
  title,
  description,
  href,
  linkLabel,
  inverse = false,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  inverse?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <h2
          className={`font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl lg:text-5xl ${
            inverse ? "text-sidebar-foreground" : "text-foreground"
          }`}
        >
          {title}
        </h2>
        <p
          className={`mt-4 max-w-2xl text-base leading-8 sm:text-lg ${
            inverse ? "text-sidebar-foreground/70" : "text-muted-foreground"
          }`}
        >
          {description}
        </p>
      </div>
      <Button variant={inverse ? "secondary" : "outline"} size="lg" asChild>
        <Link href={href}>
          {linkLabel}
          <ArrowRightIcon aria-hidden="true" className="size-4 rtl:rotate-180" />
        </Link>
      </Button>
    </div>
  );
}

export function HomeDiscoverySections({
  locale,
  posts,
  gallery,
}: {
  locale: Locale;
  posts: BlogPost[];
  gallery: GalleryItem[];
}) {
  const labels = copy[locale];
  const featuredPosts = posts.slice(0, 3);
  const galleryItems = gallery.slice(0, 3);

  return (
    <>
      {featuredPosts.length ? (
        <section className="border-t border-border/70 bg-warm-surface px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              title={labels.blogTitle}
              description={labels.blogDescription}
              href={`/${locale}/blog`}
              linkLabel={labels.blogLink}
            />
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {featuredPosts.map((post, index) => (
                <article
                  key={post.id}
                  className={`public-interactive-card group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm ${
                    index === 0 ? "lg:col-span-2 lg:grid lg:grid-cols-2" : ""
                  }`}
                >
                  <Link
                    href={`/${locale}/blog/${post.slug}`}
                    className={`relative block overflow-hidden ${
                      index === 0 ? "min-h-72" : "aspect-[16/10]"
                    }`}
                  >
                    <ManagedContentImage
                      src={post.cover_image_url}
                      alt={post.cover_image_alt}
                      sizes={index === 0 ? "(max-width: 1024px) 100vw, 40vw" : "(max-width: 1024px) 100vw, 30vw"}
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                      {post.category}
                    </p>
                    <h3 className="mt-4 font-heading text-2xl font-semibold leading-tight sm:text-3xl">
                      <Link
                        href={`/${locale}/blog/${post.slug}`}
                        className="transition-colors hover:text-primary"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-4 flex-1 leading-7 text-muted-foreground">
                      {post.excerpt}
                    </p>
                    <Link
                      href={`/${locale}/blog/${post.slug}`}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                    >
                      {labels.readArticle}
                      <ArrowRightIcon aria-hidden="true" className="size-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {galleryItems.length ? (
        <section className="public-page-hero-pattern border-t border-sidebar-border px-4 py-16 text-sidebar-foreground sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              title={labels.galleryTitle}
              description={labels.galleryDescription}
              href={`/${locale}/gallery`}
              linkLabel={labels.galleryLink}
              inverse
            />
            <div className="mt-10 grid gap-5 lg:grid-cols-12 lg:grid-rows-2">
              {galleryItems.map((item, index) => (
                <Link
                  key={item.id}
                  href={`/${locale}/gallery`}
                  className={`public-interactive-card group relative min-h-72 overflow-hidden rounded-3xl border border-sidebar-border bg-sidebar shadow-xl ${
                    index === 0
                      ? "lg:col-span-7 lg:row-span-2 lg:min-h-[35rem]"
                      : "lg:col-span-5 lg:min-h-[17rem]"
                  }`}
                >
                  <ManagedContentImage
                    src={item.image_url}
                    alt={item.image_alt}
                    sizes={index === 0 ? "(max-width: 1024px) 100vw, 58vw" : "(max-width: 1024px) 100vw, 42vw"}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-sidebar via-sidebar/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground ring-1 ring-white/15">
                      <ImagesIcon aria-hidden="true" className="size-4" />
                    </span>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
                      {item.category}
                    </p>
                    <h3 className="mt-2 max-w-xl font-heading text-2xl font-semibold sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-sidebar-foreground/75">
                      {item.caption}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
