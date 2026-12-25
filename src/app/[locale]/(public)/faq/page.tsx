import Link from "next/link";
import { notFound } from "next/navigation";

import { BreadcrumbTrail, breadcrumbSchema, faqSchema, JsonLd } from "@/components/public-site/seo-structured-data";
import { Button } from "@/components/ui/button";
import { faqGroups } from "@/content/faq";
import { metadataForPublicPage } from "@/content/public-seo";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getPublicPricingData } from "@/server/repositories/pricing-repository";

export const generateMetadata = metadataForPublicPage("faq");

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const groups = faqGroups(await getPublicPricingData());
  const breadcrumbs = [
    { name: "Home", href: `/${locale}` },
    { name: "Questions", href: `/${locale}/faq` },
  ];
  const related = [
    ["Courses", "courses"],
    ["Pricing", "pricing"],
    ["Teachers", "teachers"],
    ["Classes by country", "countries"],
    ["How it works", "how-it-works"],
  ] as const;

  return (
    <main id="main-content" lang="en" dir="ltr">
      {locale === defaultLocale ? (
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [breadcrumbSchema(breadcrumbs), faqSchema(groups.flatMap(({ items }) => items))] }} />
      ) : null}
      <section className="public-page-hero-pattern border-b border-sidebar-border text-sidebar-foreground">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <BreadcrumbTrail items={breadcrumbs} className="text-sidebar-foreground/70" />
          <h1 className="mt-6 max-w-3xl font-heading text-3xl leading-[1.1] font-semibold tracking-[-0.04em] sm:text-5xl">Online Shia Quran classes: your questions answered</h1>
          <p className="mt-5 max-w-2xl leading-7 text-sidebar-foreground/80 sm:text-lg sm:leading-8">Short answers about lessons, teachers, fees and the free trial.</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-14 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {groups.map(({ title, items }) => (
          <section key={title}>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{title}</h2>
            <dl className="mt-6 divide-y divide-border border-y border-border">
              {items.map(({ question, answer }) => (
                <div key={question} className="grid gap-2 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-10">
                  <dt className="font-heading text-lg leading-7 font-bold">{question}</dt>
                  <dd className="leading-7 text-muted-foreground">{answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        <section className="rounded-3xl bg-sidebar p-8 text-sidebar-foreground sm:p-10">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Try two days free</h2>
          <p className="mt-3 max-w-2xl leading-7 text-sidebar-foreground/80">Meet a teacher, find the right starting level, and ask anything that is not answered here.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button size="lg" variant="gold" asChild>
              <Link href={`/${locale}/free-trial`}>Book a free trial</Link>
            </Button>
            <Link href={`/${locale}/contact`} className="font-semibold underline underline-offset-4">Contact us</Link>
          </div>
          <nav aria-label="Related pages" className="mt-8 border-t border-sidebar-border pt-5 text-sm">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {related.map(([label, path]) => (
                <li key={path}><Link href={`/${locale}/${path}`} className="hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        </section>
      </div>
    </main>
  );
}
