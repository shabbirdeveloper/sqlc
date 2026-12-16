import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRightIcon, GiftIcon, MapPinIcon } from "lucide-react";

import { WhatsappIcon } from "@/components/countries/whatsapp-icon";
import { PublicPageHero } from "@/components/public-site/public-page-hero";
import { whatsappNumber } from "@/content/contact";
import { countries, countriesIndexCopy, countryRegionOrder } from "@/content/countries";
import { metadataForPublicPage } from "@/content/public-seo";
import { isLocale } from "@/i18n/config";

export const generateMetadata = metadataForPublicPage("countries");

export default async function CountriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = countriesIndexCopy[locale];
  const whatsappHref = `https://wa.me/${whatsappNumber}`;

  return (
    <main id="main-content">
      <PublicPageHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <>
            <Link
              href={`/${locale}/free-trial`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-sidebar transition-colors hover:bg-gold/90"
            >
              <GiftIcon className="size-4" aria-hidden="true" />
              {copy.bookTrial}
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-sm font-semibold text-sidebar-foreground transition-colors hover:border-[#25d366] hover:text-[#25d366]"
            >
              <WhatsappIcon className="size-4" />
              {copy.whatsapp}
            </a>
          </>
        }
      />

      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {countryRegionOrder.map((region) => {
          const regionCountries = countries.filter((country) => country.region === region);
          return (
            <section key={region} aria-labelledby={`region-${region}`}>
              <div className="flex items-center gap-4">
                <h2 id={`region-${region}`} className="font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  {copy.regions[region]}
                </h2>
                <span className="h-px flex-1 bg-border" aria-hidden="true" />
                <span className="text-sm font-medium text-muted-foreground tabular-nums">{regionCountries.length}</span>
              </div>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {regionCountries.map((country) => (
                  <li key={country.slug}>
                    <Link
                      href={`/${locale}/countries/${country.slug}`}
                      className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-primary/10 bg-card p-2 transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] outline-none hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_34px_70px_-36px_color-mix(in_oklab,var(--primary)_55%,transparent)] focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {/* Flag as the card's image: full-bleed, slow zoom on hover. */}
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.35rem] bg-muted ring-1 ring-black/5">
                        <Image
                          src={`/flags/${country.code}.svg`}
                          alt={`Flag of ${country.names.en}`}
                          fill
                          unoptimized
                          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 90vw"
                          className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" aria-hidden="true" />
                        {/* Light sheen that sweeps across on hover. */}
                        <span
                          className="absolute inset-y-0 -start-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 transition-[inset-inline-start,opacity] duration-[900ms] ease-out group-hover:start-[120%] group-hover:opacity-100"
                          aria-hidden="true"
                        />
                        <span className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[0.7rem] font-semibold text-primary shadow-sm backdrop-blur">
                          <GiftIcon className="size-3.5" aria-hidden="true" />
                          {copy.trialBadge}
                        </span>
                        <span className="absolute bottom-3 start-3 text-[0.68rem] font-semibold tracking-[0.2em] text-white/90 uppercase" dir="ltr" lang="en">
                          {country.code === "gb" ? "UK" : country.code.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
                        <h3 className="font-heading text-xl font-bold tracking-tight transition-colors duration-300 group-hover:text-primary">
                          {country.names[locale]}
                        </h3>
                        <p className="mt-1 mb-4 flex items-center gap-1.5 text-sm text-muted-foreground" dir="ltr" lang="en">
                          <MapPinIcon className="size-3.5 shrink-0 text-gold" aria-hidden="true" />
                          <span className="truncate">{country.cities.slice(0, 3).join(" · ")}</span>
                        </p>
                        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                          <span className="text-sm font-semibold text-primary">{copy.viewCountry}</span>
                          <span className="flex size-9 items-center justify-center rounded-full border border-primary/20 text-primary transition-colors duration-500 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                            <ArrowUpRightIcon className="size-4 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="public-page-hero-pattern flex flex-col items-start justify-between gap-6 rounded-[2rem] p-8 text-sidebar-foreground sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{copy.helpTitle}</h2>
            <p className="mt-2 max-w-xl leading-7 text-sidebar-foreground/75">{copy.helpDescription}</p>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#25d366] px-6 text-sm font-semibold text-[#073b2a] transition-colors hover:bg-[#2fe377]"
          >
            <WhatsappIcon className="size-5" />
            {copy.whatsapp}
          </a>
        </section>
      </div>
    </main>
  );
}
