import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Round emblem without lettering, for small sizes; the wordmark is rendered as live text. */
export const brandLogoSrc = "/sqlc-mark.png";

/** Complete round logo with its lettering, for places large enough to read it. */
export const brandFullLogoSrc = "/sqlc-logo.png";

export function AcademyBrand({
  href,
  name,
  inverse = false,
  compact = false,
  preload = false,
  fullLogo = false,
}: {
  href: string;
  name: string;
  inverse?: boolean;
  compact?: boolean;
  preload?: boolean;
  /** Show the larger logo that carries its own lettering, without a wordmark beside it. */
  fullLogo?: boolean;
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
          fullLogo ? "size-16" : compact ? "size-11" : "size-11 sm:size-12"
        )}
      >
        <Image
          src={fullLogo ? brandFullLogoSrc : brandLogoSrc}
          alt=""
          fill
          sizes={fullLogo ? "64px" : compact ? "44px" : "56px"}
          className="object-contain"
          preload={preload}
        />
      </span>
      {compact || fullLogo ? (
        <span className="sr-only">{name}</span>
      ) : (
        <span
          dir="ltr"
          className="flex flex-col leading-none"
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
