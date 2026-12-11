import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Path of the vector emblem; the wordmark is rendered as live text. */
export const brandLogoSrc = "/sqlc-logo.svg";

export function AcademyBrand({
  href,
  name,
  inverse = false,
  compact = false,
  preload = false,
  tightOnDesktop = false,
}: {
  href: string;
  name: string;
  inverse?: boolean;
  compact?: boolean;
  preload?: boolean;
  /** Hide the wordmark where the desktop navigation leaves no room for it. */
  tightOnDesktop?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={`${name} homepage`}
      title={`${name} — Home`}
      data-home-brand-link
      className={cn(
        "-m-2 inline-flex cursor-pointer items-center gap-3 rounded-xl p-2 outline-none transition-transform duration-300 hover:scale-[1.03] focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]",
        inverse ? "text-sidebar-foreground" : "text-primary"
      )}
    >
      <span
        className={cn(
          "relative block shrink-0 drop-shadow-sm",
          compact ? "size-11" : "size-11 sm:size-12"
        )}
      >
        <Image
          src={brandLogoSrc}
          alt=""
          fill
          unoptimized
          sizes={compact ? "44px" : "56px"}
          className="object-contain"
          preload={preload}
        />
      </span>
      {compact ? (
        <span className="sr-only">{name}</span>
      ) : (
        <span
          dir="ltr"
          className={cn(
            "flex flex-col leading-none",
            tightOnDesktop ? "xl:hidden 2xl:flex" : null
          )}
        >
          <span className="font-heading text-lg font-extrabold tracking-tight sm:text-xl">
            Shia Quran
          </span>
          <span
            className={cn(
              "mt-1.5 text-[0.62rem] font-semibold tracking-[0.24em] uppercase sm:text-[0.68rem]",
              inverse ? "text-gold" : "text-muted-foreground"
            )}
          >
            Learning Center
          </span>
        </span>
      )}
    </Link>
  );
}
