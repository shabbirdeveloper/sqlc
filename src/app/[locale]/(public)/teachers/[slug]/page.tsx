import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2Icon } from "lucide-react";

import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { academyOrganization, breadcrumbSchema, BreadcrumbTrail, JsonLd } from "@/components/public-site/seo-structured-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicCopy } from "@/content/public-pages";
import { defaultLocale, isLocale } from "@/i18n/config";
import { publicMetadata, siteUrl } from "@/lib/seo";
import { getPublicTeacher } from "@/server/repositories/public-site-repository";

type TeacherParams = { params: Promise<{ locale: string; slug: string }> };

/** Nothing at build time: each page is built on its first visit, then reused. */
export function generateStaticParams() {
  return [];
}

async function getPageTeacher({ params }: TeacherParams) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const teacher = await getPublicTeacher(slug);
  if (!teacher) notFound();
  return { locale, teacher };
}

export async function generateMetadata(props: TeacherParams): Promise<Metadata> {
  const { teacher } = await getPageTeacher(props);
  return publicMetadata({
    locale: defaultLocale,
    path: `/teachers/${teacher.slug}`,
    title: `${teacher.display_name} – Teacher Profile`,
    description: teacher.headline,
  });
}

export default async function TeacherDetailPage(props: TeacherParams) {
  const { locale, teacher } = await getPageTeacher(props);
  const copy = getPublicCopy(locale);
  const breadcrumbs = [
    { name: "Home", href: `/${locale}` },
    { name: "Teachers", href: `/${locale}/teachers` },
    { name: teacher.display_name, href: `/${locale}/teachers/${teacher.slug}` },
  ];

  return (
    <main id="main-content">
      {locale === defaultLocale ? <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbSchema(breadcrumbs),
          {
            "@type": "ProfilePage",
            url: siteUrl(`/en/teachers/${teacher.slug}`),
            mainEntity: {
              "@type": "Person",
              name: teacher.display_name,
              description: teacher.headline,
              knowsAbout: teacher.subjects,
              knowsLanguage: teacher.languages,
              affiliation: academyOrganization(),
            },
          },
        ],
      }} /> : null}
      <PublicPageHero
        eyebrow={copy.hero.teachers[0]}
        title={teacher.display_name}
        description={teacher.headline}
        actions={<Button variant="secondary" asChild><Link href={`/${locale}/free-trial`}>{copy.labels.choosePlan}</Link></Button>}
      />
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <BreadcrumbTrail items={breadcrumbs} className="text-muted-foreground" />
      </div>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_0.7fr] lg:px-8">
        <Card>
          <CardHeader><CardTitle>{copy.labels.biography}</CardTitle></CardHeader>
          <CardContent className="leading-8 text-muted-foreground">{teacher.biography}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2Icon className="size-5 text-primary" aria-hidden="true" />
              Verified public profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {[...new Set([...teacher.subjects, ...teacher.languages, ...teacher.age_groups])].map((item) => (
                <Badge key={item} variant="secondary">{item}</Badge>
              ))}
            </div>
            {teacher.years_experience !== null ? <p>{teacher.years_experience} years of teaching experience</p> : null}
            {teacher.availability_summary ? <p>{teacher.availability_summary}</p> : null}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
