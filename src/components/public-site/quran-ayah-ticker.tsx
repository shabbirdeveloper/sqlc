import { sacredQuotes, sacredQuotesLabel } from "@/content/sacred-quotes";
import { getTextDirection, type Locale } from "@/i18n/config";

import styles from "./quran-ayah-ticker.module.css";

function QuoteRow({ locale }: { locale: Locale }) {
  const direction = getTextDirection(locale);

  return sacredQuotes.map(({ id, arabic, copy }) => (
    <span key={id} className="flex shrink-0 items-center gap-4 pe-12 sm:gap-6 sm:pe-16">
      <span
        lang="ar"
        dir="rtl"
        className="font-arabic text-xl leading-none font-semibold whitespace-nowrap text-white sm:text-2xl"
      >
        {arabic}
      </span>
      <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-gold" />
      <span dir={direction} className="whitespace-nowrap text-sm text-white/78 sm:text-base">
        {copy[locale].translation}
      </span>
      <span
        dir={direction}
        className="whitespace-nowrap rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold tracking-wide text-gold sm:text-sm"
      >
        {copy[locale].reference}
      </span>
    </span>
  ));
}

export function QuranAyahTicker({ locale }: { locale: Locale }) {
  return (
    <section
      data-quran-ayah-ticker
      aria-label={sacredQuotesLabel[locale]}
      className="relative z-10 border-b border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      <ul className="sr-only">
        {sacredQuotes.map(({ id, arabic, copy }) => (
          <li key={id}>
            <span lang="ar">{arabic}</span>. {copy[locale].translation} {copy[locale].reference}
          </li>
        ))}
      </ul>
      <div className="flex min-h-14 w-full items-stretch sm:min-h-16">
        <div className={`${styles.ticker} min-w-0 flex-1 overflow-hidden`} dir="ltr">
          {/* Two identical rows: the track moves by exactly one row, so the loop is seamless. */}
          <div className={`${styles.track} h-full items-center`} aria-hidden="true">
            <div className="flex shrink-0 items-center"><QuoteRow locale={locale} /></div>
            <div className="flex shrink-0 items-center"><QuoteRow locale={locale} /></div>
          </div>
        </div>
      </div>
    </section>
  );
}
