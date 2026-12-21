"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { Fragment, useRef, type ReactNode } from "react";
import { Container, PrimaryLink, Section } from "@/components/system/primitives";
import { Tilt } from "@/components/ui/tilt";
import { accentWordStyle } from "@/components/system/accent";
import { useCopy } from "@/i18n/client";

/*
  v11 Lösung: v1's layout and spacing (the client: "keep that position and spaces"). A split: on the left the photo
  of Roman at his desk, turning gently towards the pointer (Motion Primitives Tilt); on the right the heading, the
  text and the action.

  2026-12-14: the three pillar tiles under the split (Plan, Systems, People) came off at the client's request, and
  so did the two small cards under the photo (Clear plan, Connected processes).
  Then (the client: "only one link like the first one, bigger, and the text more animated"): the second action is
  gone and the first is larger with a slow glow; the heading's words rise out of a blur one after another, a light
  keeps sweeping through its sky phrase, the text lights up word by word, and the action arrives last (WordsIn).

  Reading order: heading, text and action first, then the photo. On phones the photo is shown above the heading (CSS
  order; it holds nothing focusable).

  Round 5 (DE/EN): copy by language.
*/


const EASE = [0.16, 1, 0.3, 1] as const;
const WORD = 0.075; // s between the heading's words
const TEXT_WORD = 0.028; // s between the text's words

/**
  The statement, its text and its action, arriving in turn once they are half on screen: the heading's words rise out
  of a blur (the sky phrase last, a light sweeping through it from then on, v11.css), the text lights up word by
  word, then the action springs in with its glow. Reduced motion: all at once, no sweep.
*/
function WordsIn({ title, accent, text, children }: { title: string; accent: string; text: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.45 });
  const reduced = useReducedMotion();
  const show = seen || !!reduced;
  const titleWords = title.split(" ");
  const accentWords = accent.split(" ");
  const textWords = text.split(" ");
  const textStart = (titleWords.length + accentWords.length) * WORD + 0.35;
  const actionAt = textStart + textWords.length * TEXT_WORD + 0.15;
  const at = (delay: number) => (reduced ? 0 : delay);

  const word = (w: string, i: number, delay: number, accentWord = false) => (
    <Fragment key={`${w}-${i}`}>
      <span className="inline-block [clip-path:inset(-0.35em_-0.2em_-0.35em_-0.2em)]">
        <motion.span
          className="inline-block"
          style={accentWord ? accentWordStyle(i, accent.split(" ").length) : undefined}
          initial={false}
          animate={show ? { y: "0%", opacity: 1, rotate: 0, filter: "blur(0px)" } : { y: "75%", opacity: 0, rotate: 4, filter: "blur(10px)" }}
          transition={{ duration: reduced ? 0 : 0.95, delay: at(delay), ease: EASE }}
        >
          {w}
        </motion.span>
      </span>{" "}
    </Fragment>
  );

  return (
    <div ref={box}>
      <h2 className="t-h2 max-w-[640px] text-[36px] sm:text-[44px] lg:text-[48px] xl:text-[52px]">
        {titleWords.map((w, i) => word(w, i, i * WORD))}
        <span className="font-light">{accentWords.map((w, j) => word(w, j, (titleWords.length + j) * WORD + 0.1, true))}</span>
      </h2>
      <p className="t-lead mt-6 max-w-[540px]">
        {textWords.map((w, i) => (
          <Fragment key={`${w}-${i}`}>
            <motion.span
              className="inline-block"
              initial={false}
              animate={show ? { opacity: 1, y: 0 } : { opacity: 0.08, y: 6 }}
              transition={{ duration: reduced ? 0 : 0.6, delay: at(textStart + i * TEXT_WORD), ease: EASE }}
            >
              {w}
            </motion.span>{" "}
          </Fragment>
        ))}
      </p>
      <motion.div
        className="v11-sol-cta-wrap mt-10 inline-flex"
        data-on={show || undefined}
        initial={false}
        animate={show ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.92 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 18, delay: actionAt }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function SolutionSection() {
  const { LINKS, SOLUTION } = useCopy().site;
  return (
    <Section id="loesung">
      <Container>
        <div className="grid gap-y-12 lg:grid-cols-2 lg:items-center lg:gap-x-16 xl:gap-x-20">
          <div className="lg:col-start-2 lg:row-start-1">
            <WordsIn title={SOLUTION.title} accent={SOLUTION.accent} text={SOLUTION.text}>
              {/* The original opens the hosted contact form here. */}
              <PrimaryLink href={LINKS.contact} size="lg" className="v11-sol-cta">
                {SOLUTION.primary}
              </PrimaryLink>
            </WordsIn>
          </div>

          {/* The photo opens from its bottom edge. */}
          <div className="order-first lg:order-none lg:col-start-1 lg:row-start-1">
            <Tilt
              rotationFactor={5}
              springOptions={{ stiffness: 150, damping: 22, mass: 0.6 }}
              className="motion-reduce:!transform-none [@media(hover:none)]:!transform-none"
            >
              <div data-reveal="photo" className="frame aspect-[4/3] bg-deep">
                <Image src={SOLUTION.img} alt={SOLUTION.imgAlt} fill quality={85} sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
              </div>
            </Tilt>
          </div>
        </div>
      </Container>
    </Section>
  );
}
