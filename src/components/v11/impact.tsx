"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useInView } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { Container, Heading, Section } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";
import { Tile } from "./bento";
import { CountUp } from "./count";
import { BenefitCards, Principles } from "./impact-cards";

/*
  v11 Business Impact as a bento (the developer: "avoid sections with too much text and use some cool layout"). One
  idea per tile, little text:
  - the worked example as the big featured tile: its title, the −84% and the bar. When the tile comes into view the
    figure counts up from zero while the bar fills to it, on the same curve (the developer: "add loader animated on
    number text from zero"); no scroll link. A slow border light runs round the tile;
  - the three principles in one tile beside it, each with its animated icon ("Datenbasiert, statt Bauchgefühl");
  - the four benefits as tiles that each carry an animated icon and the title only (their sentences stay in the page
    for screen readers);
  - the goal as one wide tile whose sentence opens the booking.
  The seven icons play as one group (icon-well.tsx): in turn while the bento is on screen, at once on hover.
  Phones: the tiles stack in the same order, the benefits two by two.

  Round 4 (the client's Loom of 2026-11-12, video 2 at 0:00 to 0:41): "the icons look amazing, you know, but it's too
  much icons ... we need to redesign it maybe with pictures ... a good mix-up with picture, icons, video clip, text".
  The section is now led by its numbers and has no icons left:
  - the heading splits, the lead on its right (the page no longer stacks every heading on the left);
  - the worked example plays a short silent clip of a live dashboard behind its −84% (Pexels 36435736) under a navy
    grade, so the figure and its bar still read first;
  - the three principles are type alone: the word large, its "statt ..." quiet beside it, on hairlines;
  - the four benefits are photos (real Pexels photos, /media/v11/impact), each with its title on a dark foot;
  - the goal tile stays as it was (the client: fine).

  Round 5 (DE/EN): copy by language (useCopy); each benefit's photo is keyed by its id, never by its title.
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const FILL = { duration: 1.4, delay: 0.2 };

/** The bar is drawn to the figure itself ("−84%" draws to 84%), so it stays honest if the figure ever changes. */
function shareOf(metric: string) {
  const parsed = Number.parseFloat(metric.replace(/[^\d.,]/g, "").replace(",", "."));
  return Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : null;
}

