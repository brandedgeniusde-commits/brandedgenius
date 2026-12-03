"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/*
  Smooth scrolling (2026-11-07, the developer asked for it). Lenis eases the mouse wheel and the trackpad, so each
  wheel step glides to rest instead of jumping. Lenis moves the page's real scroll position, so the sticky stages,
  Motion's scroll progress, the CSS scroll timelines and the entrance observer all keep working unchanged.

  - Phones and tablets keep their own touch scrolling (syncTouch off): it is already smooth, and a JavaScript-driven
    touch scroll would feel heavier.
  - In-page links (the navigation) glide too, honouring the page's scroll padding and each section's scroll margin.
  - A sideways swipe over the Fallstudien cards still scrolls the cards (data-lenis-prevent-horizontal there).
  - It pauses while something else holds the page still: the phone menu (an inline overflow on <html>) and the video
    player (overflow-hidden on <body>).
  - Visitors who ask for reduced motion get the browser's own scrolling.

  The first site (v1) dropped Lenis for native scrolling after the client found the page slow; this one is kept light
  (no touch smoothing, one requestAnimationFrame loop that idles at rest).
*/
/** The page's Lenis while it runs (null with reduced motion or before it starts), for code that scrolls the page. */
let current: Lenis | null = null;
export const getLenis = () => current;

/** The input that can scroll the page before Lenis has started: any of it starts Lenis at once. */
const FIRST_INPUT = ["wheel", "keydown", "pointerdown", "touchstart"] as const;

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    /*
      Page speed (2026-12-03): Lenis starts once the page has settled (the browser's first idle moment, at most 1.5 s
      after the page is up) or at the visitor's first wheel, key, pointer or touch, whichever comes first, so it no
      longer measures the whole page while the page is still starting. Nothing can scroll the page before either.
    */
    let stop: (() => void) | null = null;
    const start = () => {
      if (stop) return;
      cancel();
      stop = run();
    };
    const opts = { capture: true, passive: true } as const;
    FIRST_INPUT.forEach((type) => window.addEventListener(type, start, opts));
    // Where the browser has no requestIdleCallback (older Safari), a short timer stands in for it.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 200);
    function cancel() {
      FIRST_INPUT.forEach((type) => window.removeEventListener(type, start, opts));
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    }
    return () => {
      cancel();
      stop?.();
    };
  }, []);

  return null;
}

/** Starts Lenis on the page; returns the function that stops it again. */
function run() {
  // Slower and heavier than Lenis's defaults (the developer found 0.1 and 1.0 "way too fast" and no different from
  // the browser's own scrolling): each wheel step travels 65% as far and glides to rest over about a second.
  const lenis = new Lenis({
    lerp: 0.065,
    wheelMultiplier: 0.65,
    smoothWheel: true,
    syncTouch: false,
    anchors: true,
    autoRaf: true,
    stopInertiaOnNavigate: true,
  });

  current = lenis;

  const sync = () => {
    const held = document.documentElement.style.overflow === "hidden" || document.body.classList.contains("overflow-hidden");
    if (held) lenis.stop();
    else lenis.start();
  };
  const watcher = new MutationObserver(sync);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
  watcher.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  sync();

  return () => {
    watcher.disconnect();
    if (current === lenis) current = null;
    lenis.destroy();
  };
}
