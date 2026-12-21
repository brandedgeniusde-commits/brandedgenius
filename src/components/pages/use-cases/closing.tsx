"use client";

import { motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { Container, Heading, PrimaryLink, Section } from "@/components/system/primitives";
import { useSectionProgress } from "@/components/system/use-section-progress";
import { useCopy } from "@/i18n/client";
import { useLive } from "./use-live";

/*
  Anfrage, the finale (2026-11-16): his "Ihr Projekt könnte das nächste sein" block. Above his headline the seven
  projects return as small marks of their cover art (the LED wall, the film, the candles, the transfer, the mark, the
  chip, the skyline), set on an arc; from each a line draws down with the scroll, the seven lines converge, and where
  they meet one point lights: the next project. Once it is lit, light keeps running along the lines into it while
  the section is on screen. Then his headline, his paragraph, his button (2026-12-14: one, larger) and his e-mail line. His project form
  is not built here (it has no backend on this site); the buttons lead to his booking and his contact form.

  Two drawings, one composition: a wide arc from tablets up, a tighter one on phones. Reduced motion: drawn and lit.
  Round 5 (DE/EN): copy by language.
*/

type Spot = { x: number; y: number };
/** `labels`: the topic names under the circles (wide drawing only; on phones the arc carries the icons alone). */
type Drawing = { w: number; h: number; size: number; labels: boolean; point: Spot; spots: Spot[] };

/*
  2026-12-19 (the client's reference): the arc now carries seven topics, each an icon in a glass circle with its name
  under it, instead of the projects' cover marks. The lines leave from under the names and meet in the point.
*/
const WIDE: Drawing = {
  w: 1200,
  h: 470,
  size: 130,
  labels: true,
  point: { x: 600, y: 448 },
  spots: [
    { x: 130, y: 205 },
    { x: 290, y: 150 },
    { x: 445, y: 112 },
    { x: 600, y: 96 },
    { x: 755, y: 112 },
    { x: 910, y: 150 },
    { x: 1070, y: 205 },
  ],
};

const NARROW: Drawing = {
  w: 360,
  h: 300,
  size: 50,
  labels: false,
  point: { x: 180, y: 282 },
  spots: [
    { x: 26, y: 132 },
    { x: 78, y: 90 },
    { x: 129, y: 63 },
    { x: 180, y: 52 },
    { x: 231, y: 63 },
    { x: 282, y: 90 },
    { x: 334, y: 132 },
  ],
};

/** The seven isometric glass illustrations cut from the client's mockup of 2026-12-21 (soft-edged, on the page's navy). */
const TOPIC_ICONS = [1, 2, 3, 4, 5, 6, 7].map((n) => `/media/icons3d/uc-topic-${n}-cut.webp`);
const LABEL_SIZE = 16;
const LABEL_LEAD = 20;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const r1 = (v: number) => Math.round(v * 10) / 10;
/** Outer lines start first (they are longer), the middle one last; all are drawn by 0.86. */
const drawn = (p: number, i: number) => clamp01((p - (3 - Math.abs(i - 3)) * 0.05) / 0.71);

function lineFor(d: Drawing, s: Spot, lines: number) {
  const start = d.labels ? s.y + d.size / 2 + 14 + lines * LABEL_LEAD + 10 : s.y + d.size * 0.62;
  const bend = d.point.x + (s.x - d.point.x) * 0.12;
  return `M${s.x} ${r1(start)} C${s.x} ${r1(start + d.h * 0.34)} ${r1(bend)} ${r1(d.point.y - d.h * 0.24)} ${d.point.x} ${d.point.y}`;
}

export function ClosingSection() {
  const copy = useCopy();
  const { UC_CLOSING } = copy.useCases;
  const { LINKS } = copy.site;
  const band = useRef<HTMLDivElement>(null);
  const progress = useSectionProgress(band, ["start 90%", "end 55%"]);
  const live = useMotionValue(0);
  // Both values are read on every run: a computed value only follows the values its first run reads.
  const p = useTransform(() => {
    const scrolled = progress.get();
    return live.get() ? scrolled : 1;
  });

  useEffect(() => {
    live.set(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1);
  }, [live]);

  // Once the lines have met, the light runs into the point (CSS, while on screen).
  useMotionValueEvent(p, "change", (v) => {
    const el = band.current;
    if (!el) return;
    if (v >= 0.97) el.dataset.done = "";
    else delete el.dataset.done;
  });

  useLive(band);

  return (
    <Section id="anfrage">
      <Container>
        <div ref={band} role="img" aria-label={UC_CLOSING.label} className="uc-converge uc-live" data-done="">
          <Converge drawing={WIDE} topics={UC_CLOSING.topics} p={p} className="hidden md:block" />
          <Converge drawing={NARROW} topics={UC_CLOSING.topics} p={p} className="md:hidden" />
        </div>

        <div className="mx-auto mt-10 flex max-w-[1080px] flex-col items-center text-center md:mt-12">
          {/* His title on one line, his blue phrase on the next (uc-split in use-cases.css). */}
          <Heading title={UC_CLOSING.title} accent={UC_CLOSING.accent} className="uc-split max-w-[1060px]" />
          <p data-reveal="up" data-rd="2" className="t-lead mt-6 max-w-[660px]">
            {UC_CLOSING.text}
          </p>
          {/* 2026-12-14: one large button (the second one came off). */}
          <div data-reveal="up" data-rd="3" className="uc-cta-wrap mt-10 md:mt-12">
            <PrimaryLink href={LINKS.booking} size="lg" className="uc-cta">
              {UC_CLOSING.primary}
            </PrimaryLink>
          </div>
          <p data-reveal="up" data-rd="4" className="mt-9 text-[15px] text-white/60">
            {UC_CLOSING.emailLabel}{" "}
            <a href={`mailto:${UC_CLOSING.email}`} className="font-medium text-white underline decoration-white/25 underline-offset-[5px] transition-colors duration-200 hover:text-sky hover:decoration-sky/60">
              {UC_CLOSING.email}
            </a>
          </p>
        </div>
      </Container>
    </Section>
  );
}

function Converge({ drawing, topics, p, className }: { drawing: Drawing; topics: readonly (readonly string[])[]; p: MotionValue<number>; className?: string }) {
  const glow = useTransform(() => clamp01((p.get() - 0.78) / 0.2));
  const haloScale = useTransform(() => 0.4 + 0.6 * glow.get());
  const core = useTransform(() => 0.25 + 0.75 * glow.get());
  const { point } = drawing;
  return (
    <svg viewBox={`0 0 ${drawing.w} ${drawing.h}`} aria-hidden focusable="false" className={`uc-converge-svg ${className ?? ""}`}>
      <defs>
        <radialGradient id={`uc-point-${drawing.w}`}>
          <stop offset="0" stopColor="#69bff8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#69bff8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {drawing.spots.map((spot, i) => (
        <Strand key={i} index={i} d={lineFor(drawing, spot, topics[i]?.length ?? 1)} p={p} />
      ))}
      {drawing.spots.map((spot, i) => (
        <Topic key={i} icon={TOPIC_ICONS[i]} lines={drawing.labels ? (topics[i] ?? []) : []} spot={spot} size={drawing.size} index={i} p={p} />
      ))}
      <motion.circle cx={point.x} cy={point.y} r={drawing.size * 0.75} fill={`url(#uc-point-${drawing.w})`} style={{ opacity: glow, scale: haloScale }} className="uc-converge-halo" />
      <circle cx={point.x} cy={point.y} r={drawing.size * 0.2} fill="none" stroke="#69bff8" strokeWidth="1.5" className="uc-converge-ring" />
      <circle cx={point.x} cy={point.y} r={drawing.size * 0.2} fill="none" stroke="#dcecff" strokeWidth="1" className="uc-converge-ring uc-converge-ring-2" />
      <motion.circle cx={point.x} cy={point.y} r={drawing.size * 0.1} fill="#f4f9ff" style={{ opacity: core }} />
    </svg>
  );
}

