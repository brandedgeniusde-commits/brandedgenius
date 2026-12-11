"use client";

import type { MotionValue } from "motion/react";
import { useEffect, type RefObject } from "react";
import { getLenis } from "./smooth-scroll";

/*
  Auto-advance for the pinned scroll stories (Realität and Versprechen, 2026-12-10).

  Client feedback: on a slow trackpad or with small key presses the pinned sections can stall between steps and feel
  stuck, or get left incomplete. While such a section is pinned on screen and the visitor has not scrolled or pressed
  anything for IDLE ms, the page glides to the next step's stretch of the runway on its own, so the story always
  completes. Any input (wheel, touch, key, pointer) restarts the wait, so the hand on the wheel always wins. At the
  last step nothing moves: leaving the section stays the visitor's own scroll. Reduced motion turns it off entirely.
*/

const IDLE = 5000;
const INPUT = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

export function useAutoAdvance({
  runway,
  progress,
  step,
  steps,
  on,
}: {
  /** The section's runway: the tall element whose scroll drives the steps. */
  runway: RefObject<HTMLElement | null>;
  /** 0 when the stage pins, 1 when it lets go (the section's scroll progress). */
  progress: MotionValue<number>;
  /** The step on show, 0 to steps - 1. */
  step: number;
  /** How many stretches the runway is cut into. */
  steps: number;
  /** Only while the section is pinned (and not under reduced motion). */
  on: boolean;
}) {
  useEffect(() => {
    if (!on || step >= steps - 1) return undefined;
    let timer: number | undefined;

    const advance = () => {
      const el = runway.current;
      const p = progress.get();
      // Only while the stage is actually pinned and the tab is in view; otherwise just wait for the next chance.
      if (!el || p <= 0 || p >= 1 || document.visibilityState !== "visible") {
        arm();
        return;
      }
      const top = el.getBoundingClientRect().top + window.scrollY;
      const travel = el.offsetHeight - window.innerHeight;
      const target = top + ((step + 1.5) / steps) * travel;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else window.scrollTo({ top: target, behavior: "smooth" });
    };

    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(advance, IDLE);
    };

    INPUT.forEach((type) => window.addEventListener(type, arm, { passive: true }));
    arm();
    return () => {
      window.clearTimeout(timer);
      INPUT.forEach((type) => window.removeEventListener(type, arm));
    };
  }, [on, step, steps, runway, progress]);
}
