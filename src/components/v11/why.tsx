"use client";

import type { Variant } from "motion/react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Container, Section } from "@/components/system/primitives";
import { InView } from "@/components/ui/in-view";
import { TextEffect } from "@/components/ui/text-effect";
import { accentWordStyle } from "@/components/system/accent";
import { useCopy, useWords } from "@/i18n/client";
import type { IconName } from "./icons";
import { WhyTiles, type Reason } from "./why-tiles";

/*
  v11 round 4 (the client's Loom of 2026-11-12, video 2 at 0:20 to 0:36, scrolling up to these tiles): "here again
  icons, here again icons ... It should be a good mix-up with picture, icons, video clip, text ... every section a
  little bit different and unique". The six reasons are now a bento of mixed sizes and media, each medium chosen for
  what the reason says:
  - Persönliche Experten-Positionierung: Roman himself (his own photo), the tall tile.
  - KI-Automatisierung mit realem Business-Use: a short silent clip of real work at a laptop (Pexels 30712136), wide.
  - Schnelle Pilotprojekte: the one animated icon left (the rocket).
  - Beratung & Umsetzung aus einer Hand: words only, its sentence on show.
  - Marketing & Vertriebs-Erfahrung: Roman in a client meeting (his own photo).
  - Team-Workshops inklusive: Roman leading a team session (his own photo).
  Desktop: four columns, the Roman tile two rows tall, the clip two columns wide. Phones: two columns in reading order.

  Round 5 (DE/EN): copy by language (useCopy, the photo's alt in WORDS); each tile's medium and place are keyed by the
  reason's id (content/site.ts WHY.reasons), never by its words.
*/
type ReasonMedia =
  | { kind: "photo"; src: string; position?: string; sizes?: string; quality?: number }
  | { kind: "clip"; src: string; poster: string }
  | { kind: "icon"; icon: IconName }
  | { kind: "text" };
const REASON_MEDIA: Record<string, ReasonMedia> = {
  positionierung: { kind: "photo", src: "/media/photos/roman-standing.webp", position: "50% 20%" },
  // 2026-12-26 (the client: the woman at the edge was cut in half): a crop of the same photo with Roman alone.
  erfahrung: { kind: "photo", src: "/media/photos/roman-consult-solo.webp", position: "50% 30%" },
  // 2026-12-26 (the client): the blurred clip frame gave way to a sharp photo of the AI phone assistant on a desk. It
  // spans three columns, so it is served at that width (not the one-column default) and framed on the man and the screen.
  // Later the same day: upscaled to 4K and served at quality 95 ("don't lower the quality").
  "business-use": { kind: "photo", src: "/media/photos/ki-telefonassistent.webp", position: "50% 4%", sizes: "(min-width: 1024px) 66vw, 100vw", quality: 95 },
  // 2026-12-26 (the client: "too much text and no image"): Roman with a team at their laptops, title only.
  "aus-einer-hand": { kind: "photo", src: "/media/workshop/r9-roman-individuell.webp", position: "74% 30%" },
  pilotprojekte: { kind: "icon", icon: "rocket" },
  workshops: { kind: "photo", src: "/media/photos/roman-meeting.webp", position: "50% 30%" },
};
/* The English page shows the same photo with the phone screen in English. */
const REASON_MEDIA_EN: Record<string, ReasonMedia> = {
  ...REASON_MEDIA,
  "business-use": { ...(REASON_MEDIA["business-use"] as Extract<ReasonMedia, { kind: "photo" }>), src: "/media/photos/ki-telefonassistent-en.webp" },
};
/* Reading order on phones, and each tile's place in the desktop grid (four columns, two rows). */
// 2026-12-19 (the client: remove the third card of the first row, "Fast pilot projects", and widen the second to fill
// its place): "business-use" now runs over columns 2 to 4; on phones "aus-einer-hand" stands beside Roman's tall tile
// over both of its rows, so no gap opens.
const REASON_ORDER = ["positionierung", "aus-einer-hand", "business-use", "erfahrung", "workshops"];
const REASON_PLACE: Record<string, string> = {
  positionierung: "row-span-2 min-h-[340px] lg:col-start-1 lg:row-start-1 lg:min-h-0",
  "business-use": "col-span-2 aspect-[16/9] lg:col-start-2 lg:col-end-5 lg:row-start-1 lg:aspect-auto",
  "aus-einer-hand": "row-span-2 min-h-[164px] lg:col-start-2 lg:row-start-2 lg:row-span-1",
  erfahrung: "aspect-[4/5] lg:col-start-3 lg:row-start-2 lg:aspect-auto",
  workshops: "aspect-[4/5] lg:col-start-4 lg:row-start-2 lg:aspect-auto",
};


