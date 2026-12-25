"use client";

import { useEffect } from "react";

import { conversionForLink, trackConversion } from "@/lib/conversion-events";

export function PublicConversionTracking() {
  useEffect(() => {
    function trackLink(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      const conversion = link && conversionForLink(link);
      if (conversion) trackConversion(conversion.event, conversion.country);
    }

    document.addEventListener("click", trackLink, { capture: true, passive: true });
    return () => document.removeEventListener("click", trackLink, true);
  }, []);

  return null;
}
