"use client";

import { useEffect } from "react";

import { isRegion } from "@/i18n/regions";
import { trackConversion } from "@/lib/conversion-events";

export function PublicConversionTracking() {
  useEffect(() => {
    function trackLink(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;

      if (link.dataset.conversion === "course_trial_click") {
        trackConversion("course_trial_click");
      } else if (link.dataset.conversion === "regional_trial_click") {
        const region = link.dataset.region;
        trackConversion("regional_trial_click", region && isRegion(region) ? region : undefined);
      } else {
        if (link.protocol === "tel:") {
          trackConversion("phone_click");
        } else if (link.hostname === "wa.me") {
          trackConversion("whatsapp_click");
        }
      }
    }

    document.addEventListener("click", trackLink, { capture: true, passive: true });
    return () => document.removeEventListener("click", trackLink, true);
  }, []);

  return null;
}
