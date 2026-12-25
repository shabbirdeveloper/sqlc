export type ConversionEvent =
  | "free_trial_submitted"
  | "contact_submitted"
  | "course_trial_click"
  | "regional_trial_click"
  | "country_trial_click"
  | "whatsapp_click"
  | "phone_click";

type AnalyticsWindow = Window & { gtag?: (...args: unknown[]) => void };

/** Sends an event to Google Analytics. Does nothing until the visitor has accepted analytics. */
export function trackConversion(event: ConversionEvent, country?: string) {
  (window as AnalyticsWindow).gtag?.("event", event, country ? { country_page: country } : {});
}

const linkEvents: readonly string[] = ["course_trial_click", "regional_trial_click", "country_trial_click"] satisfies ConversionEvent[];

/** The event for a clicked link, or null when the link is not a sign of interest in enrolling. */
export function conversionForLink(link: Pick<HTMLAnchorElement, "dataset" | "protocol" | "hostname">): { event: ConversionEvent; country?: string } | null {
  const country = link.dataset.country ?? link.dataset.region;
  if (link.hostname === "wa.me") return { event: "whatsapp_click", country };
  if (link.protocol === "tel:") return { event: "phone_click", country };
  const event = link.dataset.conversion;
  return event && linkEvents.includes(event) ? { event: event as ConversionEvent, country } : null;
}
