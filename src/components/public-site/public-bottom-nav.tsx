"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpenIcon, GlobeIcon, TagIcon, UserRoundIcon, type LucideIcon } from "lucide-react";

import { LanguageMenuItems } from "@/components/public-site/public-desktop-nav";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const labels: Record<Locale, { nav: string; language: string; courses: string; pricing: string; account: string }> = {
  en: { nav: "Quick navigation", language: "Language", courses: "Courses", pricing: "Pricing", account: "Account" },
  ur: { nav: "فوری نیویگیشن", language: "زبان", courses: "کورسز", pricing: "فیس", account: "اکاؤنٹ" },
  ar: { nav: "التنقل السريع", language: "اللغة", courses: "الدورات", pricing: "الأسعار", account: "الحساب" },
  fa: { nav: "دسترسی سریع", language: "زبان", courses: "دوره‌ها", pricing: "شهریه", account: "حساب" },
};

const itemClass =
  "group flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[0.7rem] leading-none font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:bg-sidebar data-[state=open]:text-sidebar-foreground";

/** How long the page must be still before the bar comes back. */
const scrollIdleMs = 220;

/** True while the page is moving. */
function useIsScrolling() {
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    let lastY = window.scrollY;

    function onScroll() {
      const moved = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      if (moved < 1) return;
      setScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), scrollIdleMs);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  return scrolling;
}

/** Floating tab bar for phones, in the same glass surface as PublicHeader. The order is physical (account on the right) in every language. */
export function PublicBottomNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const copy = labels[locale];
  const scrolling = useIsScrolling();
  const [menuOpen, setMenuOpen] = useState(false);
  const hidden = scrolling && !menuOpen;
  const links: { href: string; label: string; icon: LucideIcon }[] = [
    { href: "/courses", label: copy.courses, icon: BookOpenIcon },
    { href: "/pricing", label: copy.pricing, icon: TagIcon },
    { href: "/login", label: copy.account, icon: UserRoundIcon },
  ];

  return (
    <nav
      aria-label={copy.nav}
      data-bottom-nav
      data-hidden={hidden || undefined}
      className="fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none md:hidden print:hidden data-hidden:not-has-focus-visible:pointer-events-none data-hidden:not-has-focus-visible:translate-y-[calc(100%+1.5rem+env(safe-area-inset-bottom))] data-hidden:not-has-focus-visible:opacity-0"
    >
      <ul
        dir="ltr"
        className="grid grid-cols-4 gap-1 rounded-full border border-white/70 bg-background/80 p-1.5 text-foreground/75 shadow-[0_1px_0_rgb(255_255_255)_inset,0_20px_50px_-30px_oklch(0.19_0.04_248_/_45%),0_2px_8px_-4px_oklch(0.19_0.04_248_/_10%)] ring-1 ring-border/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
      >
        <li>
          <DropdownMenu modal={false} open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger className={itemClass}>
              <GlobeIcon className="size-5" aria-hidden="true" />
              <span>{copy.language}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" sideOffset={14} className="min-w-48 rounded-2xl p-1.5">
              <LanguageMenuItems locale={locale} />
            </DropdownMenuContent>
          </DropdownMenu>
        </li>
        {links.map(({ href, label, icon: Icon }) => {
          const target = `/${locale}${href}`;
          const active = pathname === target || pathname.startsWith(`${target}/`);
          return (
            <li key={href}>
              <Link
                href={target}
                aria-current={active ? "page" : undefined}
                className={cn(itemClass, active ? "bg-sidebar text-sidebar-foreground" : "hover:bg-sidebar/10 hover:text-sidebar")}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
