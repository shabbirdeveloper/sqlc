export type AnalyticsConsent = "granted" | "denied";

const storageKey = "analytics-consent";
const changeEvent = "analytics-consent-change";

/** The Google Analytics 4 measurement ID, or null when it is missing or malformed. */
export function parseMeasurementId(value: string | undefined): string | null {
  const id = value?.trim() ?? "";
  return /^G-[A-Z0-9]+$/.test(id) ? id : null;
}

export const measurementId = parseMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);

export function readConsent(): AnalyticsConsent | null {
  try {
    const value = localStorage.getItem(storageKey);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    // Storage is blocked, so a choice could not be remembered: keep analytics off and do not ask on every page.
    return "denied";
  }
}

/** Saves the visitor's choice. Null forgets it, which shows the question again. */
export function saveConsent(value: AnalyticsConsent | null): void {
  try {
    if (value) localStorage.setItem(storageKey, value);
    else localStorage.removeItem(storageKey);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function subscribeToConsent(onChange: () => void): () => void {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}
