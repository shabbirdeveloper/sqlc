"use client";

import { useSearchParams } from "next/navigation";

import { PublicRequestForm } from "@/components/public-site/public-request-form";
import type { PublicCopy } from "@/content/public-pages";
import type { Locale } from "@/i18n/config";
import { isRegion } from "@/i18n/regions";

type TrialRequestFormProps = {
  locale: Locale;
  copy: PublicCopy;
  /** Country slug to flag code, for the country pages that link here with `?country=`. */
  countryCodes: Readonly<Record<string, string>>;
};

/**
 * Reads the course, country and region from the link the visitor followed, in the browser,
 * so the free-trial page itself can be served as a static, cached page.
 */
export function TrialRequestForm({ locale, copy, countryCodes }: TrialRequestFormProps) {
  const searchParams = useSearchParams();
  const course = searchParams.get("course") ?? undefined;
  const countrySlug = searchParams.get("country");
  const region = searchParams.get("region");
  const countryCode = countrySlug && Object.hasOwn(countryCodes, countrySlug) ? countryCodes[countrySlug] : undefined;

  return (
    <PublicRequestForm
      kind="trial"
      locale={locale}
      copy={copy}
      defaultCourse={course}
      country={countrySlug && countryCode ? { slug: countrySlug, code: countryCode } : undefined}
      region={region && isRegion(region) ? region : undefined}
    />
  );
}
