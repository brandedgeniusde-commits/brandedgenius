"use client";

import { Container, Heading, SecondaryLink, Section } from "@/components/system/primitives";
import { BorderBeam } from "@/components/ui/border-beam";
import { useCopy } from "@/i18n/client";
import { useCycle, useTilt } from "./fx";

/*
  KI-Akademie: one compact band. A single opaque navy plate with a royal light in its corner (the site's plate
  material); on large screens three parts in a row: his heading with his button at its foot, his paragraph, and his
  four advantages as a small set. Phones: the same parts stacked, the button last.
  Round 5 (DE/EN): copy by language.
  2026-12-14: the plate gets a light travelling round its edge, a slow aurora inside, a 3D icon (the stacking cubes)
  over the heading and a gentle pointer tilt; a light walks the four advantages one after another.
*/

export function KwAcademy() {
  const copy = useCopy();
  const { KW_ACADEMY } = copy.kiWorkshop;
  const { LINKS } = copy.site;
  const { ref: cyRef, lit: cyLit, hold: cyHold, release: cyRelease } = useCycle<HTMLUListElement>(KW_ACADEMY.perks.length, 2200);
  const tilt = useTilt<HTMLDivElement>(3);
  return (
    <Section id="akademie">
      <Container>
        <div data-reveal="up">
          <div {...tilt} className="v11-plate kw-academy kw-tilt-plain relative overflow-hidden rounded-[24px] px-6 py-9 sm:px-10 sm:py-11 lg:rounded-[28px] lg:px-12 lg:py-12">
            <div aria-hidden className="kw-academy-aurora" />
            <BorderBeam size={260} duration={10} borderWidth={1.5} />
            <BorderBeam size={200} duration={10} delay={5} borderWidth={1.5} colorFrom="#1a6fe0" colorTo="#dcecff" />
            <div className="relative grid gap-y-8 lg:grid-cols-12 lg:gap-x-10">
              <div className="lg:col-span-4 lg:flex lg:flex-col lg:justify-between">
                <div>
                  <Heading title={KW_ACADEMY.title} accent={KW_ACADEMY.accent} className="kw-break text-[30px] sm:text-[34px] lg:text-[36px]" />
                </div>
                <div className="mt-10 hidden lg:block">
                  <SecondaryLink href={LINKS.contact}>{KW_ACADEMY.cta}</SecondaryLink>
                </div>
              </div>
              <p className="t-body lg:col-span-4 lg:pt-1.5">{KW_ACADEMY.text}</p>
              <div className="lg:col-span-4 lg:pt-1">
                <ul ref={cyRef} role="list" aria-label={KW_ACADEMY.perksLabel} onPointerLeave={cyRelease}>
                  {KW_ACADEMY.perks.map((perk, i) => (
                    <li
                      key={perk}
                      data-lit={cyLit === i ? "" : undefined}
                      onPointerEnter={() => cyHold(i)}
                      className="kw-perk flex items-baseline gap-4 border-t border-white/10 py-3 text-[15px] leading-[1.45] text-white/85 first:border-t-0 first:pt-0"
                    >
                      {/* 2026-12-10: the "01" prefix came off (client feedback: too robotic); a sky dot stands in. */}
                      <span aria-hidden className="flex w-6 shrink-0 justify-start">
                        <span className="kw-perk-dot size-1.5 translate-y-px rounded-full bg-sky" />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:hidden">
                <SecondaryLink href={LINKS.contact}>{KW_ACADEMY.cta}</SecondaryLink>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
