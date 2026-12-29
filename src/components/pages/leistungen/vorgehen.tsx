"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Container, Heading, PrimaryLink, Section } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";

/*
  Unser Vorgehen, 2026-12-26 (the client's second mockup): the heading, the line under it and the booking button on
  the left; on the right the five phases as slanted glass bars that follow a curved line of light bowing out to the
  left, a glowing point on the line at each bar. The curve is measured from the bars themselves (each point at its
  bar's middle), so it fits whatever height the text gives them. No entrance or hover effects. Phones: the bars stack
  straight, the line and points run down their left.
*/

// How far each bar sits in from the left on wide screens: the curve bows out most at the middle bar.
const INSET = [52, 22, 8, 22, 56];
const DOT_GAP = 30; // from a point to its bar's left edge

type Geo = { w: number; h: number; pts: { x: number; y: number }[] };

/** A smooth path through the points (Catmull-Rom as cubic Béziers), stretched a little past the first and last. */
function curve(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  const first = { x: pts[0].x + (pts[0].x - pts[1].x) * 0.6, y: pts[0].y - (pts[1].y - pts[0].y) * 0.45 };
  const n = pts.length;
  const last = { x: pts[n - 1].x + (pts[n - 1].x - pts[n - 2].x) * 0.6, y: pts[n - 1].y + (pts[n - 1].y - pts[n - 2].y) * 0.45 };
  const p = [first, ...pts, last];
  let d = `M${p[0].x} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function VorgehenSection() {
  const { VORGEHEN, CLOSING } = useCopy().leistungen;
  const { LINKS } = useCopy().site;
  const list = useRef<HTMLOListElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);

  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return undefined;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const pts = [...el.querySelectorAll<HTMLElement>("[data-bar]")].map((bar) => {
        const r = bar.getBoundingClientRect();
        return { x: Math.round(r.left - box.left - DOT_GAP), y: Math.round(r.top - box.top + r.height / 2) };
      });
      setGeo({ w: box.width, h: box.height, pts });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <Section id="vorgehen">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
          <div>
            <Heading title={VORGEHEN.title} accent={VORGEHEN.accent} />
            <p className="t-lead mt-6 max-w-[460px]">{VORGEHEN.text}</p>
            {/* 2026-12-26: the booking button of the closing panel that came off the page. */}
            <div className="mt-10">
              <PrimaryLink href={LINKS.booking} size="lg">
                {CLOSING.primary}
              </PrimaryLink>
            </div>
          </div>

          <ol ref={list} role="list" className="relative flex flex-col gap-4 pr-3 pl-10 md:gap-5 md:pr-3 md:pl-0">
            {geo && geo.pts.length > 1 && (
              <svg aria-hidden width={geo.w} height={geo.h} className="pointer-events-none absolute inset-0 overflow-visible" fill="none">
                <defs>
                  <linearGradient id="vg-arc" x1="0" y1="0" x2="0" y2={geo.h} gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#69bff8" stopOpacity="0" />
                    <stop offset="12%" stopColor="#3aa8ff" />
                    <stop offset="88%" stopColor="#3aa8ff" />
                    <stop offset="100%" stopColor="#69bff8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={curve(geo.pts)} stroke="rgb(58 168 255 / 0.35)" strokeWidth={8} strokeLinecap="round" style={{ filter: "blur(4px)" }} />
                <path d={curve(geo.pts)} stroke="url(#vg-arc)" strokeWidth={2.5} strokeLinecap="round" />
                {geo.pts.map((pt) => (
                  <g key={`${pt.x}-${pt.y}`}>
                    <circle cx={pt.x} cy={pt.y} r={13} fill="rgb(58 168 255 / 0.25)" style={{ filter: "blur(5px)" }} />
                    <circle cx={pt.x} cy={pt.y} r={9} fill="#0a2a5c" stroke="#69bff8" strokeWidth={2.5} />
                    <circle cx={pt.x} cy={pt.y} r={4.5} fill="#dff3ff" />
                  </g>
                ))}
              </svg>
            )}
            {VORGEHEN.phases.map((phase, i) => (
              <li key={phase.num} className="vg-row" style={{ ["--inset" as string]: `${INSET[i] ?? 0}px` }}>
                <div data-bar className="ls-arc-bar">
                  <h3 className="text-[18px] leading-tight font-semibold tracking-[-0.01em] text-white md:text-[22px]">{phase.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-snug text-white/75 md:text-[15px]">{phase.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
