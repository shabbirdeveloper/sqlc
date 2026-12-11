"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightIcon, ArrowUpRightIcon, XIcon } from "lucide-react";
import { useState, type CSSProperties } from "react";

import { brandLogoSrc } from "@/components/brand/academy-brand";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { locales, type Locale, type TextDirection } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { cn } from "@/lib/utils";

/** Position in the staggered entrance; read by `.mobile-menu-item` in globals.css. */
function staggerIndex(index: number): CSSProperties {
  return { "--i": index } as CSSProperties;
}

export function PublicMobileNav({
  locale,
  direction,
  dictionary,
}: {
  locale: Locale;
  direction: TextDirection;
  dictionary: Dictionary;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = dictionary.common.navigation;

  function localePath(language: Locale) {
    const parts = pathname.split("/");
    parts[1] = language;
    return parts.join("/") || `/${language}`;
  }

  function isCurrent(href: string) {
    return href === ""
      ? pathname === `/${locale}`
      : pathname.startsWith(`/${locale}${href}`);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="group ml-auto flex size-11 shrink-0 flex-col items-end justify-center gap-[5px] rounded-full border border-border bg-background px-3 text-primary shadow-sm transition-[background-color,border-color,box-shadow] duration-300 outline-none hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50 xl:hidden"
        >
          <span className="h-0.5 w-full rounded-full bg-current transition-[width] duration-300" aria-hidden="true" />
          <span className="h-0.5 w-2/3 rounded-full bg-current transition-[width] duration-300 group-hover:w-full" aria-hidden="true" />
          <span className="h-0.5 w-1/3 rounded-full bg-current transition-[width] duration-300 group-hover:w-full" aria-hidden="true" />
          <span className="sr-only">{dictionary.common.menu}</span>
        </button>
      </SheetTrigger>
      <SheetContent
        side={direction === "rtl" ? "left" : "right"}
        showCloseButton={false}
        className="mobile-menu-panel gap-0 overflow-hidden border-0 bg-sidebar text-sidebar-foreground data-[side=left]:w-full data-[side=left]:border-0 data-[side=left]:sm:max-w-md data-[side=right]:w-full data-[side=right]:border-0 data-[side=right]:sm:max-w-md"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[url('/images/islamic-card-pattern-on-dark.webp')] bg-[length:22rem] opacity-[0.07]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--gold)_28%,transparent),transparent_68%)]"
          aria-hidden="true"
        />

        <div className="relative flex items-center justify-between gap-4 px-5 pt-4 pb-3">
          <div className="flex items-center gap-3">
            <span className="relative block size-11 shrink-0">
              <Image src={brandLogoSrc} alt="" fill unoptimized sizes="44px" className="object-contain" />
            </span>
            <span dir="ltr" className="flex flex-col leading-none" aria-hidden="true">
              <span className="font-heading text-lg font-extrabold tracking-tight text-white">Shia Quran</span>
              <span className="mt-1.5 text-[0.62rem] font-semibold tracking-[0.24em] text-gold uppercase">Learning Center</span>
            </span>
          </div>
          <SheetTitle className="sr-only">{dictionary.common.menu}</SheetTitle>
          <SheetDescription className="sr-only">{dictionary.common.brandName}</SheetDescription>
          <SheetClose asChild>
            <button
              type="button"
              className="group flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-sm transition-[background-color,border-color,color] duration-300 outline-none hover:border-gold hover:bg-gold hover:text-sidebar focus-visible:ring-3 focus-visible:ring-gold/60"
            >
              <XIcon aria-hidden="true" className="size-5 transition-transform duration-500 group-hover:rotate-180" />
              <span className="sr-only">{dictionary.common.close}</span>
            </button>
          </SheetClose>
        </div>

        <div className="relative mx-5 h-px bg-gradient-to-r from-gold/70 via-white/15 to-transparent rtl:bg-gradient-to-l" aria-hidden="true" />

        <nav
          aria-label={dictionary.common.menu}
          className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-3"
        >
          {items.map((item, index) => {
            const current = isCurrent(item.href);
            return (
              <Link
                key={item.href}
                href={`/${locale}${item.href}`}
                onClick={() => setOpen(false)}
                aria-current={current ? "page" : undefined}
                style={staggerIndex(index)}
                className={cn(
                  "mobile-menu-item group relative flex min-h-12 items-center gap-4 border-b border-white/10 py-2.5 ps-0 outline-none transition-[padding,color] duration-300 hover:ps-3 focus-visible:ps-3",
                  current ? "text-gold" : "text-white/85 hover:text-white focus-visible:text-white"
                )}
              >
                <span
                  className={cn(
                    "w-6 text-[0.7rem] font-semibold tabular-nums tracking-widest transition-colors duration-300",
                    current ? "text-gold" : "text-white/40 group-hover:text-gold group-focus-visible:text-gold"
                  )}
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-heading text-xl font-semibold tracking-tight">{item.label}</span>
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="ms-auto size-5 -translate-x-2 text-gold opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 rtl:-scale-x-100"
                />
                <span
                  className={cn(
                    "absolute inset-x-0 -bottom-px h-px origin-left bg-gold transition-transform duration-500 rtl:origin-right",
                    current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  )}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>

        <div
          className="mobile-menu-item relative flex flex-col gap-3 border-t border-white/10 bg-black/15 p-5 backdrop-blur-sm"
          style={staggerIndex(items.length)}
        >
          <div
            className="grid grid-cols-4 gap-1 rounded-full border border-white/15 bg-white/5 p-1"
            aria-label={dictionary.common.language}
          >
            {locales.map((language) => (
              <Link
                key={language}
                href={localePath(language)}
                onClick={() => setOpen(false)}
                aria-current={language === locale ? "true" : undefined}
                className={cn(
                  "flex h-9 items-center justify-center rounded-full text-xs font-semibold tracking-wider outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-gold/70",
                  language === locale
                    ? "bg-gold text-sidebar"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                )}
              >
                {language.toUpperCase()}
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="xl"
              className="rounded-full border-white/30 bg-white/5 text-white hover:bg-white hover:text-sidebar"
              asChild
            >
              <Link href={`/${locale}/login`} onClick={() => setOpen(false)}>
                {dictionary.common.signIn}
              </Link>
            </Button>
            <Button variant="gold" size="xl" className="group/cta rounded-full shadow-lg shadow-black/30" asChild>
              <Link href={`/${locale}/free-trial`} onClick={() => setOpen(false)}>
                {dictionary.common.bookTrial}
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform duration-300 group-hover/cta:translate-x-1 rtl:rotate-180 rtl:group-hover/cta:-translate-x-1"
                />
              </Link>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
