import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  CheckIcon,
  Globe2Icon,
  HeartHandshakeIcon,
  LineChartIcon,
  MonitorPlayIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import { notFound } from "next/navigation";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AboutReasonCards } from "@/components/public-site/about-reason-cards";
import { IslamicStar } from "@/components/public-site/islamic-star";
import { academyProfile, faqSchema, JsonLd } from "@/components/public-site/seo-structured-data";
import { Button } from "@/components/ui/button";
import { aboutPageCopy as copy } from "@/content/about-page";
import { metadataForPublicPage } from "@/content/public-seo";
import { defaultLocale, isLocale } from "@/i18n/config";
import { siteUrl } from "@/lib/seo";

const differenceIcons = [
  SparklesIcon,
  LineChartIcon,
  HeartHandshakeIcon,
  Globe2Icon,
] as const;

export const generateMetadata = metadataForPublicPage("about");

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <main id="main-content" lang="en" dir="ltr">
      {locale === defaultLocale ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "AboutPage", url: siteUrl("/en/about"), mainEntity: { "@id": siteUrl("/#organization") } },
              academyProfile(),
              faqSchema(copy.faq.items),
            ],
          }}
        />
      ) : null}
      <section className="public-page-hero-pattern relative isolate overflow-hidden border-b border-sidebar-border text-sidebar-foreground">
        <div className="relative mx-auto flex min-h-[34rem] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              {copy.hero.eyebrow}
            </p>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              {copy.hero.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-sidebar-foreground/80 sm:text-lg">
              {copy.hero.description}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-20 lg:px-8">
          <div className="relative min-h-[25rem] overflow-hidden rounded-[2rem] bg-muted sm:min-h-[34rem]">
            <Image
              src="/images/hero-online-class.png"
              alt="An online Quran lesson connecting a student and teacher"
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <div className="space-y-5 text-base leading-8 text-muted-foreground">
              {copy.introduction.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="my-10 h-px bg-border" />
            <h2 className="max-w-2xl font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              {copy.modernApproach.title}
            </h2>
            <div className="mt-7 space-y-5 text-base leading-8 text-muted-foreground">
              {copy.modernApproach.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-warm-surface py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              {copy.reasons.title}
            </h2>
          </div>
          <AboutReasonCards items={copy.reasons.items} />
        </div>
      </section>

      <section className="bg-sidebar py-20 text-sidebar-foreground sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="max-w-3xl font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
            {copy.differences.title}
          </h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[2rem] bg-sidebar-border md:grid-cols-2 lg:grid-cols-4">
            {copy.differences.items.map((item, index) => {
              const Icon = differenceIcons[index];
              return (
                <article key={item.title} className="group bg-sidebar p-7 sm:p-9">
                  <IslamicStar icon={Icon} tone="glass" className="size-16" />
                  <h3 className="mt-7 font-heading text-xl font-semibold">
                    {item.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-sidebar-foreground/65">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
          {[copy.mission, copy.vision].map((section, index) => (
            <article key={section.title} className="group relative border-t-2 border-primary pt-8">
              <IslamicStar icon={index === 0 ? ShieldCheckIcon : MonitorPlayIcon} className="size-16" />
              <h2 className="mt-7 font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                {section.title}
              </h2>
              <div className="mt-6 space-y-5 text-base leading-8 text-muted-foreground">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y bg-warm-surface py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20 lg:px-8">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              {copy.digital.title}
            </h2>
            <div className="mt-7 space-y-5 text-base leading-8 text-muted-foreground">
              {copy.digital.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-10 border-s-2 border-gold ps-6">
              <h3 className="font-heading text-2xl font-semibold">
                {copy.digital.actionTitle}
              </h3>
              <p className="mt-2 max-w-xl leading-7 text-muted-foreground">
                {copy.digital.actionDescription}
              </p>
              <Button className="mt-6" size="lg" asChild>
                <Link href={`/${locale}/free-trial`}>
                  {copy.digital.action}
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative min-h-[27rem] overflow-hidden rounded-[2rem] bg-muted sm:min-h-[36rem]">
            <Image
              src="/images/shia-taleem-female-teacher.png"
              alt="A qualified Quran teacher leading an online class"
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:gap-20 lg:px-8">
          <div>
            <IslamicStar icon={BookOpenCheckIcon} className="size-16" />
            <h2 className="mt-7 font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
              {copy.foundations.title}
            </h2>
            <p className="mt-6 text-base leading-8 text-muted-foreground">
              {copy.foundations.description}
            </p>
            <p className="mt-4 text-base font-medium leading-8">
              {copy.foundations.lead}
            </p>
          </div>
          <div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {copy.foundations.steps.map((step) => (
                <li
                  key={step}
                  className="group flex min-h-16 items-center gap-3 rounded-xl border bg-warm-surface px-5 py-4 text-sm font-medium"
                >
                  <IslamicStar icon={CheckIcon} small />
                  {step}
                </li>
              ))}
            </ul>
            <p className="mt-7 rounded-2xl bg-primary px-6 py-5 text-sm leading-7 text-primary-foreground sm:text-base">
              {copy.foundations.conclusion}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t bg-warm-surface py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-5xl">
            {copy.faq.title}
          </h2>
          <Accordion type="single" collapsible className="mt-10 border-t border-border/80">
            {copy.faq.items.map((item, index) => (
              <AccordionItem key={item.question} value={`about-faq-${index}`}>
                <AccordionTrigger className="min-h-20 py-5 text-start text-base hover:no-underline sm:text-lg">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-3xl pb-6 text-sm leading-7 text-muted-foreground sm:text-base">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 lg:py-20">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
              {copy.digital.actionTitle}
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-primary-foreground/75">
              {copy.digital.actionDescription}
            </p>
          </div>
          <Button size="xl" variant="gold" asChild>
            <Link href={`/${locale}/free-trial`}>
              {copy.digital.action}
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
