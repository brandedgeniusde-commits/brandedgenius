"use client";

import { Compass, Handshake, Rocket, Send, type LucideIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
  /kontakt, 2026-12-14 (the client: "make the all pages more highly animated", in the style of the homepage and
  /leistungen this session): the page's moving parts.
  - ContactIcon: one of the page's two flat wireframes (an email being written, a chat; 2026-12-15, were 3D icons).
  - DirectLine: "Direkter Draht" as a glass panel: the email wireframe at its head, his four steps as glass cards that fly
    in out of the depth one after another, joined by a line a light runs down; a light moves from step to step by
    itself (hover takes it), and his response time pulses at the foot.
  - FormStage: the form's panel rises and grows into place when it comes into view, an aurora drifting behind it;
    while his form (inside its frame) has the focus, the panel's rim and glow light up.
  Reduced motion: everything simply there, no loops.
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const STEP_ICONS: LucideIcon[] = [Compass, Send, Handshake, Rocket];
const CYCLE_MS = 2400;

function subscribeReduced(onChange: () => void) {
  const list = window.matchMedia("(prefers-reduced-motion: reduce)");
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}
const useReduced = () => useSyncExternalStore(subscribeReduced, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

// 2026-12-19 (the client: remove the wireframe pictures from the whole contact page): ContactIcon is gone.

type Step = { label: string; text: string };

export function DirectLine({
  title,
  steps,
  responseLabel,
  responseValue,
}: {
  title: string;
  steps: readonly Step[];
  responseLabel: string;
  responseValue: string;
}) {
  const list = useRef<HTMLOListElement>(null);
  const shown = useInView(list, { once: true, margin: "0px 0px -10% 0px" });
  const live = useInView(list);
  const reduced = useReduced();
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!live || !shown || held || reduced) return undefined;
    const id = window.setInterval(() => setLit((i) => (i + 1) % steps.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [live, shown, held, reduced, steps.length]);

  const on = shown || reduced;

  return (
    <motion.div
      className="kt-line v11-pc-frame relative overflow-hidden rounded-[28px] p-5 sm:p-7"
      initial={reduced ? false : { opacity: 0, y: 60, rotateY: -18, rotateX: 8, filter: "blur(8px)" }}
      animate={on ? { opacity: 1, y: 0, rotateY: 0, rotateX: 0, filter: "blur(0px)" } : undefined}
      transition={{ duration: 1.2, ease: EASE }}
      style={{ transformPerspective: 1400 }}
    >
      <span aria-hidden className="kt-line-aurora" />
      <span aria-hidden className="kt-beam" />
      <div className="relative">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium tracking-[0.16em] text-sky uppercase">{title}</h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px]">
            <span aria-hidden className="relative grid size-2 place-items-center">
              <span className="kt-ping absolute inset-0 rounded-full bg-sky" />
              <span className="relative size-2 rounded-full bg-sky shadow-[0_0_10px_#69bff8]" />
            </span>
            <span className="text-white/60">{responseLabel}</span>
            <span className="font-medium text-white">{responseValue}</span>
          </p>
        </div>
      </div>

      <ol ref={list} role="list" className="relative mt-5 grid gap-2.5" onPointerLeave={() => setHeld(false)}>
        {/* The line joining the steps, a light running down it. */}
        <span aria-hidden className="kt-rail">
          <motion.span
            className="kt-rail-fill"
            initial={reduced ? false : { scaleY: 0 }}
            animate={on ? { scaleY: 1 } : undefined}
            transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
          />
          {!reduced && <span className="kt-rail-runner" data-run={(shown && live) || undefined} />}
        </span>
        {steps.map((step, i) => {
          const Icon = STEP_ICONS[i % STEP_ICONS.length];
          const active = on && !reduced && i === lit;
          return (
            <motion.li
              key={step.label}
              className={cn("kt-card relative", active && "is-on")}
              style={{ "--kt-i": i } as CSSProperties}
              onPointerEnter={() => (setLit(i), setHeld(true))}
              initial={reduced ? false : { opacity: 0, x: 160, z: 200, rotateY: -40, filter: "blur(8px)" }}
              animate={on ? { opacity: 1, x: 0, z: 0, rotateY: 0, filter: "blur(0px)" } : undefined}
              transition={{ duration: 1.1, delay: 0.25 + i * 0.14, ease: EASE }}
            >
              <span aria-hidden className="kt-card-sheen" />
              <span aria-hidden className="kt-card-icon">
                <Icon strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  {/* 2026-12-10: plain "1" instead of the padded "01" (client feedback: too robotic). */}
                  <span className="num text-[13px] text-sky">{i + 1}</span>
                  <span className="text-[17px] leading-snug font-medium text-white">{step.label}</span>
                </span>
                <span className="mt-0.5 block text-[14.5px] leading-snug text-white/58">{step.text}</span>
              </span>
              <span aria-hidden className="kt-card-live">
                <span />
              </span>
            </motion.li>
          );
        })}
      </ol>
    </motion.div>
  );
}

/** The form's panel: a 3D entrance, an aurora behind, a lit rim while his form has the focus. */
export function FormStage({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useInView(box, { once: true, margin: "0px 0px -12% 0px" });
  const reduced = useReduced();
  const [focused, setFocused] = useState(false);

  // A click into his form moves the focus into its frame: the window blurs while the frame is the active element.
  useEffect(() => {
    const check = () => window.setTimeout(() => setFocused(document.activeElement?.tagName === "IFRAME" && !!box.current?.contains(document.activeElement)), 0);
    window.addEventListener("blur", check);
    window.addEventListener("focus", check);
    document.addEventListener("pointerdown", check);
    return () => {
      window.removeEventListener("blur", check);
      window.removeEventListener("focus", check);
      document.removeEventListener("pointerdown", check);
    };
  }, []);

  return (
    // No perspective, rotation or filter around his form: any of them makes an isolated group, and his form's
    // "lighten" blend (kontakt.css) would then blend with nothing and show its dark card. A rise and a scale only,
    // which end as "none".
    <div className="kt-stage relative">
      <span aria-hidden className="kt-stage-aurora" />
      <motion.div
        ref={box}
        className={cn(className, focused && "is-focused")}
        style={{ willChange: "auto" }}
        initial={reduced ? false : { opacity: 0, y: 120, scale: 0.92 }}
        animate={shown || reduced ? { opacity: 1, y: 0, scale: 1 } : undefined}
        transition={{ duration: 1.3, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}
