import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CourseDetail } from "@/components/public-site/course-detail";
import { academyOrganization, breadcrumbSchema, faqSchema, JsonLd } from "@/components/public-site/seo-structured-data";
import { courseQuestions } from "@/content/course-questions";
import { courseSearchFocus } from "@/content/course-search-focus";
import { courseSearchTitle } from "@/content/course-search-titles";
import { getPublicCopy } from "@/content/public-pages";
import { defaultLocale, isLocale } from "@/i18n/config";
import { publicMetadata, searchDescription, shareImageUrl, siteUrl } from "@/lib/seo";
import { getPublicCourse, getRelatedPublicCourses } from "@/server/repositories/public-site-repository";

type CourseParams = { params: Promise<{ locale: string; slug: string }> };

/** Nothing at build time: each page is built on its first visit, then reused. */
export function generateStaticParams() {
  return [];
}

async function getPageCourse({ params }: CourseParams) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const course = await getPublicCourse(slug);
  if (!course) notFound();
  return { locale, course };
}

export async function generateMetadata(props: CourseParams): Promise<Metadata> {
  const { course } = await getPageCourse(props);
  const focus = courseSearchFocus[course.slug];
  return publicMetadata({
    locale: defaultLocale,
    path: `/courses/${course.slug}`,
    title: courseSearchTitle(course),
    description: focus?.description ?? searchDescription(course.summary, "Live one-to-one online lessons with male and female teachers. Book a free trial."),
  });
}

export default async function CourseDetailPage(props: CourseParams) {
  const { locale, course } = await getPageCourse(props);
  const relatedCourses = await getRelatedPublicCourses(course);
  const breadcrumbs = [
    { name: "Home", href: `/${locale}` },
    { name: "Courses", href: `/${locale}/courses` },
    { name: course.title, href: `/${locale}/courses/${course.slug}` },
  ];

  return (
    <main id="main-content" lang="en">
      {locale === defaultLocale ? <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbSchema(breadcrumbs),
          {
            "@type": "Course",
            "@id": siteUrl(`/en/courses/${course.slug}#course`),
            url: siteUrl(`/en/courses/${course.slug}`),
            name: course.title,
            description: course.summary,
            image: shareImageUrl(course.coverImage),
            provider: academyOrganization(),
          },
          faqSchema(courseQuestions(course)),
        ],
      }} /> : null}
      <CourseDetail course={course} locale={locale} copy={getPublicCopy(locale)} breadcrumbs={breadcrumbs} relatedCourses={relatedCourses} searchLabel={courseSearchFocus[course.slug]?.label} />
    </main>
  );
}
