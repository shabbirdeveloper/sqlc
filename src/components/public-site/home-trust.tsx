import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  CheckIcon,
  ClipboardCheckIcon,
  HeartHandshakeIcon,
  MessageCircleMoreIcon,
  ShieldCheckIcon,
  UserRoundCheckIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

const teacherStandardIcons = [
  BookOpenCheckIcon,
  UserRoundCheckIcon,
  MessageCircleMoreIcon,
  HeartHandshakeIcon,
  ClipboardCheckIcon,
  ShieldCheckIcon,
];

export function HomeTrust({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  return (
    <>
      <section id="teachers" className="border-b border-border/70 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-8">
          <div data-premium-hover="media" className="group relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-muted shadow-2xl shadow-foreground/10 sm:min-h-[30rem]">
            <Image
              src="/images/sqlc-quran-teacher.webp"
              alt={dictionary.home.teachersTitle}
              fill
              sizes="(min-width: 1280px) 480px, (min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <h2 className="max-w-2xl font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              {dictionary.home.teachersTitle}
            </h2>
            <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">
              {dictionary.home.teachersDescription}
            </p>

            <h3 className="mt-10 font-heading text-lg font-semibold tracking-tight">
              {dictionary.home.learnerTitle}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {dictionary.home.learnerDescription}
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
              {dictionary.home.learnerPoints.map((point, index) => {
                const Icon = teacherStandardIcons[index] ?? ShieldCheckIcon;
                return (
                  <li
                    key={point}
                    className="group public-page-hero-pattern relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-gold/25 p-4 text-sidebar-foreground shadow-[0_18px_40px_-28px_color-mix(in_oklab,var(--sidebar)_80%,transparent)] transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_26px_50px_-28px_color-mix(in_oklab,var(--sidebar)_90%,transparent)] sm:flex-row sm:items-center sm:p-5"
                  >
                    {/* Soft gold light in the corner that brightens on hover. */}
                    <span
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,color-mix(in_oklab,var(--gold)_24%,transparent),transparent_60%)] opacity-40 transition-opacity duration-500 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                    <span className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-white/10 text-gold transition-colors duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-sidebar [&_svg]:size-5">
                      <Icon aria-hidden="true" />
                    </span>
                    <span className="relative font-heading text-sm leading-snug font-bold tracking-tight text-white sm:text-base">
                      {point}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Button variant="outline" size="lg" className="mt-8" asChild>
              <Link href={`/${locale}/free-trial`}>
                {dictionary.home.viewAllTeachers}
                <ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="pricing" className="bg-sidebar py-20 text-sidebar-foreground sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_0.85fr] lg:gap-20 lg:px-8">
          <div className="max-w-xl">
            <h2 className="font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
              {dictionary.home.pricingTitle}
            </h2>
            <p className="mt-5 leading-7 text-sidebar-foreground/65">
              {dictionary.home.planDescription}
            </p>
          </div>

          <Card className="gap-7 bg-background py-8 text-foreground ring-white/10 shadow-2xl shadow-black/20">
            <CardHeader className="gap-3 px-7 sm:px-9">
              <CardTitle className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                {dictionary.home.planTitle}
              </CardTitle>
              <CardDescription className="leading-7">
                {dictionary.home.planDescription}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-7 sm:px-9">
              <Separator />
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {dictionary.home.planFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm leading-6">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <CheckIcon aria-hidden="true" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="px-7 sm:px-9">
              <Button size="xl" className="w-full sm:w-auto" asChild>
                <Link href={`/${locale}/free-trial`}>
                  {dictionary.home.viewPricing}
                  <ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </>
  );
}
