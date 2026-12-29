"use client";

import { useMotionValueEvent } from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";
import { Container, Section } from "@/components/system/primitives";
import { useSectionProgress } from "@/components/system/use-section-progress";
import { BenefitCards } from "@/components/v11/impact-cards";
import { useCopy } from "@/i18n/client";
import { keepCompounds, useReducedMotion } from "./shared";

/*
  Das Potenzial: his statement, very large and centred. Its words light up from dim to full one after another while
  the statement scrolls up through the screen (scroll-linked, nothing is held), and his blue phrase fills with its
  white-to-sky colour last, the way every heading's phrase does on this site. Then his paragraph, and his four benefits
  as 3D glass cards flying in one after another (2026-12-14; icons-3d.tsx).

  The scroll writes one number (--p, 0 to 1) on the heading; CSS turns it into each word's light (leistungen.css,
  "Potenzial"). Without script or with reduced motion the statement stands fully lit.
  Round 5 (DE/EN): copy by language.
*/

export function PotenzialSection() {
  const { POTENZIAL } = useCopy().leistungen;
  const words = POTENZIAL.title.split(" ");
  /** The accent phrase takes two words' worth of the scroll to fill. */
  const units = words.length + 2;
  const statement = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();
  // From the statement's top at 92% of the screen until its foot passes 46%.
  const progress = useSectionProgress(statement, ["start 0.92", "end 0.46"]);

  const paint = (value: number) => statement.current?.style.setProperty("--p", reduced ? "1" : value.toFixed(4));
  useMotionValueEvent(progress, "change", paint);
  useEffect(() => {
    statement.current?.style.setProperty("--p", reduced ? "1" : progress.get().toFixed(4));
  }, [reduced, progress]);

  return (
    <Section id="potenzial">
      <Container>
        <h2 ref={statement} className="ls-statement ls-lit mx-auto max-w-[1180px] text-center" style={{ "--u": units } as CSSProperties}>
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              <span className="ls-lit-word" style={{ "--i": i } as CSSProperties}>
                {word.includes("-") ? <span className="whitespace-nowrap">{word}</span> : word}
              </span>{" "}
            </span>
          ))}
          <span className="accent ls-lit-accent" style={{ "--i": words.length } as CSSProperties}>
            {keepCompounds(POTENZIAL.accent)}
          </span>
        </h2>

        <p data-reveal="up" className="t-lead mx-auto mt-8 max-w-[700px] text-center md:mt-10">
          {POTENZIAL.text}
        </p>

        {/* 2026-12-14: the four benefits as the homepage's 3D glass cards (fly-in, tag, title, line); 2026-12-15 a flat wireframe per benefit in place of the 3D icon. */}
        <BenefitCards
          benefits={POTENZIAL.benefits.map((b) => ({ title: b.title, tag: b.tag, line: b.text }))}
          // 2026-12-26 (the client): four new office photos, one per benefit (invoice workflow, customer chat, system
          // integration, a capacity dashboard).
          photos={["/media/pages/leistungen/p1-automation-v7.webp", "/media/pages/leistungen/p2-reaktion-v7.webp", "/media/pages/leistungen/p3-integration-v8.webp", "/media/pages/leistungen/p4-wachstum-v7.webp"]}
          className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 md:mt-24 lg:grid-cols-4 lg:gap-5"
          wide
        />
      </Container>
    </Section>
  );
}
