"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Container, Heading } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";

/*
  v11 Problem: the top of v1's Problem section, exactly as v1 lays it out (the client at 2:11 on it: "This is what I
  like most. I like this layout style"): the headline in 7 of 12 columns, the paragraph to its right, bottom-aligned
  with it, and the three facts under the paragraph as one plain line. v1's six problem cards on the broken circuit
  are left out (the developer: "he doesnt like this").

  It follows the hero in the normal flow (2026-12-21: the hero's zoom into it is gone). `active` is true once it has
  scrolled into view; only then do its facts rise in.

  Round 5 (DE/EN): copy by language.
*/
// 2026-12-26 (the client's mockup "Herausforderung in der Praxis"): text on the left (the headline, the paragraph;
// the eyebrow above it came off the same day), the three facts on the right as a list along a thin vertical line with a glowing dot
// per fact, each title followed by a short light stroke, and hairlines between them
// (the arc of light at the foot was taken out the same day at the client's request).
// The glass illustration cards are gone. Phones: text first, the list under it.
export function ProblemTop({ active = true }: { active?: boolean }) {
  const { PROBLEM } = useCopy().site;
  return (
    <div className="relative py-16 md:py-24 lg:py-28">
      <Container>
        <div className="relative z-[1] lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-12">
          <div className="lg:col-span-6">
            <Heading title={PROBLEM.title} accent={PROBLEM.accent} />
            <p className="t-lead mt-6 max-w-[560px]">{PROBLEM.text}</p>
          </div>
          <div className="mt-12 lg:col-span-6 lg:mt-0">
            <Facts active={active} />
          </div>
        </div>
      </Container>
    </div>
  );
}

const EASE = [0.16, 1, 0.3, 1] as const;

function Facts({ active }: { active: boolean }) {
  const { PROBLEM } = useCopy().site;
  // Once the panel has arrived, the facts stay shown.
  const [arrived, setArrived] = useState(active);
  if (active && !arrived) setArrived(true);
  return (
    <dl className="relative pl-10 md:pl-14">
      <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-px bg-gradient-to-b from-[#69bff8]/0 via-[#69bff8]/60 to-[#69bff8]/0" />
      {PROBLEM.reality.map((fact, i) => (
        <motion.div
          key={fact.label}
          initial={false}
          animate={arrived ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }}
          transition={{ duration: 0.9, delay: 0.1 + i * 0.16, ease: EASE }}
          className="group relative border-white/10 py-7 first:pt-0 last:pb-0 [&:not(:last-child)]:border-b"
        >
          <span
            aria-hidden
            className="absolute top-[36px] left-[-35px] group-first:top-[8px] md:top-[40px] md:group-first:top-[12px] size-[11px] rounded-full bg-[#69bff8] shadow-[0_0_0_4px_rgb(105_191_248/0.15),0_0_16px_rgb(105_191_248/0.8)] md:left-[-51px]"
          />
          <dt className="sr-only">{fact.label}</dt>
          <dd className="flex items-center gap-4 text-[20px] leading-snug font-semibold text-white md:text-[24px] lg:text-[26px]">
            {fact.value}
            <span aria-hidden className="h-[2px] w-12 shrink-0 rounded-full bg-gradient-to-r from-[#69bff8] to-[#69bff8]/0 md:w-16" />
          </dd>
          <dd className="mt-2 max-w-[460px] text-[15px] leading-relaxed text-white/65 md:text-[17px]">{fact.text}</dd>
        </motion.div>
      ))}
    </dl>
  );
}
