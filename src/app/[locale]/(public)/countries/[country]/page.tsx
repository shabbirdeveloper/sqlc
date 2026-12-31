import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarClockIcon,
  CheckIcon,
  ClockIcon,
  GiftIcon,
  LaptopIcon,
  MessageSquareTextIcon,
  type LucideIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react";

import { CountryFlag } from "@/components/countries/country-flag";
import { WhatsappIcon } from "@/components/countries/whatsapp-icon";
import { IslamicStar } from "@/components/public-site/islamic-star";
import { breadcrumbSchema, faqSchema, offersSchema, BreadcrumbTrail, JsonLd } from "@/components/public-site/seo-structured-data";
import { CountryFees } from "@/components/countries/country-fees";
import { countries, countryWhatsappHref, getCountry, type Country } from "@/content/countries";
import { feesByCurrency } from "@/content/faq";
import { priorityCountries } from "@/content/priority-countries";
import { defaultLocale, isLocale } from "@/i18n/config";
import { publicMetadata, siteName, siteUrl } from "@/lib/seo";
import { getPublicPricingData } from "@/server/repositories/pricing-repository";
import { getPublicCourses } from "@/server/repositories/public-site-repository";

type CountryParams = { params: Promise<{ locale: string; country: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return countries.map((country) => ({ country: country.slug }));
}

async function resolveCountry({ params }: CountryParams) {
  const { locale, country: slug } = await params;
  const country = getCountry(slug);
  if (!isLocale(locale) || !country) notFound();
  return { locale, country };
}

function pageTitle(country: Country) {
  return `Online Shia Quran Classes ${country.inPhrase}`;
}

function pageDescription(country: Country) {
  return `Live one-to-one Shia Quran and Islamic classes ${country.inPhrase} with qualified male and female teachers, in your local time. 2-day free trial.`;
}

export async function generateMetadata(props: CountryParams): Promise<Metadata> {
  const { country } = await resolveCountry(props);
  // Country pages are written in English, so every locale points at the English canonical page.
  const guide = priorityCountries[country.slug];
  const metadata = publicMetadata({
    locale: defaultLocale,
    path: `/countries/${country.slug}`,
    title: guide?.title ?? pageTitle(country),
    description: guide?.description ?? pageDescription(country),
  });
  if (!guide) return metadata;

  // The priority pages are the same offer for different English-speaking countries, so they name each other.
  // Visitors from any other country are sent to the country chooser.
  const languages = Object.fromEntries([
    ...Object.entries(priorityCountries).flatMap(([slug, entry]) => entry ? [[entry.hreflang, siteUrl(`/en/countries/${slug}`)]] : []),
    ["x-default", siteUrl("/en/countries")],
  ]);
  return { ...metadata, alternates: { ...metadata.alternates, languages } };
}

function faqFor(country: Country) {
  return [
    ...(priorityCountries[country.slug]?.questions ?? []),
    {
      question: `Can my child learn Quran online ${country.inPhrase}?`,
      answer: `Yes. Classes are live and one-to-one over video, so learners ${country.inPhrase} join from home on a laptop, tablet or phone at a time agreed in your local time.`,
    },
    {
      question: "Are female teachers available?",
      answer: "Yes. The academy has both qualified male and female teachers. Tell us your preference when you book the trial and we will match the learner with a suitable teacher.",
    },
    {
      question: "How does the 2-day free trial work?",
      answer: "The learner attends free live trial lessons on two days. The teacher assesses the starting level and recommends a course and weekly plan. No payment is taken for the trial.",
    },
    {
      question: "What time will the classes be?",
      answer: `${country.timeZones} ${country.scheduling}`,
    },
  ];
}

const highlights: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: LaptopIcon, title: "Live online classes", body: "One-to-one video lessons from home" },
  { icon: UsersRoundIcon, title: "Male & female teachers", body: "Choose the teacher you prefer" },
  { icon: CalendarClockIcon, title: "Your local time", body: "Classes agreed in your time zone" },
  { icon: GiftIcon, title: "2-day free trial", body: "Try two lessons before you decide" },
];

