import Image from "next/image";

import { cn } from "@/lib/utils";

/** Country flag from /public/flags (flag-icons, MIT). 4:3 artwork shown with a soft frame. */
export function CountryFlag({ code, name, className }: { code: string; name: string; className?: string }) {
  return (
    <span className={cn("relative block aspect-[4/3] overflow-hidden rounded-md shadow-[0_1px_2px_rgb(0_0_0_/_12%)] ring-1 ring-black/10", className)}>
      <Image src={`/flags/${code}.svg`} alt={`Flag of ${name}`} fill unoptimized sizes="96px" className="object-cover" />
    </span>
  );
}
