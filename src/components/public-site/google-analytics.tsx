"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";

import type { Locale } from "@/i18n/config";
import { measurementId, readConsent, saveConsent, subscribeToConsent, type AnalyticsConsent } from "@/lib/analytics-consent";

const consentCopy: Record<Locale, { title: string; body: string; accept: string; decline: string; privacy: string; settings: string }> = {
  en: {
    title: "Help us improve this website",
    body: "With your permission, Google Analytics uses cookies to show us which pages and buttons are used. It never receives what you type in our forms.",
    accept: "Allow",
    decline: "No thanks",
    privacy: "Privacy",
    settings: "Cookie settings",
  },
  ur: {
    title: "ویب سائٹ بہتر بنانے میں مدد کریں",
    body: "آپ کی اجازت سے گوگل اینالیٹکس کوکیز استعمال کرتا ہے تاکہ ہمیں معلوم ہو کہ کون سے صفحات اور بٹن استعمال ہوتے ہیں۔ فارم میں لکھی گئی معلومات اسے نہیں بھیجی جاتیں۔",
    accept: "اجازت ہے",
    decline: "نہیں، شکریہ",
    privacy: "رازداری",
    settings: "کوکیز کی ترتیبات",
  },
  ar: {
    title: "ساعدنا في تحسين الموقع",
    body: "بإذنك يستخدم Google Analytics ملفات تعريف الارتباط ليبيّن لنا الصفحات والأزرار المستخدمة. ولا يتلقى ما تكتبه في نماذجنا.",
    accept: "أوافق",
    decline: "لا، شكرًا",
    privacy: "الخصوصية",
    settings: "إعدادات ملفات تعريف الارتباط",
  },
  fa: {
    title: "به بهبود وب‌سایت کمک کنید",
    body: "با اجازه شما، Google Analytics از کوکی‌ها استفاده می‌کند تا بدانیم کدام صفحه‌ها و دکمه‌ها استفاده می‌شوند. آنچه در فرم‌ها می‌نویسید برای آن ارسال نمی‌شود.",
    accept: "اجازه می‌دهم",
    decline: "نه، ممنون",
    privacy: "حریم خصوصی",
    settings: "تنظیمات کوکی",
  },
};

type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [disableKey: `ga-disable-${string}`]: boolean };

function startAnalytics(id: string) {
  const analytics = window as unknown as AnalyticsWindow;
  analytics[`ga-disable-${id}`] = false;
  if (analytics.gtag) return;

  const dataLayer = (analytics.dataLayer ??= []);
  analytics.gtag = function gtag() {
    // Google's script reads the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  analytics.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  analytics.gtag("js", new Date());
  analytics.gtag("config", id, { allow_google_signals: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
}

function stopAnalytics(id: string) {
  (window as unknown as AnalyticsWindow)[`ga-disable-${id}`] = true;
}

function removeAnalyticsCookies() {
  const domain = location.hostname.replace(/^www\./, "");
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]!.trim();
    if (!/^_ga(_|$)/.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
  }
}

function useConsent(): AnalyticsConsent | null | undefined {
  // Undefined on the server, so the question never appears in the prerendered page.
  return useSyncExternalStore<AnalyticsConsent | null | undefined>(subscribeToConsent, readConsent, () => undefined);
}

/** Loads Google Analytics on public pages, only after the visitor allows it. */
export function GoogleAnalytics({ locale }: { locale: Locale }) {
  const consent = useConsent();

  useEffect(() => {
    if (!measurementId) return;
    const id = measurementId;
    if (consent === "granted") startAnalytics(id);
    if (consent === "denied") removeAnalyticsCookies();
    // Leaving the public site for a private portal, or withdrawing permission, stops all measurement.
    return () => stopAnalytics(id);
  }, [consent]);

  if (!measurementId || consent !== null) return null;
  const copy = consentCopy[locale];

  return (
    <section aria-label={copy.settings} className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-gold/40 bg-sidebar p-5 text-sidebar-foreground shadow-2xl sm:inset-x-6 sm:bottom-6">
      <p className="font-heading font-bold">{copy.title}</p>
      <p className="mt-1 text-sm leading-6 text-sidebar-foreground/85">
        {copy.body}{" "}
        <Link href={`/${locale}/privacy`} className="underline underline-offset-4">{copy.privacy}</Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {(["denied", "granted"] as const).map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => saveConsent(choice)}
            className="h-11 rounded-full border border-gold bg-sidebar px-4 text-sm font-semibold transition-colors outline-none hover:bg-gold hover:text-sidebar focus-visible:ring-3 focus-visible:ring-gold/60"
          >
            {choice === "granted" ? copy.accept : copy.decline}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Lets a visitor change their answer at any time. */
export function CookieSettingsButton({ locale }: { locale: Locale }) {
  if (!measurementId) return null;
  return (
    <button type="button" onClick={() => saveConsent(null)} className="transition-colors hover:text-sidebar-foreground">
      {consentCopy[locale].settings}
    </button>
  );
}
