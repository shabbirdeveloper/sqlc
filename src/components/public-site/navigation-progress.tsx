"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Give up after this long, for example when a navigation is cancelled. */
const maxPendingMs = 15_000;

function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** A thin line at the top that shows a tapped link is loading. CSS delays it, so instant pages never flash it. */
export function NavigationProgress() {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;

    function onClick(event: MouseEvent) {
      if (!isPlainLeftClick(event) || !(event.target instanceof Element)) return;
      const link = event.target.closest("a");
      if (!link?.href || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

      setLeaving(window.location.pathname);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLeaving(null), maxPendingMs);
    }

    // Capture: next/link stops the browser's own navigation in the bubble phase.
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(timer);
    };
  }, []);

  // Once the address changes the new page is on screen, so the line disappears by itself.
  if (leaving !== pathname) return null;
  return <div data-navigation-progress className="navigation-progress" aria-hidden="true" />;
}
