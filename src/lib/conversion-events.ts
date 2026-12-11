import type { Region } from "@/i18n/regions";

type ConversionEvent =
  | "free_trial_submitted"
  | "contact_submitted"
  | "course_trial_click"
  | "regional_trial_click"
  | "whatsapp_click"
  | "phone_click";

type AnalyticsWindow = Window & {
  dataLayer?: Array<{ event: ConversionEvent; region?: Region }>;
};

export function trackConversion(event: ConversionEvent, region?: Region) {
  const analytics = window as AnalyticsWindow;
  analytics.dataLayer ??= [];
  analytics.dataLayer.push(region ? { event, region } : { event });
}