const WORDS = {
  de: { teamAlt: "Roman Tränkle und das Team von Branded Genius" },
  en: { teamAlt: "Roman Tränkle and the Branded Genius team" },
};

/*
  Warum Branded Genius, the page's "Über uns": the headline centred (the title solid, the accent revealed word by word
  with Motion Primitives TextEffect), the team photo under it in a small centred, rounded 4:3 frame, its caption, then
  the paragraph and the reasons.

  2026-12-21 (the client: "the image should not get bigger when I scroll ... it should pass small when I scroll
  down"): the scroll expansion is gone. The section used to pin for 240svh while the photo opened to the full screen
  and the headline's lines slid apart; now nothing pins and nothing grows, the photo keeps its small size and scrolls
  past with the page.
*/

const EASE = [0.16, 1, 0.3, 1] as const;

/*
  The headline's second line: the page's shared accent, word by word (system/accent.ts): each word a solid colour from
  the accent gradient at its place, with the light every accent carries.
*/
function accentSegmentStyle(segment: string, index: number, segments: string[]) {
  if (!segment.trim()) return undefined;
  const words = segments.filter((part) => part.trim());
  const at = segments.slice(0, index).filter((part) => part.trim()).length;
  return accentWordStyle(at, words.length);
}

/** Keeps hyphenated German compounds whole, as the Heading primitive does, so "KI-Beratung" never breaks after "KI-". */
function keepWhole(text: string): ReactNode {
  return text.split(/(\s+)/).map((part, i) =>
    part.includes("-") && part.trim() ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  );
}

// The accent's words rise 12px and fade in; the preset's 20px rise is too much at this size.
const WORD = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

const RISE: { hidden: Variant; visible: Variant } = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};
const VIEW = { once: true, margin: "0px 0px -10% 0px" } as const;

export function WhySection() {
  const { WHY } = useCopy().site;
  const words = useWords(WORDS);
  const media = useWords({ de: REASON_MEDIA, en: REASON_MEDIA_EN });
  const reasons = REASON_ORDER.map((id) => WHY.reasons.find((r) => r.id === id)).filter((r): r is Reason => Boolean(r));

  return (
    <Section id="ueber-uns">
      <Container>
        <div className="text-center">
          <h2 className="text-[clamp(1.875rem,9.2vw,2.25rem)] leading-[1.06] font-medium tracking-[-0.03em] text-balance text-white md:text-[48px] lg:text-[56px]">
            <span className="block">{keepWhole(WHY.title)}</span>
            <span className="block">
              <TextEffect
                as="span"
                per="word"
                preset="slide"
                delay={0.25}
                variants={{ item: WORD }}
                segmentTransition={{ duration: 0.8, ease: EASE }}
                segmentStyle={accentSegmentStyle}
                className="block pb-[0.06em] font-normal"
              >
                {WHY.accent}
              </TextEffect>
            </span>
          </h2>

          <figure>
            {/* The team photo: one small frame, the same size the whole way past. */}
            <div className="relative mx-auto mt-10 aspect-[4/3] w-full max-w-[640px] overflow-hidden rounded-[28px] bg-deep md:mt-14">
              <Image
                src="/media/photos/team.webp"
                alt={words.teamAlt}
                fill
                quality={85}
                sizes="(min-width: 720px) 640px, 92vw"
                className="object-cover object-[50%_20%]"
              />
            </div>
            <figcaption className="mt-5">
              <span className="block text-[17px] leading-snug font-medium text-white">{WHY.center.title}</span>
              <span className="mt-1 block text-[14px] leading-normal text-silver">{WHY.center.text}</span>
            </figcaption>
          </figure>
        </div>
      </Container>

      <Container className="pt-20 md:pt-28">
        <InView variants={RISE} transition={{ duration: 0.8, ease: EASE }} viewOptions={VIEW}>
          <p className="t-lead max-w-[640px]">{WHY.text}</p>
        </InView>

        <WhyTiles reasons={reasons} media={media} place={REASON_PLACE} />
      </Container>
    </Section>
  );
}

