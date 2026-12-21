"use client";

import { motion, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Container, Heading, Section } from "@/components/system/primitives";
import type { Copy } from "@/content/copy";
import { useCopy } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./shared";

/*
  Unser Vorgehen, renewed 2026-12-14 (the client: "make cards more animated ... infographics ... highly animated").
  His five phases are glass cards on a rising staircase (each card stands a step higher than the one before), joined
  by one growth line that draws from the lowest step to the highest, a light running up it from then on. The cards
  flip up out of the depth one after another; each has its own small live infographic:
  1. analysis: a scanner sweeping over the process bars; 2. assessment: candidates dropping through a filter, one lit;
  3. design: the system's nodes linking up; 4. implementation: blocks snapping in while a build bar fills;
  5. optimisation: a rising curve, a point running along it.
  The light moves from phase to phase by itself while the section is on screen; hovering a card takes it there.
  Phones and tablets: the cards stacked (no stair offsets). Reduced motion: everything simply there, no loops.
*/

type Phase = Copy["leistungen"]["VORGEHEN"]["phases"][number];

const EASE = [0.16, 1, 0.3, 1] as const;
const CYCLE_MS = 2600;

export function VorgehenSection() {
  const { VORGEHEN } = useCopy().leistungen;
  const PHASES = VORGEHEN.phases;
  const grid = useRef<HTMLOListElement>(null);
  const shown = useInView(grid, { once: true, margin: "0px 0px -12% 0px" });
  const live = useInView(grid);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!live || !shown || held || reduced) return undefined;
    const id = window.setInterval(() => setActive((a) => (a + 1) % PHASES.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [live, shown, held, reduced, PHASES.length]);

  const on = shown || reduced;

  return (
    <Section id="vorgehen">
      <Container>
        <div className="mx-auto max-w-[760px] text-center">
          <Heading title={VORGEHEN.title} accent={VORGEHEN.accent} className="mx-auto" />
          <p data-reveal="up" data-rd="2" className="t-lead mx-auto mt-5 max-w-[600px]">
            {VORGEHEN.text}
          </p>
        </div>

        <div className="ls-vg relative mt-14 md:mt-20">
          {/* The growth line through the cards' top nodes (desktop staircase only). 2026-12-19: the svg needs w-full (an
              svg does not stretch between left and right like a box: it stayed 1000px wide, so the line stopped
              short of the fifth card); its ends sit on the first and last columns' centres (16px gaps). */}
          <svg aria-hidden className="ls-vg-line pointer-events-none absolute inset-x-0 top-0 hidden w-full lg:block" viewBox="0 0 1000 160" preserveAspectRatio="none">
            <defs>
              <linearGradient id="ls-vg-grad" x1="0" x2="1">
                <stop offset="0" stopColor="#69bff8" stopOpacity="0.15" />
                <stop offset="1" stopColor="#69bff8" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <motion.path
              d="M 94.7 160 L 905.3 0"
              stroke="url(#ls-vg-grad)"
              strokeWidth="2"
              fill="none"
              initial={reduced ? false : { pathLength: 0 }}
              animate={on ? { pathLength: 1 } : undefined}
              transition={{ duration: 1.6, delay: 0.5, ease: EASE }}
            />
            {!reduced && <path className="ls-vg-runner" data-run={(shown && live) || undefined} d="M 94.7 160 L 905.3 0" pathLength={1} stroke="#dcecff" strokeWidth="3" fill="none" strokeLinecap="round" />}
          </svg>

          <ol ref={grid} role="list" className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4" onPointerLeave={() => setHeld(false)}>
            {PHASES.map((phase, k) => (
              <Card
                key={phase.num}
                k={k}
                phase={phase}
                shown={on}
                reduced={reduced}
                active={on && !reduced && k === active}
                onHover={() => (setActive(k), setHeld(true))}
              />
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}

function Card({
  k,
  phase,
  shown,
  reduced,
  active,
  onHover,
}: {
  k: number;
  phase: Phase;
  shown: boolean;
  reduced: boolean;
  active: boolean;
  onHover: () => void;
}) {
  return (
    <li className="ls-vg-step [perspective:1400px]" style={{ "--k": k } as CSSProperties} onPointerEnter={onHover}>
      <motion.div
        className="h-full [transform-style:preserve-3d]"
        initial={reduced ? false : { opacity: 0, y: 120, rotateX: -70, scale: 0.85, filter: "blur(8px)" }}
        animate={shown ? { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)" } : undefined}
        transition={{ duration: 1.2, delay: 0.15 + k * 0.16, ease: EASE }}
      >
        <div className={cn("ls-vg-card group relative h-full", active && "is-on")} tabIndex={0} onFocus={onHover}>
          <span aria-hidden className="ls-vg-node" />
          <div aria-hidden className="v11-pc-frame absolute inset-0 rounded-[24px]" />
          <span aria-hidden className="ls-vg-sheen" />
          <div className="relative flex h-full flex-col p-5 xl:p-6">
            <div className="flex items-start justify-between">
              <span className="ls-vg-num">{phase.num}</span>
              <span aria-hidden className="ls-vg-live">
                <span />
              </span>
            </div>
            {/* 2026-12-19 (the client's mockup): an isometric glowing illustration per phase, in place of the small
                line drawings. */}
            <div aria-hidden className="relative -mx-3 mt-1 aspect-[6/5]">
              <Image src={PHASE_ART[k % PHASE_ART.length]} alt="" fill sizes="(min-width: 1024px) 240px, (min-width: 640px) 45vw, 90vw" quality={85} className="object-contain" />
            </div>
            <h3 className="mt-4 text-[19px] leading-tight font-medium tracking-[-0.01em] text-balance text-white xl:text-[20px]">{phase.title}</h3>
            <p className="mt-2 text-[14px] leading-[1.55] text-white/62">{phase.text}</p>
          </div>
        </div>
      </motion.div>
    </li>
  );
}

/** Each phase's illustration: cut from the client's mockup of 2026-12-21 (soft-edged, so it sits on the card's glass). */
const PHASE_ART = [1, 2, 3, 4, 5].map((n) => `/media/pages/leistungen/vg-${n}-cut.webp`);
