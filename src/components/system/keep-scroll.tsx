"use client";

import { useEffect } from "react";
import { getLenis } from "@/components/system/smooth-scroll";

/*
  2026-12-16 (client): switching DE/EN keeps the reader where they were. The switch is a full page load (the other
  language has its own root layout), which used to land at the top. Just before it leaves, the header notes which block
  of the page sits at the top of the screen (main's sections in order, then the footer) and how far into it; the new
  page, built from the same sections, scrolls to the same block and the same share of it. Texts differ in length
  between the languages, so a share of the block lands closer than a pixel offset would.
*/

const KEY = "bg-keep-scroll";

const norm = (path: string) => path.replace(/\/+$/, "") || "/";

function blocks(): HTMLElement[] {
  const main = document.getElementById("main");
  const list = main ? (Array.from(main.children) as HTMLElement[]) : [];
  const footer = document.querySelector<HTMLElement>("footer");
  if (footer) list.push(footer);
  return list;
}

/** Call right before following a link to the same page in the other language. */
export function saveScrollSpot(href: string) {
  try {
    const list = blocks();
    let index = -1;
    let share = 0;
    for (let i = 0; i < list.length; i++) {
      const r = list[i].getBoundingClientRect();
      if (r.top <= 1 && r.bottom > 1) {
        index = i;
        share = r.height > 0 ? -r.top / r.height : 0;
        break;
      }
    }
    const target = norm(new URL(href, location.href).pathname);
    sessionStorage.setItem(KEY, JSON.stringify({ target, index, share, y: scrollY, at: Date.now() }));
  } catch {
    /* storage off: the page simply opens at the top */
  }
}

type Spot = { target: string; index: number; share: number; y: number; at: number };
// Read once per page load and kept here: the effect may run twice (React's strict mode), the stored spot only once.
let taken: Spot | null | undefined;
function takeSpot(): Spot | null {
  if (taken !== undefined) return taken;
  taken = null;
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (raw) taken = JSON.parse(raw) as Spot;
  } catch {
    /* nothing to restore */
  }
  return taken;
}

export function KeepScroll() {
  useEffect(() => {
    const spot = takeSpot();
    if (!spot) return undefined;
    const root = document.documentElement;
    if (spot.target !== norm(location.pathname) || Date.now() - spot.at > 30000) {
      root.removeAttribute("data-keep");
      return undefined;
    }

    let live = true;
    const place = () => {
      const el = blocks()[spot.index];
      let y = spot.y;
      if (el) {
        const r = el.getBoundingClientRect();
        y = r.top + scrollY + spot.share * r.height;
      }
      // "instant": the page's CSS asks for smooth scrolling, which would play the jump as a fast glide.
      window.scrollTo({ top: y, behavior: "instant" });
      getLenis()?.scrollTo(y, { immediate: true, force: true });
    };

    // While the content is hidden: place, let fonts settle, place again, then fade the content in at its spot.
    // No corrections after that, so the reader never sees the page move.
    place();
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const settle = new Promise((done) => window.setTimeout(done, 450));
    void Promise.race([Promise.all([fonts, new Promise((done) => requestAnimationFrame(done))]), settle]).then(() => {
      if (!live) return;
      place();
      requestAnimationFrame(() => {
        if (!live) return;
        place();
        root.removeAttribute("data-keep");
        root.setAttribute("data-kept", "");
        window.setTimeout(() => root.removeAttribute("data-kept"), 700);
        history.scrollRestoration = "auto";
      });
    });
    return () => {
      live = false;
    };
  }, []);
  return null;
}
