"use client";

import { motion, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Wire, type WireName } from "@/components/wire/wire";

/*
  Business Impact, 2026-12-14 (the client: the four benefit cards "like we did previously" in the Versprechen
  section, "also add good icons and made same animated"; the principles tile "more animated").

  BenefitCards: the four benefits as the Versprechen's glass cards (v11-pc-frame), each with its own flat micro-UI
  wireframe (wire.tsx; 2026-12-15, in place of the 3D icons), a small tag, the title and one short line. The same entrance: each card flies
  in from the right close to the viewer, sweeps far back into the depth, then comes forward into its place, one
  after another; hovering lifts the card, lights its rim and the wireframe's accents. No modal: the benefit's full
  sentence stays in the page for screen readers.

  Principles: the three principles, now alive. Each row has its own small drawing that keeps moving (data: bars
  measuring; process: a pulse running through three steps; measurable: a gauge filling), the rows come in one
  after another (the hairline draws, the word rises out of a blur, its line follows), and a light moves from row
  to row on its own, every few seconds; hovering a row takes the light there.
*/

// The home page's four benefits, in the copy's order: routine work, response time, reporting, scaling.
// 2026-12-16 (client: the wireframes looked childish): on the home page each card carries a cinematic photo of its
// benefit instead (public/media/impact); the /leistungen page passes its own four (public/media/pages/leistungen).
// 2026-12-19: the four photos supplied for this section, in reverse order of how they were sent.
const HOME_PHOTOS = ["/media/impact/b1-effizienz-orig.jpg", "/media/impact/b2-reaktion-orig.jpg", "/media/impact/b3-reporting-orig.jpg", "/media/impact/b4-skalierung-orig.jpg"];
const EASE = [0.16, 1, 0.3, 1] as const;

