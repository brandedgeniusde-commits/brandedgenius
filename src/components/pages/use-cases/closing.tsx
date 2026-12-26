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
/**
  `spots`: where each topic's first line sits (its baseline); `title`/`sub`: the two lines' font sizes; `lead`: the
  gap between them; `rule`: the short underline's width. `node`: the radius of the meeting point's inner circle.
*/
type Drawing = { w: number; h: number; title: number; sub: number; lead: number; rule: number; node: number; point: Spot; spots: Spot[] };

/*
  2026-12-26 (the client's reference): the glass icons came off. Each topic is now its name alone, a bold first line
  and a lighter second one over a short rule, on the same arc; the lines leave from under the rule and meet in a
  diamond inside a ringed point.
*/
const WIDE: Drawing = {
  w: 1200,
  h: 430,
  title: 19,
  sub: 17,
  lead: 25,
  rule: 44,
  node: 17,
  point: { x: 600, y: 392 },
  spots: [
    { x: 105, y: 196 },
    { x: 275, y: 138 },
    { x: 437, y: 84 },
    { x: 600, y: 56 },
    { x: 763, y: 84 },
    { x: 925, y: 138 },
    { x: 1095, y: 196 },
  ],
};

/* Phones: the same seven names, staggered on two rows so neighbours never touch. */
const NARROW: Drawing = {
  w: 400,
  h: 340,
  title: 13,
  sub: 12,
  lead: 16,
  rule: 24,
  node: 11,
  point: { x: 200, y: 312 },
  spots: [
    { x: 48, y: 118 },
    { x: 99, y: 44 },
    { x: 149, y: 118 },
    { x: 200, y: 44 },
    { x: 251, y: 118 },
    { x: 301, y: 44 },
    { x: 352, y: 118 },
  ],
};

/** The rule sits this far under the second line's baseline; the line starts this far under the rule. */
const RULE_GAP = 0.75;
const LINE_GAP = 0.7;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const r1 = (v: number) => Math.round(v * 10) / 10;
/** Outer lines start first (they are longer), the middle one last; all are drawn by 0.86. */
const drawn = (p: number, i: number) => clamp01((p - (3 - Math.abs(i - 3)) * 0.05) / 0.71);

function ruleY(d: Drawing, s: Spot) {
  return s.y + d.lead + d.sub * RULE_GAP;
}

function lineFor(d: Drawing, s: Spot) {
  const start = ruleY(d, s) + d.sub * LINE_GAP;
  const bend = d.point.x + (s.x - d.point.x) * 0.12;
  return `M${s.x} ${r1(start)} C${s.x} ${r1(start + d.h * 0.3)} ${r1(bend)} ${r1(d.point.y - d.h * 0.22)} ${d.point.x} ${d.point.y}`;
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
  const core = useTransform(() => 0.35 + 0.65 * glow.get());
  const { point, node } = drawing;
  const k = node * 0.46;
  return (
    <svg viewBox={`0 0 ${drawing.w} ${drawing.h}`} aria-hidden focusable="false" className={`uc-converge-svg ${className ?? ""}`}>
      <defs>
        <radialGradient id={`uc-point-${drawing.w}`}>
          <stop offset="0" stopColor="#69bff8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#69bff8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {drawing.spots.map((spot, i) => (
        <Strand key={i} index={i} d={lineFor(drawing, spot)} p={p} />
      ))}
      {drawing.spots.map((spot, i) => (
        <Topic key={i} lines={topics[i] ?? []} spot={spot} drawing={drawing} index={i} p={p} />
      ))}
      <motion.ellipse cx={point.x} cy={point.y} rx={node * 5.2} ry={node * 3} fill={`url(#uc-point-${drawing.w})`} style={{ opacity: glow, scale: haloScale }} className="uc-converge-halo" />
      <circle cx={point.x} cy={point.y} r={node * 1.55} fill="none" stroke="#69bff8" strokeOpacity="0.3" strokeWidth="1" />
      <circle cx={point.x} cy={point.y} r={node * 1.55} fill="none" stroke="#69bff8" strokeWidth="1.5" className="uc-converge-ring" />
      <circle cx={point.x} cy={point.y} r={node} fill="#0b1f45" stroke="#69bff8" strokeOpacity="0.7" strokeWidth="1.25" />
      <motion.path d={`M${point.x} ${r1(point.y - k)} L${r1(point.x + k)} ${point.y} L${point.x} ${r1(point.y + k)} L${r1(point.x - k)} ${point.y} Z`} fill="#e3f1ff" style={{ opacity: core }} />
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

/** A topic: its bold first line, its lighter second line and a short rule under them. */
function Topic({ lines, spot, drawing, index, p }: { lines: readonly string[]; spot: Spot; drawing: Drawing; index: number; p: MotionValue<number> }) {
  const opacity = useTransform(() => clamp01(p.get() * 5 - (3 - Math.abs(index - 3)) * 0.35));
  const [first, second] = lines;
  const rule = ruleY(drawing, spot);
  return (
    <motion.g style={{ opacity }}>
      <text x={spot.x} y={spot.y} textAnchor="middle" fontSize={drawing.title} fontWeight={600} fill="#ffffff">
        {first}
      </text>
      {second ? (
        <text x={spot.x} y={spot.y + drawing.lead} textAnchor="middle" fontSize={drawing.sub} fontWeight={400} fill="#c9d8ee" fillOpacity="0.85">
          {second}
        </text>
      ) : null}
      <line x1={spot.x - drawing.rule / 2} x2={spot.x + drawing.rule / 2} y1={rule} y2={rule} stroke="#9fc4ea" strokeOpacity="0.45" strokeWidth="1.25" />
    </motion.g>
  );
}
