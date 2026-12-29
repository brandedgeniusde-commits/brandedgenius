"use client";

import { Container, Heading, keepCompounds, Section } from "@/components/system/primitives";
import Image from "next/image";
import { useCopy } from "@/i18n/client";

// 2026-12-16: the wireframes came off the workshop page (client); each tile's back carries its photo again.

/*
  Herausforderungen: his four challenges as four tiles in 3D that turn over one after another as they come into view.
  The front carries the number and the title large; the back carries his line, with the number and title small above
  it, so a turned tile still says everything. Real 3D: each tile has its own perspective, the card keeps its faces in
  3D (preserve-3d) and each face hides its back (backface-visibility), so only one face is ever painted; both faces
  are opaque navy, so nothing shows through mid-turn. At rest the card stands at exactly 0 or 180 degrees, so the text
  is drawn flat and sharp.

  From 1280px: four in a row, turning 260ms apart once the row is well in view. From 640px to 1279px: two by two
  (round 9: four in a row are too narrow there for each line to stay at two lines). Phones: one column, each tile
  turns as it enters. A tile turns once and stays turned. Reduced motion: the turn is instant (the end state).
  Round 5 (DE/EN): copy by language.
  Round 5 (the client's Loom of 2026-11-18, 3:39: "cool AI pictures in their backgrounds"): the back of each tile
  carries a picture made for its challenge across its top, fading into the tile's navy above the line, so the text
  stays on a dark base. The turn reveals it; the front keeps the number and the title alone.
  Round 7 (his Loom of 2026-11-24: "make the subtext smaller here ... one sentence, small one"): each line is one short
  sentence of his (the copy file), in body size (ki-workshop.css).
*/

// 2026-12-26 (the client: "remove the effect when we scroll and reach these grids"): the tiles no longer fly up, turn
// over or pass a light along; each stands showing its photo side, as a turned tile did.
export function KwChallenges() {
  const { KW_CHALLENGES } = useCopy().kiWorkshop;

  return (
    <Section id="herausforderungen">
      <Container>
        <div className="mx-auto max-w-[860px] text-center">
          <Heading title={KW_CHALLENGES.title} accent={KW_CHALLENGES.accent} className="kw-break kw-center" />
          <p data-reveal="up" data-rd="2" className="t-lead mx-auto mt-6 max-w-[620px]">
            {KW_CHALLENGES.text}
          </p>
        </div>

        <div>
        <ol role="list" className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:mt-20 lg:gap-5 xl:grid-cols-4">
          {KW_CHALLENGES.items.map((item) => (
            <li
              key={item.title}
              data-turned=""
              className="kw-flip kw-flip-still kw-flip-static"
            >
              <div className="kw-flip-card">
                <div className="kw-face kw-face-front">
                  {/* 2026-12-10: the "01" corner number came off (client feedback: too robotic). */}
                  <h3 className="kw-flip-title">{item.title}</h3>
                </div>
                <div className="kw-face kw-face-back">
                  <span aria-hidden className="kw-flip-photo">
                    <Image
                      src={item.img}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </span>
                  <p aria-hidden className="kw-flip-mini">{item.title}</p>
                  {/* "KI-Tools" stays whole: on the wider tiles the line broke after "KI-". */}
                  <p className="kw-flip-text">{keepCompounds(item.text)}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        </div>
      </Container>
    </Section>
  );
}
