"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FOCUS, FormatAccordion } from "./workshop-formats";
import { WorkshopTopics } from "./workshop-topics";
import { Container, Heading, Section } from "@/components/system/primitives";
import { useCopy, useWords } from "@/i18n/client";

/*
  KI-Workshop, an editorial spread. Header: the headline, tagline and intro on the left; on desktop Roman's quote
  stands beside them as a pull quote (a 1px sky rule, no card, no photo). Signature: the four formats as an image
  accordion. Desktop shows four tall photos in a row; the hovered, focused or tapped panel widens from 1fr to 2.4fr
  (flex-grow, 500ms ease-out-expo) and shows its description under the photo, the others keep number and title.
  Phones and tablets: every format with its own 3:2 photo and its text, nothing to switch. Then the topics
  (workshop-topics.tsx): one large display line that shows them one at a time, the full list under it, and the
  booking link.

  The open panel's description has a fixed measure, so it never rewraps while the panel grows; it is clipped by its
  own wrapper and fades in once the panel has room. Collapsed descriptions are visibility: hidden, so assistive
  technology only reads the expanded one. Reduced motion: the global CSS rule cuts every transition to an instant
  change, so the markup is identical on the server and in the browser.

  Round 5 (DE/EN): copy by language (useCopy); the quote marks by language in WORDS.
*/

const WORDS = {
  de: { quote: (text: string) => `„${text}“` },
  en: { quote: (text: string) => `"${text}"` },
};

const HOVER_INTENT_MS = 180; // sweeping the pointer across the row does not set every panel gliding

const CARD_SIZES = "(min-width: 768px) calc(50vw - 44px), (min-width: 640px) calc(50vw - 32px), calc(100vw - 40px)";

export function WorkshopSection() {
  const { WORKSHOP } = useCopy().site;
  const words = useWords(WORDS);
  const [active, setActive] = useState(0);
  // The panels take turns on their own until the reader picks one.
  const [auto, setAuto] = useState(true);
  const hoverTimer = useRef<number | undefined>(undefined);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  useEffect(() => {
    const timer = hoverTimer;
    return () => window.clearTimeout(timer.current);
  }, []);

  const open = (index: number) => {
    window.clearTimeout(hoverTimer.current);
    setActive(index);
  };

  // Mouse only: touch opens a panel by tapping it (click), never by the pointer passing over it.
  const hoverOpen = (index: number, pointerType: string) => {
    if (pointerType !== "mouse") return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActive(index), HOVER_INTENT_MS);
  };

  const cancelHover = () => window.clearTimeout(hoverTimer.current);

  // Left and right arrows move between the panels (focus opens them); Home and End jump to the ends.
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = WORKSHOP.formats.length - 1;
    const target =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (target < 0) return;
    event.preventDefault();
    buttons.current[target]?.focus();
  };

  return (
    <Section id="ki-workshop">
      <Container>
        <div className="grid gap-y-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-6">
            <Heading title={WORKSHOP.title} accent={WORKSHOP.accent} />
            <p data-reveal="up" data-rd="2" className="mt-4 text-[20px] leading-[1.4] font-medium tracking-[-0.01em] text-silver">
              {WORKSHOP.tagline}
            </p>
            <p data-reveal="up" data-rd="3" className="t-lead mt-4 max-w-[560px]">
              {WORKSHOP.text}
            </p>
          </div>

          {/* Roman's quote: its sky rule draws down first, then the words and his name appear. */}
          <figure className="lg:col-span-5 lg:col-start-8 lg:pt-1.5">
            <blockquote className="relative pl-6 text-[22px] leading-[1.42] tracking-[-0.01em] text-pretty text-white/90 sm:text-[24px] xl:text-[26px]">
              <span aria-hidden data-reveal="rule-y" data-rd="2" className="absolute inset-y-0 left-0 w-px bg-sky" />
              <p data-reveal="up" data-rd="4">
                {words.quote(WORKSHOP.quote)}
              </p>
            </blockquote>
            <figcaption data-reveal="up" data-rd="5" className="mt-4 pl-6 text-[15px] leading-normal text-silver">
              {WORKSHOP.author}
            </figcaption>
          </figure>
        </div>

        <div className="mt-16 md:mt-24">
          {/* Desktop: the image accordion (2026-12-14: its own entrance, turns on its own, a livelier open panel). */}
          <FormatAccordion
            formats={WORKSHOP.formats}
            label={WORKSHOP.formatsLabel}
            active={active}
            auto={auto}
            baseId={baseId}
            buttons={buttons}
            onOpen={(i) => {
              setAuto(false);
              open(i);
            }}
            onHover={(i, type) => {
              if (type === "mouse") setAuto(false);
              hoverOpen(i, type);
            }}
            onCancel={cancelHover}
            onKey={onKey}
            onNext={() => setActive((a) => (a + 1) % WORKSHOP.formats.length)}
          />

          {/* Phones and tablets: every format with its photo and text, nothing to open. */}
          <ul role="list" aria-label={WORKSHOP.formatsLabel} className="grid gap-y-12 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:hidden">
            {WORKSHOP.formats.map((format, i) => (
              <li key={format.title}>
                <div data-reveal="photo" className="frame aspect-[3/2]">
                  <Image
                    src={format.img}
                    alt={format.title}
                    fill
                    quality={85}
                    sizes={CARD_SIZES}
                    style={{ objectPosition: FOCUS[i] }}
                    className="object-cover"
                  />
                </div>
                {/* 2026-12-10: the "01" prefix came off (client feedback: too robotic); the title stands alone. */}
                <h3 className="mt-5 text-[20px] leading-[1.3] font-medium tracking-[-0.01em] text-white">{format.title}</h3>
                <p className="t-body mt-2">{format.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <WorkshopTopics />
      </Container>
    </Section>
  );
}
