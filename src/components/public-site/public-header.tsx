import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { AcademyBrand } from "@/components/brand/academy-brand";
import {
  PublicDesktopNav,
  PublicLanguageSwitcher,
} from "@/components/public-site/public-desktop-nav";
import { PublicMobileNav } from "@/components/public-site/public-mobile-nav";
import { getTextDirection, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

export function PublicHeader({
  locale,
  dictionary,
}: {
  locale: Locale;
  dictionary: Dictionary;
}) {
  return (
    <header className="sticky top-0 z-40">
      <div className="px-3 py-1 sm:px-4 lg:px-6">
        <div
          dir="ltr"
          className="mx-auto flex h-18 w-full max-w-[82rem] items-center gap-3 rounded-full border border-white/70 bg-background/80 ps-1 pe-2 shadow-[0_1px_0_rgb(255_255_255)_inset,0_20px_50px_-30px_oklch(0.19_0.04_248_/_45%),0_2px_8px_-4px_oklch(0.19_0.04_248_/_10%)] ring-1 ring-border/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 xl:gap-4"
        >
          <div className="flex shrink-0">
            <AcademyBrand
              href={`/${locale}`}
              name={dictionary.common.brandName}
              preload
              fullLogo
            />
          </div>
          <PublicDesktopNav
            locale={locale}
            items={dictionary.common.navigation}
            label={dictionary.common.menu}
          />
          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <PublicLanguageSwitcher
              locale={locale}
              label={dictionary.common.language}
            />
            <Link
              href={`/${locale}/login`}
              className="rounded-full px-3 py-2 text-[0.78rem] font-semibold whitespace-nowrap uppercase text-foreground/75 transition-colors duration-300 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {dictionary.common.signIn}
            </Link>
            <Link
              href={`/${locale}/free-trial`}
              className="group flex h-12 items-center gap-2 rounded-full bg-primary ps-5 pe-1.5 text-sm font-semibold text-primary-foreground shadow-[0_10px_24px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)] transition-[background-color,box-shadow] duration-300 outline-none hover:bg-sidebar hover:shadow-[0_14px_30px_-12px_color-mix(in_oklab,var(--primary)_90%,transparent)] focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="whitespace-nowrap">{dictionary.common.bookTrial}</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-gold text-sidebar transition-transform duration-300 group-hover:rotate-[-45deg] rtl:group-hover:rotate-45">
                <ArrowRightIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
              </span>
            </Link>
          </div>
          <PublicMobileNav
            locale={locale}
            direction={getTextDirection(locale)}
            dictionary={dictionary}
          />
        </div>
      </div>
    </header>
  );
}
