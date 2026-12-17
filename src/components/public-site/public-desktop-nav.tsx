"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckIcon, ChevronDownIcon, GlobeIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { locales, type Locale } from "@/i18n/config";
import type { NavItem } from "@/i18n/types";
import { cn } from "@/lib/utils";

// Each language is shown in its own script so speakers recognise it at a glance.
const languageNames: Record<Locale, string> = {
  en: "English",
  ur: "اردو",
  ar: "العربية",
  fa: "فارسی",
};

function switchLocale(pathname: string, locale: Locale) {
  const parts = pathname.split("/");
  parts[1] = locale;
  return parts.join("/") || `/${locale}`;
}

export function PublicDesktopNav({ locale, items, label }: { locale: Locale; items: NavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="hidden min-w-0 flex-1 justify-center xl:flex">
      <ul className="flex items-center gap-1">
        {items.map((item) => {
          const href = `/${locale}${item.href}`;
          const active = item.href === "" ? pathname === `/${locale}` : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={item.href || "home"}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative block px-2 py-2 whitespace-nowrap uppercase transition-colors duration-300 outline-none after:absolute after:inset-x-2 after:bottom-0.5 after:h-0.5 after:origin-center after:rounded-full after:bg-gold after:transition-transform after:duration-300 focus-visible:rounded-md focus-visible:ring-3 focus-visible:ring-ring/50",
                  // Capitals are wider, so Latin labels are set smaller; Arabic-script labels keep their size.
                  locale === "en" ? "text-[0.76rem] tracking-[0.03em]" : "text-[0.88rem]",
                  active
                    ? "font-bold text-primary after:scale-x-100"
                    : "font-semibold text-foreground/75 after:scale-x-0 hover:text-primary hover:after:scale-x-100"
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Language links for a dropdown menu; keeps the visitor on the same page. */
export function LanguageMenuItems({ locale }: { locale: Locale }) {
  const pathname = usePathname();

  return (
    <>
      {locales.map((language) => (
        <DropdownMenuItem key={language} asChild className="rounded-xl px-3 py-2">
          <Link
            href={switchLocale(pathname, language)}
            lang={language}
            aria-current={language === locale ? "true" : undefined}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-3">
              <span className="w-6 text-[0.7rem] font-semibold text-muted-foreground">
                {language.toUpperCase()}
              </span>
              <span className="font-medium">{languageNames[language]}</span>
            </span>
            {language === locale ? <CheckIcon className="size-4 text-primary" aria-hidden="true" /> : null}
          </Link>
        </DropdownMenuItem>
      ))}
    </>
  );
}

export function PublicLanguageSwitcher({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={label}
        className="group flex h-9 items-center gap-1.5 rounded-full border border-border/70 px-3 text-xs font-semibold tracking-wide text-foreground/75 transition-colors duration-300 outline-none hover:border-primary/30 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:border-primary/30 data-[state=open]:text-primary"
      >
        <GlobeIcon className="size-3.5" aria-hidden="true" />
        {locale.toUpperCase()}
        <ChevronDownIcon
          className="size-3.5 transition-transform duration-300 group-data-[state=open]:rotate-180"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="min-w-44 rounded-2xl p-1.5">
        <LanguageMenuItems locale={locale} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
