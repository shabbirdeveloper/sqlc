import Link from "next/link";

import type { Country } from "@/content/countries";
import type { Locale } from "@/i18n/config";
import type { PricingData } from "@/server/repositories/pricing-repository";

/** Current monthly fees in the country's own currency, read from the same data as the pricing page. */
export function CountryFees({ locale, country, currency, pricing }: { locale: Locale; country: Country; currency: string; pricing: PricingData }) {
  const currencyDetails = pricing.currencies.find(({ code }) => code === currency);
  const plans = pricing.packages.flatMap((plan) => {
    const price = plan.prices.find(({ currency_code }) => currency_code === currency);
    return price ? [{ ...plan, amount: price.amount }] : [];
  });
  if (!currencyDetails || !plans.length) return null;

  const format = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2, trailingZeroDisplay: "stripIfInteger" });

  return (
    <section className="border-b border-border/70 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Online Quran class fees {country.inPhrase}</h2>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          Monthly fees for one student in {currencyDetails.name} ({currency}). The 2-day trial is free.
        </p>
        <div className="mt-8 overflow-hidden rounded-3xl border border-primary/10 bg-card">
          <table className="w-full text-start">
            <thead className="bg-sidebar text-sm text-sidebar-foreground">
              <tr>
                <th scope="col" className="px-4 py-4 text-start font-semibold sm:px-6">Classes a month</th>
                <th scope="col" className="px-4 py-4 text-start font-semibold sm:px-6">Each class</th>
                <th scope="col" className="px-4 py-4 text-end font-semibold sm:px-6">Monthly fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {plans.map((plan) => (
                <tr key={plan.id}>
                  <th scope="row" className="px-4 py-4 text-start font-semibold sm:px-6">{plan.classes_per_month} classes</th>
                  <td className="px-4 py-4 text-muted-foreground sm:px-6">{plan.class_duration_minutes} minutes</td>
                  <td className="px-4 py-4 text-end text-lg font-bold text-primary tabular-nums sm:px-6">{currencyDetails.symbol}{format.format(plan.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 leading-7 text-muted-foreground">
          Enrolling two or more children? See the{" "}
          <Link href={`/${locale}/pricing#family-package`} className="font-semibold text-primary underline underline-offset-4">Family Package</Link>
          {" "}or{" "}
          <Link href={`/${locale}/pricing`} className="font-semibold text-primary underline underline-offset-4">compare every plan</Link>.
        </p>
      </div>
    </section>
  );
}
