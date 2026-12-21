"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Container, Heading } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";
import Image from "next/image";

/*
  v11 Problem: the top of v1's Problem section, exactly as v1 lays it out (the client at 2:11 on it: "This is what I
  like most. I like this layout style"): the headline in 7 of 12 columns, the paragraph to its right, bottom-aligned
  with it, and the three facts under the paragraph as one plain line. v1's six problem cards on the broken circuit
  are left out (the developer: "he doesnt like this").

  It follows the hero in the normal flow (2026-12-21: the hero's zoom into it is gone). `active` is true once it has
  scrolled into view; only then do its facts rise in.

  Round 5 (DE/EN): copy by language.
*/
export function ProblemTop({ active = true }: { active?: boolean }) {
  const { PROBLEM } = useCopy().site;
  return (
    <div className="py-16 md:py-24">
      <Container>
        <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-7">
            <Heading title={PROBLEM.title} accent={PROBLEM.accent} />
          </div>
          <p className="t-lead mt-6 lg:col-span-5 lg:mt-0">{PROBLEM.text}</p>
          {/* The three facts as one row right under the headline and the text, across the full width. */}
          <div className="mt-8 md:mt-10 lg:col-span-12 lg:mt-12">
            <Facts active={active} />
          </div>
        </div>
      </Container>
    </div>
  );
}

/*
  The three facts (2026-12-14, the client: "without cards, horizontal, with more space between them, under the main
  text"): one row under the headline and the text, each fact with its label and value beside a flat micro-UI
  wireframe (2026-12-15, in place of the 3D icons: tools whose links are broken, data in three separate stores, a form
  typed in by hand). The facts rise in one after another once the panel has arrived. Phones: the three under each other.
*/
// 2026-12-19 (the client: the icons "look too childish", replace them with his mockup "totally similar"): each fact
// is a glass card with an isometric glowing illustration (GPT Image 2.6 from his mockup), a "01 / TOOLS" tag, its title
// and one short line. Phones: a compact row per card (picture left, text right), so the section still fits one screen.
// 2026-12-21 (the client's new mockup): the three darker glass illustrations cut from it, each filling the top of its
// card edge to edge (on phones a small rounded picture left of the text).
const FACT_ART = ["/media/problem/glass-tools.webp", "/media/problem/glass-data.webp", "/media/problem/glass-tasks.webp"];
const EASE = [0.16, 1, 0.3, 1] as const;

function Facts({ active }: { active: boolean }) {
  const { PROBLEM } = useCopy().site;
  // Once the panel has arrived, the facts stay shown.
  const [arrived, setArrived] = useState(active);
  if (active && !arrived) setArrived(true);
  return (
    <dl className="grid gap-3 sm:grid-cols-3 sm:gap-5 lg:gap-7">
      {PROBLEM.reality.map((fact, i) => (
        <motion.div
          key={fact.label}
          initial={false}
          animate={arrived ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={{ duration: 0.9, delay: 0.1 + i * 0.16, ease: EASE }}
        >
          <Fact art={FACT_ART[i]} label={fact.label} value={fact.value} text={fact.text} />
        </motion.div>
      ))}
    </dl>
  );
}

function Fact({ art, label, value, text }: { art: string; label: string; value: string; text: string }) {
  return (
    <div className="v11-fact-card flex h-full items-center gap-4 overflow-hidden p-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0">
      <span aria-hidden className="relative block aspect-[3/2] w-[112px] shrink-0 overflow-hidden rounded-[12px] sm:w-full sm:rounded-none">
        <Image src={art} alt="" fill sizes="(min-width: 640px) 420px, 112px" quality={85} className="object-cover" />
      </span>
      <div className="min-w-0 sm:p-5 lg:p-6">
        {/* 2026-12-21 (the client: "remove 01 02 counting"): the "01 / TOOLS" tag is off the card; the label stays for screen readers. */}
        <dt className="sr-only">{label}</dt>
        <dd className="text-[16px] leading-snug font-medium text-white sm:text-[19px] lg:text-[21px]">{value}</dd>
        <dd className="mt-1.5 hidden text-[14px] leading-snug text-white/60 sm:block lg:text-[15px]">{text}</dd>
      </div>
    </div>
  );
}
