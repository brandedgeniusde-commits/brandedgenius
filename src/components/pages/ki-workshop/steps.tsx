"use client";

import Image from "next/image";
import { type CSSProperties } from "react";
import { Container, Heading, Section } from "@/components/system/primitives";
import { useCopy, useWords } from "@/i18n/client";
import { useCycle } from "./fx";

/*
  Ablauf (2026-12-26, the client: replace the project plan completely): his five steps as one path. On desktop a
  single rail runs across the five numbered nodes, each with its step in a glass card under it; on phones and tablets
  the same path runs down, the cards beside the nodes. Once the path is on screen a light walks from step to step: its
  node and card brighten and the rail fills up to it. Hovering a step holds the light there.

  Then his quote, large and calm, centred, with his small round portrait, name and role.
  Reduced motion: the path stands complete, the first step lit.
  Round 5 (DE/EN): copy by language, and the quote marks of each language.
*/

/* The marks around his quote (round 5, DE/EN): German low-high quotes, English curly ones (a display quote at 36px;
   straight marks look like inch signs at that size). */
const WORDS = {
  de: { open: "„", close: "“" },
  en: { open: "“", close: "”" },
};

export function KwSteps() {
  const { KW_MEDIA, KW_STEPS } = useCopy().kiWorkshop;
  const words = useWords(WORDS);
  const last = KW_STEPS.items.length - 1;
  const { ref, on, lit, hold, release } = useCycle<HTMLOListElement>(KW_STEPS.items.length, 2600);

  return (
    <Section id="ablauf">
      <Container>
        <div className="mx-auto max-w-[760px] text-center">
          <Heading title={KW_STEPS.title} accent={KW_STEPS.accent} className="kw-break kw-center" />
        </div>

        <ol
          ref={ref}
          role="list"
          data-live={on ? "" : undefined}
          onPointerLeave={release}
          className="kw-path mt-12 md:mt-16 lg:mt-20"
          style={{ "--fill": lit / last } as CSSProperties}
        >
          <span aria-hidden className="kw-path-rail">
            <span className="kw-path-fill" />
          </span>
          {KW_STEPS.items.map((step, i) => (
            <li
              key={step.title}
              data-reveal="up"
              data-rd={String(i + 1)}
              data-lit={lit === i ? "" : undefined}
              data-past={i < lit ? "" : undefined}
              onPointerEnter={() => hold(i)}
              className="kw-path-step"
            >
              <span aria-hidden className="kw-path-node">
                <span className="num">{i + 1}</span>
              </span>
              <div className="kw-path-card">
                <h3 className="text-[18px] leading-[1.3] font-medium tracking-[-0.01em] text-white lg:text-[19px]">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-pretty text-white/65">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <figure className="mx-auto mt-24 max-w-[960px] text-center md:mt-32 lg:mt-36">
          <blockquote data-reveal="up" className="text-[23px] leading-[1.4] tracking-[-0.015em] text-balance text-white/90 sm:text-[30px] lg:text-[36px] lg:leading-[1.34]">
            <p>
              <span className="text-sky">{words.open}</span>
              {KW_STEPS.quote}
              <span className="text-sky">{words.close}</span>
            </p>
          </blockquote>
          <figcaption data-reveal="up" data-rd="2" className="mt-8 inline-flex items-center gap-4 text-left lg:mt-10">
            <span className="relative shrink-0">
              <span aria-hidden className="kw-avatar-ring" />
              <span className="relative block size-14 overflow-hidden rounded-full shadow-[0_0_0_1px_rgb(255_255_255/0.16),0_0_0_6px_rgb(105_191_248/0.08)]">
                <Image src={KW_MEDIA.face} alt="" fill sizes="56px" className="object-cover" />
              </span>
            </span>
            <span>
              <span className="block text-[16px] leading-tight font-medium text-white">{KW_STEPS.author}</span>
              <span className="mt-1 block text-[14px] leading-tight text-silver">{KW_STEPS.role}</span>
            </span>
          </figcaption>
        </figure>
      </Container>
    </Section>
  );
}