export default async function CountryPage(props: CountryParams) {
  const { locale, country } = await resolveCountry(props);
  const guide = priorityCountries[country.slug];
  const [catalog, pricing] = await Promise.all([getPublicCourses(), guide ? getPublicPricingData() : null]);
  const courses = country.courseSlugs
    .map((slug) => catalog.find((course) => course.slug === slug))
    .filter((course) => course !== undefined);
  const whatsappHref = countryWhatsappHref(country);
  const trialHref = `/${locale}/free-trial?country=${country.slug}`;
  const faq = faqFor(country);
  const breadcrumbs = [
    { name: "Home", href: `/${locale}` },
    { name: "Countries", href: `/${locale}/countries` },
    { name: country.names.en, href: `/${locale}/countries/${country.slug}` },
  ];

  return (
    <main id="main-content" lang="en" dir="ltr">
      {locale === defaultLocale ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              breadcrumbSchema(breadcrumbs),
              {
                "@type": "Service",
                name: pageTitle(country),
                serviceType: "Online Shia Quran classes",
                url: siteUrl(`/en/countries/${country.slug}`),
                areaServed: { "@type": "Country", name: country.names.en },
                provider: { "@type": "EducationalOrganization", "@id": siteUrl("/#organization"), name: siteName, url: siteUrl("/") },
                ...(guide && pricing ? { offers: offersSchema(feesByCurrency(pricing).filter(({ code }) => code === guide.currency)) } : {}),
              },
              faqSchema(faq),
            ],
          }}
        />
      ) : null}

      {/* Hero */}
      <section className="public-page-hero-pattern relative overflow-hidden border-b border-sidebar-border text-sidebar-foreground">
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-8 lg:py-24">
          <div className="min-w-0">
            <BreadcrumbTrail items={breadcrumbs} className="text-sidebar-foreground/60" />
            <div className="mt-6 flex items-center gap-3">
              <CountryFlag code={country.code} name={country.names.en} className="w-10 ring-white/30" />
              <p className="text-xs font-semibold tracking-[0.22em] text-gold uppercase">{country.names.en}</p>
            </div>
            <h1 className="mt-5 max-w-3xl font-heading text-3xl leading-[1.08] font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              {pageTitle(country)}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-sidebar-foreground/75 sm:text-lg sm:leading-8">{country.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-conversion="country_whatsapp_click"
                data-country={country.slug}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25d366] px-6 text-sm font-semibold text-[#073b2a] transition-colors hover:bg-[#2fe377]"
              >
                <WhatsappIcon className="size-5" />
                Chat on WhatsApp
              </a>
              <Link
                href={trialHref}
                data-conversion="country_trial_click"
                data-country={country.slug}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-sidebar transition-colors hover:bg-gold/90"
              >
                Book the 2-day free trial
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          {/* Flag with an at-a-glance panel. */}
          <div className="relative hidden w-[22rem] lg:block">
            <div className="group/flag rotate-[-3deg] rounded-[1.75rem] border border-white/15 bg-white/[0.06] p-3 shadow-[0_40px_80px_-40px_rgb(0_0_0_/_60%)] backdrop-blur-sm transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rotate-0">
              <div className="overflow-hidden rounded-[1.25rem]">
                <CountryFlag
                  code={country.code}
                  name={country.names.en}
                  className="w-full rounded-none ring-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/flag:scale-[1.06]"
                />
              </div>
            </div>
            <dl className="relative -mt-10 ms-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 shadow-[0_30px_60px_-30px_rgb(0_0_0_/_70%)] ring-1 ring-white/15 backdrop-blur-xl">
              {[
                ["Time zone", country.zoneShort],
                ["Classes", "Live · 1-to-1"],
                ["Teachers", "Male & female"],
                ["Free trial", "2 days"],
              ].map(([label, value]) => (
                <div key={label} className="bg-sidebar/80 px-4 py-3">
                  <dt className="text-[0.65rem] font-semibold tracking-[0.18em] text-gold uppercase">{label}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-sidebar-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="relative z-10 border-b border-border/70 bg-warm-surface pt-px">
        <ul className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:-mt-12 lg:grid-cols-4 lg:px-8 lg:pt-0">
          {highlights.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="group flex items-center gap-4 rounded-2xl border border-primary/10 bg-card p-4 shadow-[0_18px_40px_-32px_rgb(0_0_0_/_45%)] transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_26px_50px_-30px_color-mix(in_oklab,var(--primary)_50%,transparent)]"
            >
              <IslamicStar icon={Icon} />
              <div>
                <p className="font-heading font-bold tracking-tight">{title}</p>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Courses */}
      <section className="border-b border-border/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Quran & Islamic courses {country.inPhrase}</h2>
              <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                Popular choices for families {country.inPhrase}. Every course is available online, and the trial helps choose the right starting level.
              </p>
            </div>
            <Link href={`/${locale}/courses`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-sidebar">
              All courses <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <li key={course.slug}>
                <Link
                  href={`/${locale}/courses/${course.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-primary/10 bg-card p-6 transition-[transform,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_30px_60px_-34px_color-mix(in_oklab,var(--primary)_45%,transparent)]"
                >
                  <IslamicStar icon={BookOpenIcon} />
                  <h3 className="mt-5 font-heading text-lg font-bold tracking-tight">{course.title}</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">{course.summary}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5 text-xs font-medium text-muted-foreground">
                    <span className="rounded-full bg-muted px-2.5 py-1">{course.level}</span>
                    <span className="rounded-full bg-muted px-2.5 py-1">{course.ageGroup}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1">
                      <ClockIcon className="size-3" aria-hidden="true" />
                      {course.duration}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {guide ? (
        <section className="border-b border-border/70 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="max-w-3xl font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Learning the Quran online {country.inPhrase}</h2>
            <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {guide.sections.map(({ title, body }) => (
                <div key={title} className="border-s-2 border-gold/60 ps-5">
                  <h3 className="font-heading text-xl font-bold tracking-tight">{title}</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {guide && pricing ? <CountryFees locale={locale} country={country} currency={guide.currency} pricing={pricing} /> : null}

      {/* Teachers + online classes */}
      <section className="border-b border-border/70 bg-warm-surface py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <article className="group group/card relative overflow-hidden rounded-3xl border border-primary/10 bg-card p-7 transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_34px_70px_-40px_color-mix(in_oklab,var(--primary)_50%,transparent)] sm:p-9">
            <IslamicStar icon={UsersRoundIcon} className="size-16" />
            <h2 className="mt-6 font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Qualified male and female teachers</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Families {country.inPhrase} can choose a qualified male or female teacher. Many parents prefer a female teacher for daughters and young children, and adult learners can ask for the teacher they feel most comfortable with.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ["Female teachers", "For girls, sisters and young children"],
                ["Male teachers", "For boys, brothers and adult learners"],
              ].map(([title, body]) => (
                <div key={title} className="group/option flex items-start gap-3 rounded-2xl border border-primary/10 bg-warm-surface/50 p-4 transition-colors duration-300 hover:border-primary/40 hover:bg-warm-surface">
                  <IslamicStar icon={UserRoundIcon} small className="size-10" />
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="text-sm text-muted-foreground">{body}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href={`/${locale}/teachers`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-sidebar">
              Meet our teachers <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="group group/card relative overflow-hidden rounded-3xl border border-primary/10 bg-card p-7 transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_34px_70px_-40px_color-mix(in_oklab,var(--primary)_50%,transparent)] sm:p-9">
            <IslamicStar icon={LaptopIcon} className="size-16" />
            <h2 className="mt-6 font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Online classes from home</h2>
            <ul className="mt-5 space-y-1">
              {[
                "Live one-to-one video lessons with your teacher",
                "Join on a laptop, tablet or phone with a stable internet connection",
                "Lesson times agreed in your local time",
                "Teacher feedback and progress families can follow",
              ].map((item) => (
                <li key={item} className="group/row -mx-3 flex items-start gap-3 rounded-xl px-3 py-1.5 leading-7 transition-colors duration-300 hover:bg-warm-surface">
                  <IslamicStar icon={CheckIcon} small className="size-7" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl border border-gold/25 bg-gradient-to-br from-warm-surface to-card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-primary">
                <CalendarClockIcon className="size-4" aria-hidden="true" />
                Time zones {country.inPhrase}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{country.timeZones}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{country.scheduling}</p>
            </div>
          </article>
        </div>
      </section>

      {/* Admission */}
      <section className="border-b border-border/70 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:px-8">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">How admission works</h2>
            <ol className="relative mt-8 space-y-2 before:absolute before:inset-y-6 before:start-[1.25rem] before:w-px before:bg-gradient-to-b before:from-primary/30 before:via-gold/40 before:to-transparent">
              {[
                ["Contact us", "Message us on WhatsApp or fill in the free trial form."],
                ["Match a teacher", "We match the learner with a suitable male or female teacher and confirm trial times in your local time."],
                ["2-day free trial", "The learner attends free trial lessons on two days, and the teacher assesses the starting level."],
                ["Choose a plan", "Review the recommended course, weekly schedule and monthly fee."],
                ["Start classes", "Regular live classes begin at the agreed times."],
              ].map(([title, body], index) => (
                <li key={title} className="group group/step relative flex gap-5 rounded-2xl py-3 pe-4 transition-colors duration-300 hover:bg-warm-surface/70">
                  <IslamicStar small className="z-10 size-10">{index + 1}</IslamicStar>
                  <div>
                    <h3 className="font-heading text-lg font-bold tracking-tight transition-colors duration-300 group-hover/step:text-primary">{title}</h3>
                    <p className="mt-1 leading-7 text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside className="h-fit rounded-3xl border border-primary/10 bg-card p-7 shadow-[0_30px_60px_-45px_rgb(0_0_0_/_45%)] sm:p-8 lg:sticky lg:top-28">
            <h3 className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight">
              <MessageSquareTextIcon className="size-5 text-primary" aria-hidden="true" />
              What to share with us
            </h3>
            <ul className="mt-5 space-y-3 text-muted-foreground">
              {[
                "Learner’s name and age",
                "Current Quran reading level",
                "The course you are interested in",
                "Preferred days and times (local time)",
                "Male or female teacher preference",
                "A parent or guardian’s contact for learners under 18",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckIcon className="mt-1 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
              {country.fees}{" "}
              <Link href={`/${locale}/pricing`} className="font-semibold text-primary underline underline-offset-4">
                See pricing
              </Link>
            </p>
          </aside>
        </div>
      </section>

      {/* Free trial */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="public-page-hero-pattern relative overflow-hidden rounded-[2rem] p-8 text-sidebar-foreground sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-gold uppercase">
                  <GiftIcon className="size-3.5" aria-hidden="true" />
                  Free for 2 days
                </span>
                <h2 className="mt-5 font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Start with a 2-day free trial</h2>
                <p className="mt-3 max-w-2xl leading-7 text-sidebar-foreground/75">
                  Try live lessons on two days before choosing a plan. No payment is taken for the trial, and the teacher will recommend the right course for the learner.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-conversion="country_whatsapp_click"
                  data-country={country.slug}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25d366] px-6 text-sm font-semibold text-[#073b2a] transition-colors hover:bg-[#2fe377]"
                >
                  <WhatsappIcon className="size-5" />
                  WhatsApp us
                </a>
                <Link
                  href={trialHref}
                  data-conversion="country_trial_click"
                  data-country={country.slug}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-sidebar transition-colors hover:bg-gold/90"
                >
                  Book free trial
                  <ArrowRightIcon className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-border/70 bg-warm-surface py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-border rounded-3xl border border-primary/10 bg-card">
            {faq.map(({ question, answer }) => (
              <details key={question} className="group p-6 transition-colors duration-300 hover:bg-warm-surface/60 open:bg-warm-surface/40 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-semibold">
                  {question}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/15 text-primary transition-transform duration-300 group-open:rotate-45 group-open:border-primary group-open:bg-primary group-open:text-primary-foreground group-hover:border-primary/40" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-7 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Looking for another country?{" "}
            <Link href={`/${locale}/countries`} className="font-semibold text-primary underline underline-offset-4">
              See all countries
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
