"use client";

import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";

/*
  Über uns, the page's shared motion helpers (2026-12-14, the client: "make the all pages more highly animated").
  - useLitCycle: a light that moves from item to item on its own every few seconds while the group is on screen,
    and follows the pointer (hover holds it). Stands still for reduced motion.
  - tiltHandlers / TiltFrame: a box that tilts toward the pointer, written to CSS variables in a frame callback (no
    re-render), with an optional glare and a light running around its edge (uber-uns.css, .uu-tilt / .uu-beam).
    The frame never touches what it holds: a photo inside keeps its own crop and its own entrance.
*/

const REDUCED = "(prefers-reduced-motion: reduce)";
const CYCLE_MS = 2600;

/** Whether the element is on screen (with a margin), updated from an IntersectionObserver. */
export function useInViewLive(ref: RefObject<Element | null>, margin = "80px 0px") {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return on;
}

/** The lit item: the hovered one, otherwise one that moves on by itself while `ref` is on screen. */
export function useLitCycle(count: number, ref: RefObject<Element | null>) {
  const inView = useInViewLive(ref);
  const [auto, setAuto] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    if (!inView || hover !== null || count < 2 || window.matchMedia(REDUCED).matches) return undefined;
    const id = window.setInterval(() => setAuto((i) => (i + 1) % count), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [inView, hover, count]);
  return { lit: hover ?? auto, setHover, inView };
}

/** Pointer handlers that tilt the element they sit on (mouse only), through --rx/--ry and the glare's --mx/--my. */
export function tiltHandlers(strength = 8) {
  let raf = 0;
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia(REDUCED).matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${((0.5 - py) * strength).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * strength * 1.3).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.setAttribute("data-tilt", "");
    });
  };
  const leave = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    cancelAnimationFrame(raf);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.removeAttribute("data-tilt");
  };
  return { onPointerMove: move, onPointerLeave: leave };
}

/**
 * A frame that tilts toward the pointer, with a light running around its edge and a glow breathing behind it.
 * `glare` adds a soft light under the pointer (left off over photos of people, so their picture stays as it is).
 */
// `still` (2026-12-19): the frame keeps its look but does not react to the pointer (no tilt, no glare).
export function TiltFrame({ children, className, bodyClassName, glare = false, strength = 6, still = false }: { children: ReactNode; className?: string; bodyClassName?: string; glare?: boolean; strength?: number; still?: boolean }) {
  const handlers = useMemo(() => tiltHandlers(strength), [strength]);
  return (
    <div {...(still ? {} : handlers)} className={cn("uu-tilt relative", className)}>
      <span aria-hidden className="uu-tilt-glow" />
      <div className={cn("uu-tilt-body relative", bodyClassName)}>
        {children}
        {glare ? <span aria-hidden className="uu-glare" /> : null}
        <span aria-hidden className="uu-beam" />
      </div>
    </div>
  );
}
