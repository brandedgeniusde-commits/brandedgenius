"use client";

import { Container, Heading } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";
import { PromiseCards } from "./promise-cards";

/*
  v11 Unser Versprechen. The statement and a short intro on top, the four promises below as cards that rise in as
  the section comes on screen and open into a modal with their detail (promise-cards.tsx).

  History: v1's pinned scroll story with one 3D card turning through the figures (rounds 1 to 6) gave way on
  2026-12-14 to the cards (the client: "very confusing ... in cards we are giving just numbers, not giving anything
  text to prove it", then: "all small cards come onto the screen animated; a click opens one in a modal and shows
  the detail ... no photos, infographics and 3D icons"). The section no longer pins.

  Round 5 (DE/EN): copy by language.
*/

export function PromiseSection() {
  const { PROMISE } = useCopy().site;
  // The title ends in a dash: a no-break space keeps it with "schafft", so no line ever starts with it.
  const TITLE = PROMISE.title.replace(/ –$/, " –");
  return (
    <section id="mehrwert" className="v11-promise relative overflow-x-clip py-20 md:py-28">
      <Container>
        <div className="grid gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-end lg:gap-x-16">
          <Heading title={TITLE} accent={PROMISE.accent} className="max-w-[820px] text-[length:clamp(2rem,1.1rem+2.2vw,3.25rem)]" />
          <p data-reveal="up" data-rd="1" className="max-w-[400px] text-[15px] leading-[1.6] text-white/60 lg:pb-2 lg:text-[17px]">
            {PROMISE.intro}
          </p>
        </div>

        <div className="mt-10 lg:mt-14">
          <PromiseCards
            figures={PROMISE.figures}
            words={{ proofTitle: PROMISE.proofTitle, more: PROMISE.more, close: PROMISE.close, prev: PROMISE.prev, next: PROMISE.next }}
          />
        </div>
      </Container>
    </section>
  );
}