export function ImpactSection() {
  const { IMPACT, LINKS } = useCopy().site;
  const SHARE = shareOf(IMPACT.live.metric);
  const metric = useRef<HTMLDivElement>(null);
  const seen = useInView(metric, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <Section id="impact">
      <Container>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-end lg:gap-x-16">
          <Heading title={IMPACT.title} accent={IMPACT.accent} className="max-w-[760px]" />
          <p data-reveal="up" data-rd="2" className="t-lead mt-6 max-w-[520px] lg:mt-0">
            {IMPACT.text}
          </p>
        </div>

        <div data-reveal-group className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:mt-16 lg:grid-cols-12">
          {/*
            The worked example, over a dashboard. Round 5 (the client's Loom of 2026-11-18: "take a normal picture so
            we are not to have too many videos ... the speed will be better"): a still picture in place of the clip,
            made for this card (a sales manager over his ranked leads, the phone ready; he sits right, where the
            grade lets the picture through). Round 8: made again at 2K through higgscheap (2048x1152), the same
            layout, his lead list in German.
          */}
          <Tile featured className="col-span-2 min-h-[380px] lg:col-span-7 lg:row-span-2" layout="relative flex h-full flex-col justify-between gap-12 overflow-hidden rounded-[24px] p-7 sm:p-9 lg:p-10">
            {/* 2026-12-14 (the client: "add a background video, realistic and cinematic"): the same scene, alive, a 4s
                clip made from this photo (PixVerse V6 through higgscheap), looped with a crossfade; the photo is its
                poster and what reduced motion keeps. */}
            {/* 2026-12-21 (the client: "also remove video ... just needed a static image"): the photo alone again. */}
            <Image src="/media/v11/impact/r8-leads.webp" alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover opacity-60" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_22_52/0.94)_0%,rgb(7_22_52/0.72)_55%,rgb(7_22_52/0.35)_100%),linear-gradient(0deg,rgb(7_22_52/0.85)_0%,rgb(7_22_52/0)_55%)]" />
            <div className="relative">
              {/* 2026-12-10 (client feedback): the card's figure is a worked example, and the label above the title
                  now says so on the card itself ("Beispiel-Szenario" / "Example scenario", site.ts). */}
              {/* 2026-12-26 (the client's mockup): no label above; the title with its accent, then one sentence. */}
              <h3 className="t-h2 max-w-[560px]">
                {IMPACT.live.title} <span className="accent">{IMPACT.live.accent}</span>
              </h3>
              <p className="mt-3 max-w-[420px] text-[16px] leading-relaxed text-white/70">{IMPACT.live.text}</p>
            </div>
            <div ref={metric} className="relative">
              <p className="num text-[clamp(64px,9vw,104px)] leading-none text-white">
                <CountUp value={IMPACT.live.metric} play={seen} duration={FILL.duration} delay={FILL.delay} />
              </p>
              <p className="mt-3 text-[16px] leading-normal text-white/65">{IMPACT.live.metricLabel}</p>
              {SHARE !== null && <Bar share={SHARE} seen={seen} />}
            </div>
          </Tile>

          {/* The three principles: type alone. */}
          <Tile className="col-span-2 lg:col-span-5 lg:row-span-2" layout="flex h-full flex-col justify-center px-6 py-4 sm:px-8 sm:py-6">
            <Principles principles={IMPACT.principles} />
          </Tile>

          {/* The four benefits: glass cards with a 3D icon each, flying in like the Versprechen cards (impact-cards.tsx). */}
          <BenefitCards benefits={IMPACT.benefits} />

          {/* The goal: one wide tile, its sentence opens the booking. */}
          <Tile className="col-span-2 lg:col-span-12">
            {/* 2026-12-26 (the client): only the arrow is the link, not the whole tile. */}
            <div className="flex flex-col gap-8 p-7 sm:p-9 md:flex-row md:items-end md:justify-between lg:p-10">
              <div className="max-w-[720px]">
                <h3 className="t-h2">
                  {IMPACT.goal.title} <span className="accent">{IMPACT.goal.accent}</span>
                </h3>
                <p className="mt-4 text-[17px] leading-relaxed text-white/75">{IMPACT.goal.cta}</p>
              </div>
              <a
                href={LINKS.booking}
                target="_blank"
                rel="noopener"
                aria-label={IMPACT.goal.cta}
                className="group grid size-14 shrink-0 place-items-center self-start rounded-button border border-white/20 text-white transition-[background-color,border-color] duration-200 ease-out hover:border-sky/70 hover:bg-[#0857bd] focus-visible:border-sky/70 focus-visible:bg-[#0857bd] md:self-auto"
              >
                <ArrowUpRight aria-hidden strokeWidth={1.75} className="size-6 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </Tile>
        </div>
      </Container>
    </Section>
  );
}

/* The original's performance bar: a 3px track, a sky fill with a brighter tip; it fills once, with the figure. */
function Bar({ share, seen }: { share: number; seen: boolean }) {
  return (
    <div aria-hidden className="relative mt-8 h-[3px] rounded-full bg-white/12">
      <div className="absolute inset-y-0 left-0 overflow-hidden rounded-full" style={{ width: `${share}%` }}>
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: seen ? "0%" : "-100%" }}
          transition={{ duration: FILL.duration, ease: EASE, delay: FILL.delay }}
          className="absolute inset-0 rounded-full bg-sky motion-reduce:!transform-none"
        >
          <span className="absolute inset-y-0 right-0 w-10 rounded-full bg-linear-to-r from-sky to-ice" />
        </motion.div>
      </div>
    </div>
  );
}
