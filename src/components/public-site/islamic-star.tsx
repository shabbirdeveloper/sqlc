import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Eight-pointed star (khatam): the outline of two overlapping squares. */
const starPoints = Array.from({ length: 16 }, (_, index) => {
  const radius = index % 2 === 0 ? 47 : 47 * 0.7654;
  const angle = (index * Math.PI) / 8;
  return `${(50 + radius * Math.sin(angle)).toFixed(2)},${(50 - radius * Math.cos(angle)).toFixed(2)}`;
}).join(" ");

/**
 * Icon (or a step number, as children) set inside a gold-edged eight-pointed star. Inside a `group`, the star
 * makes a slow eighth-turn on hover while the icon stays upright.
 */
export function IslamicStar({
  icon: Icon,
  tone = "solid",
  small = false,
  children,
  className,
}: {
  icon?: LucideIcon;
  /** `solid` for light surfaces, `glass` for the teal pattern cards. */
  tone?: "solid" | "glass";
  /** Single outline and a smaller icon, for list bullets and step numbers. */
  small?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn("relative flex shrink-0 items-center justify-center text-white",
        small ? "size-8" : "size-14",
        className)}
      aria-hidden={children ? undefined : true}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute inset-0 size-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
      >
        <polygon
          points={starPoints}
          className={cn("stroke-gold", tone === "solid" ? "fill-sidebar" : "fill-white/10")}
          strokeWidth={small ? 4 : 2.5}
          strokeLinejoin="round"
        />
        {small ? null : (
          <polygon
            points={starPoints}
            transform="translate(50 50) scale(0.82) translate(-50 -50)"
            className="fill-none stroke-gold/50"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
      {Icon ? <Icon className={cn("relative", small ? "size-3.5" : "size-5")} aria-hidden="true" /> : null}
      {children ? <span className="relative font-heading text-sm font-bold tabular-nums">{children}</span> : null}
    </span>
  );
}