function useReduced() {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia("(prefers-reduced-motion: reduce)");
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

const HIDDEN = { opacity: 0, x: 700, y: 40, z: 320, rotateY: -38, rotateX: 0, filter: "blur(10px)" };
const SHOWN = { opacity: 1, x: 0, y: 0, z: 0, rotateY: 0, rotateX: 0, filter: "blur(0px)" };
const fly = (i: number) => ({
  opacity: [0, 1, 1],
  x: [700 + i * 60, -40 + i * 10, 0],
  y: [40, -36, 0],
  z: [320, -620, 0],
  rotateY: [-38, 22, 0],
  rotateX: [0, 12, 0],
  filter: ["blur(10px)", "blur(0px)", "blur(0px)"],
});

type Benefit = { id?: string; title: string; tag: string; line: string; text?: string };

/** `photos` swaps the home page's photos (the /leistungen page brings its own); `wires` shows drawings instead; `className` replaces the grid's classes. */
// `wide` (2026-12-21): the photo keeps its own 16:9 shape instead of the 4:3 frame, so nothing at its sides is cut off.
export function BenefitCards({ benefits, photos = HOME_PHOTOS, wires, className, wide }: { benefits: readonly Benefit[]; photos?: readonly string[]; wires?: readonly WireName[]; className?: string; wide?: boolean }) {
  const reduced = useReduced();
  const grid = useRef<HTMLUListElement>(null);
  const arrived = useInView(grid, { once: true, amount: 0.2 });
  return (
    <ul ref={grid} role="list" className={className ?? "col-span-2 grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-12 lg:grid-cols-4 lg:gap-4"}>
      {benefits.map((benefit, i) => (
        <li key={benefit.id ?? benefit.title} className="[perspective:1600px]">
          <motion.div
            className="h-full [transform-style:preserve-3d]"
            initial={false}
            animate={reduced ? SHOWN : arrived ? fly(i) : HIDDEN}
            transition={
              reduced || !arrived
                ? { duration: 0 }
                : { duration: 1.9, delay: 0.05 + i * 0.16, times: [0, 0.5, 1], ease: ["easeOut", [0.22, 1, 0.36, 1]] }
            }
          >
            <Card benefit={benefit} wire={wires?.[i % wires.length]} photo={photos[i % photos.length]} wide={wide} />
          </motion.div>
        </li>
      ))}
    </ul>
  );
}

function Card({ benefit, wire, photo, wide }: { benefit: Benefit; wire?: WireName; photo: string; wide?: boolean }) {
  const [hot, setHot] = useState(false);
  // 2026-12-19: the cards aren't links, so a photo card no longer lifts, glows or zooms on hover (it read as clickable).
  // Only the drawing variant (wire) keeps the hover, since its drawing lights up.
  const lift = wire
    ? "transition-[translate,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-4 group-hover:scale-[1.035] group-focus-visible:-translate-y-4 group-focus-visible:scale-[1.035]"
    : "";
  return (
    <div
      tabIndex={wire ? 0 : undefined}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
      className={`${wire ? "group " : ""}relative h-full outline-none`}
    >
      <div aria-hidden className={`v11-pc-frame absolute inset-0 rounded-[26px] transition-[box-shadow] duration-500 ${lift}`} />
      <div className={`relative flex h-full flex-col p-3.5 sm:p-5 lg:p-6 ${lift}`}>
        <span className="truncate text-[10px] font-medium tracking-[0.16em] text-sky uppercase sm:text-[11px]">{benefit.tag}</span>
        {wire ? (
          <Wire name={wire} on={hot} className="mt-3 mb-4 w-full lg:mt-4 lg:mb-5" />
        ) : (
          <span aria-hidden className={`v11-bc-photo relative mt-3 mb-4 block ${wide ? "aspect-[16/9]" : "aspect-[4/3]"} w-full overflow-hidden rounded-[14px] lg:mt-4 lg:mb-5`}>
            {/* 2026-12-19 (the client: the photos got blurred): the supplied photos are served exactly as sent, no resizing or
                recompression by the image optimizer. */}
            <Image src={photo} alt="" fill unoptimized className="object-cover" />
          </span>
        )}
        <h3 className="text-[18px] leading-[1.15] font-medium tracking-[-0.02em] text-balance text-white sm:text-[22px] lg:text-[24px]">{benefit.title}</h3>
        <p className="mt-1.5 mb-1 text-[13px] leading-[1.35] text-white/70 sm:text-[14px]">{benefit.line}</p>
        {benefit.text ? <p className="sr-only">{benefit.text}</p> : null}
      </div>
    </div>
  );
}

/* ---------- the principles ---------- */

type Principle = { title: string; text: string };

function Glyph({ index, on }: { index: number; on: boolean }) {
  const tone = on ? "bg-sky" : "bg-sky/45";
  if (index === 0)
    return (
      <span aria-hidden className="v11-pr-bars flex h-7 items-end gap-[3px]" data-on={on || undefined}>
        {[0.5, 0.85, 0.65, 1].map((h, i) => (
          <span key={i} className={`w-[5px] rounded-full ${tone} transition-colors duration-500`} style={{ height: `${h * 100}%`, animationDelay: `${-i * 0.35}s` }} />
        ))}
      </span>
    );
  if (index === 1)
    return (
      <span aria-hidden className="v11-pr-flow relative flex h-7 w-[46px] items-center justify-between" data-on={on || undefined}>
        <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-sky/30" />
        {[0, 1, 2].map((i) => (
          <span key={i} className={`relative size-2 rounded-full ${tone} transition-colors duration-500`} />
        ))}
        <span className="v11-pr-pulse absolute top-1/2 left-0 size-2.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_#69bff8]" />
      </span>
    );
  return (
    <span aria-hidden className="relative block size-7">
      <svg viewBox="0 0 36 36" className="size-full -rotate-90">
        <circle cx="18" cy="18" r="14" fill="none" stroke="rgb(105 191 248 / 0.2)" strokeWidth="4" />
        <circle
          className="v11-pr-gauge"
          data-on={on || undefined}
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="#69BFF8"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="88"
        />
      </svg>
    </span>
  );
}

export function Principles({ principles }: { principles: readonly Principle[] }) {
  const list = useRef<HTMLUListElement>(null);
  const shown = useInView(list, { once: true, margin: "0px 0px -10% 0px" });
  const live = useInView(list);
  const reduced = useReduced();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  // The light moves on by itself while the tile is on screen and not hovered.
  useEffect(() => {
    if (!live || held || reduced) return undefined;
    const id = window.setInterval(() => setActive((a) => (a + 1) % principles.length), 2600);
    return () => window.clearInterval(id);
  }, [live, held, reduced, principles.length]);

  return (
    <ul ref={list} role="list" className="relative" onPointerLeave={() => setHeld(false)}>
      {principles.map((principle, i) => {
        const on = i === active;
        const delay = 0.15 + i * 0.18;
        return (
          <li key={principle.title} className="relative" onPointerEnter={() => (setActive(i), setHeld(true))}>
            {/* The row's light. */}
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-x-[-14px] inset-y-1 rounded-2xl bg-[linear-gradient(90deg,rgb(26_111_224/0.32),rgb(105_191_248/0.06)_70%,transparent)] ring-1 ring-sky/25 ring-inset"
              initial={false}
              animate={{ opacity: on && shown ? 1 : 0, scale: on ? 1 : 0.97 }}
              transition={{ duration: 0.55, ease: EASE }}
            />
            {i > 0 && (
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px origin-left bg-white/12"
                initial={reduced ? false : { scaleX: 0 }}
                animate={shown || reduced ? { scaleX: 1 } : undefined}
                transition={{ duration: 0.9, delay, ease: EASE }}
              />
            )}
            <div className="relative flex items-center gap-4 py-5 sm:gap-5 sm:py-6">
              <motion.span
                className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/[0.05] ring-1 ring-white/10 ring-inset transition-shadow duration-500 data-on:shadow-[0_0_24px_-4px_rgb(105_191_248/0.6)]"
                data-on={on || undefined}
                initial={reduced ? false : { opacity: 0, scale: 0.4, rotate: -20 }}
                animate={shown || reduced ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                transition={{ type: "spring", stiffness: 220, damping: 14, delay: delay + 0.1 }}
              >
                <Glyph index={i} on={on} />
              </motion.span>
              {/* 2026-12-21 (the client: the second row's line dropped under its title while the others stood beside
                  theirs): from sm up the line always stands to the right of the title, on every row; if it is too long
                  for one line it breaks inside its own column. Phones: every row has its line under the title. */}
              <div className="flex min-w-0 flex-1 flex-col gap-y-1 sm:flex-row sm:items-center sm:justify-between sm:gap-x-4">
                <motion.h3
                  className="text-[24px] leading-tight font-medium tracking-[-0.02em] text-white sm:shrink-0 sm:text-[30px] lg:text-[26px] xl:text-[30px]"
                  initial={reduced ? false : { opacity: 0, x: -24, filter: "blur(8px)" }}
                  animate={shown || reduced ? { opacity: 1, x: 0, filter: "blur(0px)" } : undefined}
                  transition={{ duration: 0.8, delay: delay + 0.15, ease: EASE }}
                >
                  {principle.title}
                </motion.h3>
                <motion.p
                  className={`text-[15px] leading-snug text-balance transition-colors duration-500 sm:text-right sm:text-[16px] ${on ? "text-white/85" : "text-white/55"}`}
                  initial={reduced ? false : { opacity: 0, x: 18 }}
                  animate={shown || reduced ? { opacity: 1, x: 0 } : undefined}
                  transition={{ duration: 0.8, delay: delay + 0.3, ease: EASE }}
                >
                  {principle.text}
                </motion.p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