function Strand({ index, d, p }: { index: number; d: string; p: MotionValue<number> }) {
  const length = useTransform(() => drawn(p.get(), index));
  return (
    <g>
      <path d={d} fill="none" stroke="#ffffff" strokeOpacity="0.07" />
      <motion.path d={d} fill="none" stroke="#69bff8" strokeOpacity="0.55" strokeWidth="1.25" style={{ pathLength: length }} />
      <path d={d} pathLength={1} fill="none" stroke="#eaf6ff" strokeWidth="2" strokeLinecap="round" className="uc-strand-light" style={{ animationDelay: `${(index * 0.37).toFixed(2)}s` }} />
    </g>
  );
}

/** A topic: its glass icon tile, its name (one or two lines) under it. */
function Topic({ icon, lines, spot, size, index, p }: { icon: string; lines: readonly string[]; spot: Spot; size: number; index: number; p: MotionValue<number> }) {
  const opacity = useTransform(() => clamp01(p.get() * 5 - (3 - Math.abs(index - 3)) * 0.35));
  const r = size / 2;
  return (
    <motion.g style={{ opacity }}>
      <g transform={`translate(${spot.x} ${spot.y})`}>
        <image href={icon} x={-r} y={-r} width={size} height={size} preserveAspectRatio="xMidYMid meet" aria-hidden />
        {lines.map((line, i) => (
          <text key={line} y={r + 14 + LABEL_SIZE * 0.8 + i * LABEL_LEAD} textAnchor="middle" fontSize={LABEL_SIZE} fontWeight={500} fill="#f1f1ee" fillOpacity="0.92">
            {line}
          </text>
        ))}
      </g>
    </motion.g>
  );
}
