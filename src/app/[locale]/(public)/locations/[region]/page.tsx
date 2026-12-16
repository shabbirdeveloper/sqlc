import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { notFound } from "next/navigation";

import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { breadcrumbSchema, BreadcrumbTrail, JsonLd } from "@/components/public-site/seo-structured-data";
import { Button } from "@/components/ui/button";
import { internationalGuides } from "@/content/international-guides";
import { defaultLocale, isLocale } from "@/i18n/config";
import { internationalRegions, isRegion } from "@/i18n/regions";
import { publicMetadata } from "@/lib/seo";
import { getPublicCourses } from "@/server/repositories/public-site-repository";

type GuideParams = { params: Promise<{ locale: string; region: string }> };

export function generateStaticParams() {
  return internationalRegions.map((region) => ({ region }));
}

async function getGuide({ params }: GuideParams) {
  const { locale, region } = await params;
  if (!isLocale(locale) || !isRegion(region)) notFound();
  return { locale, region, guide: internationalGuides[region] };
}

export async function generateMetadata(props: GuideParams): Promise<Metadata> {
  const { region, guide } = await getGuide(props);
  return publicMetadata({
    locale: defaultLocale,
    path: `/locations/${region}`,
    title: guide.title,
    description: guide.description,
  });
}

export default async function InternationalGuidePage(props: GuideParams) {
  const { locale, region, guide } = await getGuide(props);
  const catalog = await getPublicCourses();
  const suggestedCourses = catalog.filter(({ slug }) => guide.courseSlugs.includes(slug));
  const breadcrumbs = [
    { name: "Home", href: `/${locale}` },
    { name: guide.title, href: `/${locale}/locations/${region}` },
  ];
  const trialHref = `/${locale}/free-trial?region=${region}`;

  return (
    <main id="main-content" lang="en" dir="ltr">
      {locale === defaultLocale ? <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbSchema(breadcrumbs),
          {
            "@type": "FAQPage",
            mainEntity: guide.questions.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          },
        ],
      }} /> : null}
      <PublicPageHero
        eyebrow={guide.label}
        title={guide.title}
        description={guide.description}
        actions={
          <Button variant="secondary" size="lg" asChild>
            <Link href={trialHref} data-conversion="regional_trial_click" data-region={region}>
              Book a free trial <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        }
      />
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-14">
        <BreadcrumbTrail items={breadcrumbs} className="text-muted-foreground" />
        <section className="grid gap-6 rounded-2xl border bg-warm-surface p-5 sm:grid-cols-2 sm:p-8">
          <div>
            <h2 className="font-heading text-xl font-semibold">Choose a time that works</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{guide.scheduling}</p>
          </div>
          <div>
            <h2 className="font-heading text-xl font-semibold">Compare class plans</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{guide.fees}</p>
            <Link href={`/${locale}/pricing`} className="mt-3 inline-block font-medium text-primary underline underline-offset-4">See current pricing</Link>
          </div>
        </section>
        <section>
          <h2 className="font-heading text-2xl font-semibold">Find the right Quran or Islamic studies course</h2>
          {suggestedCourses.length ? (
            <ul className="mt-4 divide-y border-y">
              {suggestedCourses.map(({ slug, title, summary }) => (
                <li key={slug} className="py-4">
                  <Link href={`/${locale}/courses/${slug}`} className="font-semibold text-primary underline underline-offset-4">{title}</Link>
                  <p className="mt-1 leading-7 text-muted-foreground">{summary}</p>
                </li>
              ))}
            </ul>
          ) : null}
          <Link href={`/${locale}/courses`} className="mt-4 inline-block font-medium text-primary underline underline-offset-4">Explore all courses</Link>
        </section>
        <section>
          <h2 className="font-heading text-2xl font-semibold">What happens after I request a trial?</h2>
          <ol className="mt-4 list-decimal space-y-3 ps-5 leading-7 text-muted-foreground">
            <li>Share the learner’s age, goals and availability in the trial form.</li>
            <li>Confirm a teacher and lesson time with the academy. The free trial helps the teacher assess the learner’s starting level.</li>
            <li>Discuss the recommended course and review the schedule and fees before choosing a plan.</li>
          </ol>
          <p className="mt-4 leading-7 text-muted-foreground">
            See <Link href={`/${locale}/how-it-works`} className="text-primary underline underline-offset-4">how online classes work</Link> or read the academy’s <Link href={`/${locale}/safeguarding`} className="text-primary underline underline-offset-4">safeguarding information</Link>.
          </p>
        </section>
        <section>
          <h2 className="font-heading text-2xl font-semibold">Frequently asked questions</h2>
          <dl className="mt-5 grid gap-5 leading-7">
            {guide.questions.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-semibold">{question}</dt>
                <dd className="mt-1 text-muted-foreground">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href={trialHref} data-conversion="regional_trial_click" data-region={region}>Request a free trial</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href={`/${locale}/contact`}>Ask the academy</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
