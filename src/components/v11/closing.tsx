"use client";

import { ChartNoAxesCombined, ScanSearch, Workflow, type LucideIcon } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Container, PrimaryLink, Section } from "@/components/system/primitives";
import { accentWordStyle } from "@/components/system/accent";
import { BorderBeam } from "@/components/ui/border-beam";
import { useCopy } from "@/i18n/client";
import { cn } from "@/lib/utils";

/*
  The homepage's closing panel (2026-12-14; the client: "remove CTAs/links and make it more good text and
  animated"). It replaces the shared CtaSection on the homepage only (other pages keep it): no buttons, a closing
  statement instead, and the way there in three steps.
  - The headline rises word by word out of a blur, the accent words sweeping into the page's white-to-sky.
  - The text follows; then the three steps (understand, automate, grow) come in one after another, each with its
    icon springing into a ring. A light runs along the line that joins them, over and over, and lights each step as
    it passes; the step it reaches glows, its ring pulsing.
  - Behind everything two soft lights drift through the panel; Magic UI's BorderBeam still runs round its edge.
  Reduced motion: everything is simply there, no loops (v11.css).
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const ICONS: LucideIcon[] = [ScanSearch, Workflow, ChartNoAxesCombined];
const STEP_MS = 2200;

function Words({ text, shown, start, accent = false }: { text: string; shown: boolean; start: number; accent?: boolean }) {
  const words = text.split(" ");
  return words.map((word, k) => (
    <span key={k} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
      <motion.span
        className="inline-block"
        style={accent ? accentWordStyle(k, words.length) : undefined}
        initial={{ y: "100%", opacity: 0, filter: "blur(8px)" }}
        animate={shown ? { y: "0%", opacity: 1, filter: "blur(0px)" } : undefined}
        transition={{ duration: 0.8, delay: start + k * 0.075, ease: EASE }}
      >
        {word}
      </motion.span>
      {" "}
    </span>
  ));
}

export function ClosingSection() {
  const { CLOSING, LINKS } = useCopy().site;
  const panel = useRef<HTMLDivElement>(null);
  const seen = useInView(panel, { once: true, margin: "0px 0px -20% 0px" });
  const live = useInView(panel);
  const reduce = useReducedMotion() ?? false;
  const shown = seen || reduce;
  const [lit, setLit] = useState(0);

  const titleWords = CLOSING.title.split(" ").length;
  const accentStart = 0.1 + titleWords * 0.075;
  const textStart = accentStart + CLOSING.accent.split(" ").length * 0.075 + 0.15;
  const stepsStart = textStart + 0.45;

  // The light moves from step to step while the panel is on screen.
  useEffect(() => {
    if (!live || !seen || reduce) return undefined;
    const id = window.setInterval(() => setLit((i) => (i + 1) % CLOSING.steps.length), STEP_MS);
    return () => window.clearInterval(id);
  }, [live, seen, reduce, CLOSING.steps.length]);

  return (
    <Section id="kontakt">
      <Container>
        <div ref={panel} className="v11-close glass glass-lit relative overflow-hidden rounded-panel px-6 py-12 md:px-14 md:py-16">
          <BorderBeam colorFrom="#69bff8" colorTo="#004ba0" duration={16} size={260} />
          <span aria-hidden className="v11-close-aurora pointer-events-none absolute inset-0" />

          <div className="relative mx-auto max-w-[820px] text-center">
            <h2 className="text-[clamp(2rem,6vw,3.6rem)] leading-[1.06] font-medium tracking-[-0.03em] text-balance text-white">
              <span className="sr-only">
                {CLOSING.title} {CLOSING.accent}
              </span>
              <span aria-hidden>
                <Words text={CLOSING.title} shown={shown} start={0.1} />
                <br />
                <span className="font-normal">
                  <Words text={CLOSING.accent} shown={shown} start={accentStart} accent />
                </span>
              </span>
            </h2>
            <motion.p
              className="t-lead mx-auto mt-6 max-w-[620px] text-pretty"
              initial={reduce ? false : { opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={shown ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
              transition={{ duration: 0.9, delay: textStart, ease: EASE }}
            >
              {CLOSING.text}
            </motion.p>
          </div>

          {/* The three steps, joined by a line a light runs along. */}
          <ol role="list" className="relative mx-auto mt-14 grid max-w-[980px] gap-8 sm:grid-cols-3 sm:gap-6 md:mt-16">
            <span aria-hidden className="absolute top-[34px] right-[16%] left-[16%] hidden h-px sm:block">
              <motion.span
                className="absolute inset-0 origin-left bg-[linear-gradient(90deg,rgb(105_191_248/0.15),rgb(105_191_248/0.45),rgb(105_191_248/0.15))]"
                initial={reduce ? false : { scaleX: 0 }}
                animate={shown ? { scaleX: 1 } : undefined}
                transition={{ duration: 1.2, delay: stepsStart + 0.3, ease: EASE }}
              />
              {!reduce && <span className="v11-close-runner absolute top-1/2 -mt-[3px] h-[6px] w-24 rounded-full" data-run={(seen && live) || undefined} />}
            </span>
            {CLOSING.steps.map((step, i) => {
              const Icon = ICONS[i % ICONS.length];
              const on = shown && i === lit;
              const delay = stepsStart + i * 0.18;
              return (
                <li key={step.title} className="relative flex flex-col items-center text-center">
                  <motion.span
                    aria-hidden
                    className={cn("v11-close-ring relative grid size-[68px] place-items-center rounded-2xl", on && "is-on")}
                    initial={reduce ? false : { opacity: 0, scale: 0.3, rotate: -25 }}
                    animate={shown ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                    transition={{ type: "spring", stiffness: 200, damping: 13, delay }}
                  >
                    <Icon strokeWidth={1.5} className={cn("size-7 transition-colors duration-500", on ? "text-white" : "text-sky")} />
                  </motion.span>
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={shown ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: 0.8, delay: delay + 0.15, ease: EASE }}
                  >
                    <h3 className={cn("mt-5 text-[22px] leading-tight font-medium tracking-[-0.02em] transition-colors duration-500 sm:text-[24px]", on ? "text-white" : "text-white/85")}>
                      {step.title}
                    </h3>
                    <p className={cn("mx-auto mt-2 max-w-[260px] text-[15px] leading-normal transition-colors duration-500", on ? "text-white/80" : "text-white/55")}>
                      {step.text}
                    </p>
                  </motion.div>
                </li>
              );
            })}
          </ol>

          {/* 2026-12-19 (client): one long button at the end, to the contact form. */}
          <motion.div
            className="mt-12 flex justify-center md:mt-14"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={shown ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, delay: stepsStart + 0.75, ease: EASE }}
          >
            <PrimaryLink href={LINKS.contact} size="lg" className="w-full justify-center sm:w-auto sm:min-w-[420px]">
              {CLOSING.cta}
            </PrimaryLink>
          </motion.div>
        </div>
      </Container>
    </Section>
  );
}
