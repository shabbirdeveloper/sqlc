import { notFound } from "next/navigation";

import { GoogleAnalytics } from "@/components/public-site/google-analytics";
import { NavigationProgress } from "@/components/public-site/navigation-progress";
import { PublicBottomNav } from "@/components/public-site/public-bottom-nav";
import { PublicFooter } from "@/components/public-site/public-footer";
import { PublicConversionTracking } from "@/components/public-site/public-conversion-tracking";
import { PublicHeader } from "@/components/public-site/public-header";
import { PremiumTouchFeedback } from "@/components/public-site/premium-touch-feedback";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeValue } = await params;

  if (!isLocale(localeValue)) {
    notFound();
  }

  const dictionary = await getDictionary(localeValue);

  return (
    <PremiumTouchFeedback>
      <NavigationProgress />
      <PublicHeader locale={localeValue} dictionary={dictionary} />
      {children}
      <PublicFooter locale={localeValue} dictionary={dictionary} />
      <PublicBottomNav locale={localeValue} />
      <PublicConversionTracking />
      <GoogleAnalytics locale={localeValue} />
    </PremiumTouchFeedback>
  );
}
