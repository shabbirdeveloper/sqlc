"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Inertia ("buttery") scrolling for mouse wheels and trackpads on the public
 * site. Touch scrolling stays native, and Lenis turns smoothing off for
 * visitors who ask for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      wheelMultiplier: 0.95,
      // Keep in step with `scroll-padding-top: 7rem` so in-page links clear the sticky header.
      anchors: { offset: -112 },
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });

    // Radix dialogs and the mobile menu lock page scrolling by marking <body>;
    // pause Lenis while that lock is on so the page cannot move behind them.
    const syncWithScrollLock = () => {
      if (document.body.hasAttribute("data-scroll-locked")) lenis.stop();
      else lenis.start();
    };
    const observer = new MutationObserver(syncWithScrollLock);
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

    return () => {
      observer.disconnect();
      lenis.destroy();
    };
  }, []);

  return null;
}
