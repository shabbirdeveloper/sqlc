"use client";

import { useState } from "react";
import { CheckIcon, UserRoundIcon, UsersRoundIcon } from "lucide-react";

import { WhatsappIcon } from "@/components/countries/whatsapp-icon";
import plaque from "@/components/public-site/islamic-plaque.module.css";
import { IslamicStar } from "@/components/public-site/islamic-star";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { whatsappNumber } from "@/content/contact";
import { familyFee, familyPackageCopy, resolveFamilyFee, type FamilyTier } from "@/content/family-package";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import type { PricingCurrency, PricingPackage } from "@/server/repositories/pricing-repository";

export function FamilyPackage({
  locale,
  packages,
  currencies,
  tiers,
}: {
  locale: Locale;
  packages: PricingPackage[];
  currencies: PricingCurrency[];
  tiers: FamilyTier[];
}) {
  const copy = familyPackageCopy[locale];
  const visibleTiers = tiers.filter((tier) => tier.is_visible);
  const [currencyCode, setCurrencyCode] = useState(currencies[0]?.code);
  const currency = currencies.find((item) => item.code === currencyCode) ?? currencies[0];

  const plans = packages.flatMap((item) => {
    const price = item.prices.find((entry) => entry.currency_code === currency?.code && entry.is_active);
    return price ? [{ id: item.id, classes: item.classes_per_month, amount: price.amount }] : [];
  });

  const showFees = Boolean(currency && plans.length && visibleTiers.length);

  const formatFee = (amount: number) =>
    `${currency?.symbol ?? ""}${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;

  return (
    <section id="family-package" className="scroll-mt-28 border-y border-border/70 bg-warm-surface px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {showFees ? (
          <>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-primary">{copy.eyebrow}</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{copy.title}</h2>
                <p className="mt-4 leading-7 text-muted-foreground">{copy.description}</p>
              </div>
              <fieldset className="min-w-0">
                <legend className="mb-2 text-sm font-medium text-muted-foreground">{copy.currency}</legend>
                <div className="flex flex-wrap gap-2" dir="ltr">
                  {currencies.map((item) => (
                    <label
                      key={item.code}
                      className="flex h-11 cursor-pointer items-center rounded-full border border-primary/20 bg-background px-4 text-sm font-semibold text-primary transition-colors hover:border-primary has-checked:border-sidebar has-checked:bg-sidebar has-checked:text-white has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                    >
                      <input
                        type="radio"
                        name="family-currency"
                        value={item.code}
                        checked={item.code === currency?.code}
                        onChange={() => setCurrencyCode(item.code)}
                        className="sr-only"
                      />
                      {item.code}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="mt-10 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
              {visibleTiers.map((tier) => {
                const students = tier.student_count;
                return (
                <Card
                  key={students}
                  data-premium-interactive="true"
                  className="group h-full bg-sidebar text-sidebar-foreground ring-1 ring-sidebar-border shadow-xl shadow-sidebar/10"
                >
                  <CardHeader className="gap-4 px-6 pt-7">
                    <IslamicStar icon={UsersRoundIcon} tone="glass" />
                    <CardTitle className="text-xl font-semibold text-sidebar-foreground">
                      <h3>{copy.students(students)}</h3>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-6 px-6">
                    <ul className="flex flex-col gap-3 border-t border-sidebar-border pt-5">
                      {copy.points.map((point) => (
                        <li key={point} className="flex gap-3 text-sm leading-5 text-sidebar-foreground/85">
                          <IslamicStar icon={CheckIcon} small tone="glass" className="-mt-0.5 size-6" />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-auto divide-y divide-sidebar-border rounded-xl bg-sidebar-accent/70 px-4 ring-1 ring-sidebar-border">
                      {plans.map((plan) => {
                        const regular = familyFee(plan.amount, students);
                        const fee = resolveFamilyFee(tier, plan.id, currency?.code ?? "", plan.amount);
                        return (
                        <li key={plan.id} className="py-3">
                          <p className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold whitespace-nowrap text-sidebar-foreground">{copy.classesTotal(plan.classes * students)}</span>
                            <bdi className="font-heading text-base font-bold text-gold tabular-nums">{formatFee(fee)}</bdi>
                          </p>
                          <p className="mt-0.5 flex items-baseline justify-between gap-3 text-xs text-sidebar-foreground/70">
                            <span>{copy.classesEach(plan.classes)}</span>
                            <span className="flex gap-1.5">
                              {fee < regular ? <s><bdi>{formatFee(regular)}</bdi></s> : null}
                              {copy.perMonth}
                            </span>
                          </p>
                        </li>
                        );
                      })}
                    </ul>
                  </CardContent>
                  <CardFooter className="border-sidebar-border bg-sidebar-accent/45 p-4">
                    <Button className="w-full" size="lg" asChild>
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(copy.message(students))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <WhatsappIcon className="size-4" />
                        {copy.action}
                      </a>
                    </Button>
                  </CardFooter>
                </Card>
                );
              })}
            </div>
          </>
        ) : null}

        <div className={cn("grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14", showFees && "mt-16")}>
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{copy.teachersTitle}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{copy.teachersDescription}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {copy.teachers.map((teacher) => (
              <li key={teacher.title} className={`${plaque.plaque} group flex items-center gap-4 px-5 py-5`}>
                <span className={plaque.frame} aria-hidden="true" />
                <span className={`${plaque.surface} public-page-hero-pattern`} aria-hidden="true" />
                <IslamicStar icon={UserRoundIcon} tone="glass" />
                <div>
                  <h3 className="font-heading text-base font-bold text-white">{teacher.title}</h3>
                  <p className="mt-1 text-sm leading-5 text-white/80">{teacher.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
