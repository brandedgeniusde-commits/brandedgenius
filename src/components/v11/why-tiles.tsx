"use client";

import { motion, useInView, useSpring, useTransform, type MotionStyle, type TargetAndTransition } from "motion/react";
import Image from "next/image";
import { type PointerEvent, type ReactNode } from "react";
import type * as Site from "@/content/site";
import { cn } from "@/lib/utils";
import { Tile } from "./bento";
import { IconWell, useIconTurns } from "./icon-well";
import type { IconName } from "./icons";

/*
  The six reasons of "Warum Branded Genius" (2026-12-14: "update the animation of cards, make something unique and
  highly animated"). The bento stays (the same media per reason, the same places); what changed is how it arrives
  and how it answers the pointer:
  - Arrival: every tile tumbles in in 3D from its own side of the grid (the tall Roman tile swings in from the left,
    the wide clip drops from above, the rocket flies in from the right, the bottom row rises with a turn), one after
    the other. Then on a picture a royal curtain wipes off in the tile's own direction while the picture settles from
    a closer zoom, a streak of light crosses the tile, and the title rises word by word out of a blur.
  - The pointer (desktop mouse): the tile tilts toward it in 3D and its picture drifts the other way (parallax), on
    top of MagicCard's light (bento.tsx).
  - Each tile keeps a quiet life of its own: the photos drift slowly (Ken Burns), the rocket tile has launch streaks
    rising behind it, the text tile a slow aurora and an underline that draws itself.
  Reduced motion: everything is simply there, no tilt, no loops (v11.css).
*/

type ReasonMedia =
  | { kind: "photo"; src: string; position?: string; sizes?: string; quality?: number }
  | { kind: "clip"; src: string; poster: string }
  | { kind: "icon"; icon: IconName }
  | { kind: "text" };
export type Reason = (typeof Site.WHY.reasons)[number];

const EASE = [0.16, 1, 0.3, 1] as const;

/* Where each tile comes from (its pose before it lands), its turn in the arrival, and which way its curtain wipes. */
const ARRIVAL: Record<string, { from: TargetAndTransition; order: number; wipe: string }> = {
  positionierung: { from: { x: -140, y: 30, rotateY: 38, rotateZ: -3 }, order: 0, wipe: "inset(0 0 100% 0)" },
  "business-use": { from: { y: -110, rotateX: -42, scale: 0.92 }, order: 1, wipe: "inset(0 0 0 100%)" },
  pilotprojekte: { from: { x: 160, y: -20, rotateY: -44, rotateZ: 6 }, order: 2, wipe: "inset(0 0 0 100%)" },
  "aus-einer-hand": { from: { y: 90, rotateX: 55, scale: 0.7 }, order: 3, wipe: "inset(100% 0 0 0)" },
  erfahrung: { from: { y: 140, rotateX: 48, rotateZ: -5 }, order: 4, wipe: "inset(100% 0 0 0)" },
  workshops: { from: { x: 120, y: 120, rotateY: -32, rotateZ: 6 }, order: 5, wipe: "inset(0 100% 0 0)" },
};
const STEP = 0.13;
const LANDED = { opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1, filter: "blur(0px)" };

/** The title, word by word: each rises out of a blur once the tile has landed. */
function Words({ text, shown, delay, className }: { text: string; shown: boolean; delay: number; className: string }) {
  const words = text.split(" ");
  return (
    <h3 className={className} aria-label={text}>
      {words.map((word, k) => (
        <span key={k} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "105%", opacity: 0, filter: "blur(6px)" }}
            animate={shown ? { y: "0%", opacity: 1, filter: "blur(0px)" } : undefined}
            transition={{ duration: 0.7, delay: delay + k * 0.06, ease: EASE }}
          >
            {word}
          </motion.span>
          {k < words.length - 1 && " "}
        </span>
      ))}
    </h3>
  );
}

/** A tile's shell: the 3D arrival, the pointer tilt and the parallax variables its picture reads. */
function Shell({
  id,
  className,
  shown,
  reduce,
  children,
}: {
  id: string;
  className?: string;
  shown: boolean;
  reduce: boolean;
  children: ReactNode;
}) {
  const arrival = ARRIVAL[id] ?? { from: { y: 60 }, order: 0, wipe: "inset(0 0 0 100%)" };
  const spring = { stiffness: 170, damping: 18, mass: 0.6 };
  const px = useSpring(0, spring);
  const py = useSpring(0, spring);
  const rotateY = useTransform(px, (v) => v * 11);
  const rotateX = useTransform(py, (v) => v * -11);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width - 0.5);
    py.set((event.clientY - box.top) / box.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <li className={cn("v11-why-cell [perspective:1400px]", className)}>
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX, rotateY, "--px": px, "--py": py } as MotionStyle}
        className="v11-why-tilt h-full [transform-style:preserve-3d]"
      >
        <motion.div
          className="h-full"
          initial={reduce ? false : { opacity: 0, filter: "blur(10px)", ...arrival.from }}
          animate={shown || reduce ? LANDED : undefined}
          transition={{
            type: "spring",
            stiffness: 70,
            damping: 14,
            mass: 0.9,
            delay: arrival.order * STEP,
            opacity: { duration: 0.6, delay: arrival.order * STEP },
            filter: { duration: 0.8, delay: arrival.order * STEP },
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    </li>
  );
}

/** A picture's reveal: the royal curtain wiping off, the picture settling from closer, then a streak of light. */
function Picture({ id, shown, reduce, children }: { id: string; shown: boolean; reduce: boolean; children: ReactNode }) {
  const arrival = ARRIVAL[id];
  const start = (arrival?.order ?? 0) * STEP + 0.45;
  return (
    <>
      <motion.div
        aria-hidden
        className="absolute inset-0"
        initial={reduce ? false : { scale: 1.35 }}
        animate={shown || reduce ? { scale: 1 } : undefined}
        transition={{ duration: 1.8, delay: start, ease: EASE }}
      >
        {/* The parallax (the shell's --px/--py) and the slow drift (v11.css), a little larger so no edge shows. */}
        <div className="v11-why-parallax absolute -inset-[6%]">
          <div className="v11-why-drift absolute inset-0">{children}</div>
        </div>
      </motion.div>
      {!reduce && (
        <>
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[2] bg-[linear-gradient(135deg,#004BA0_0%,#1a6fe0_55%,#69BFF8_100%)]"
            initial={{ clipPath: "inset(0 0 0 0)" }}
            animate={shown ? { clipPath: arrival?.wipe ?? "inset(0 0 0 100%)" } : undefined}
            transition={{ duration: 0.95, delay: start, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 z-[3] w-[45%] -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.28),transparent)]"
            initial={{ left: "-60%", opacity: 0 }}
            animate={shown ? { left: "130%", opacity: [0, 1, 1, 0] } : undefined}
            transition={{ duration: 1.1, delay: start + 0.75, ease: "easeInOut" }}
          />
        </>
      )}
    </>
  );
}

export function WhyTiles({
  reasons,
  media: MEDIA,
  place: PLACE,
}: {
  reasons: Reason[];
  media: Record<string, ReasonMedia>;
  place: Record<string, string>;
}) {
  const { area: list, well: iconWell, trigger: iconTrigger } = useIconTurns<HTMLUListElement>(1);
  const shown = useInView(list, { once: true, margin: "0px 0px -15% 0px" });
  // 2026-12-26 (the client: the cards have "a very bad effect" when the section is reached): every tile is simply
  // there, as with reduced motion: no 3D arrival, curtain, light streak, word reveal or pointer tilt.
  const reduce = true;

  return (
    <ul
      ref={list}
      role="list"
      className="v11-why-grid mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:mt-14 lg:grid-cols-4 lg:grid-rows-[minmax(300px,auto)_minmax(232px,auto)]"
    >
      {reasons.map((reason) => {
        const media = MEDIA[reason.id] ?? { kind: "text" };
        const delay = (ARRIVAL[reason.id]?.order ?? 0) * STEP + (media.kind === "photo" || media.kind === "clip" ? 1.0 : 0.55);
        return (
          <Shell key={reason.id} id={reason.id} className={PLACE[reason.id]} shown={shown} reduce={reduce}>
            {media.kind === "icon" ? (
              <Tile className="h-full" layout="relative flex h-full flex-col justify-between gap-8 overflow-hidden p-5 sm:p-7" bind={iconTrigger(0)}>
                {/* Launch streaks rising behind the rocket. */}
                <span aria-hidden className="v11-why-streaks pointer-events-none absolute inset-0">
                  {Array.from({ length: 7 }, (_, i) => (
                    <span key={i} style={{ left: `${12 + i * 13}%`, animationDelay: `${-i * 0.47}s`, animationDuration: `${2.2 + (i % 3) * 0.6}s` }} />
                  ))}
                </span>
                <motion.div
                  className="relative"
                  initial={reduce ? false : { y: 40, scale: 0.4, rotate: -30, opacity: 0 }}
                  animate={shown || reduce ? { y: 0, scale: 1, rotate: 0, opacity: 1 } : undefined}
                  transition={{ type: "spring", stiffness: 160, damping: 11, delay: delay - 0.1 }}
                >
                  <IconWell ref={iconWell(0)} name={media.icon} />
                </motion.div>
                <div className="relative">
                  <Words
                    text={reason.title}
                    shown={shown || reduce}
                    delay={delay}
                    className="text-[17px] leading-snug font-medium tracking-[-0.01em] text-balance text-white sm:text-[20px]"
                  />
                  <p className="sr-only">{reason.text}</p>
                </div>
              </Tile>
            ) : media.kind === "text" ? (
              <Tile className="h-full" layout="relative flex h-full flex-col justify-end overflow-hidden p-4 sm:p-7">
                <span aria-hidden className="v11-why-aurora pointer-events-none absolute inset-0" />
                <div className="relative">
                  <Words
                    text={reason.title}
                    shown={shown || reduce}
                    delay={delay}
                    className="text-[17px] leading-[1.2] font-medium tracking-[-0.015em] text-balance text-white sm:text-[24px]"
                  />
                  <motion.span
                    aria-hidden
                    className="mt-3 block h-px origin-left bg-[linear-gradient(90deg,#69BFF8,rgb(105_191_248/0))]"
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={shown || reduce ? { scaleX: 1 } : undefined}
                    transition={{ duration: 1.1, delay: delay + 0.35, ease: EASE }}
                  />
                  <motion.p
                    className="mt-3 text-[14px] leading-normal text-white/70 sm:text-[15px]"
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={shown || reduce ? { opacity: 1, y: 0 } : undefined}
                    transition={{ duration: 0.7, delay: delay + 0.5, ease: EASE }}
                  >
                    {reason.text}
                  </motion.p>
                </div>
              </Tile>
            ) : (
              <Tile className="h-full" layout="relative h-full overflow-hidden rounded-[24px]">
                <Picture id={reason.id} shown={shown} reduce={reduce}>
                  {media.kind === "photo" ? (
                    <Image
                      src={media.src}
                      alt=""
                      fill
                      sizes={media.sizes ?? "(min-width: 1024px) 28vw, 55vw"}
                      quality={media.quality ?? 85}
                      className="object-cover"
                      style={{ objectPosition: media.position ?? "50% 50%" }}
                    />
                  ) : (
                    // 2026-12-21 (the client: "remove the video ... just needed image"): the clip's still frame, no film.
                    <Image src={media.poster} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                  )}
                </Picture>
                <span aria-hidden className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgb(6_18_44/0)_38%,rgb(6_18_44/0.88)_100%)]" />
                <div className="absolute inset-x-0 bottom-0 z-[4] p-5 sm:p-6">
                  <Words
                    text={reason.title}
                    shown={shown || reduce}
                    delay={delay}
                    className="text-[16px] leading-snug font-medium tracking-[-0.01em] text-balance text-white sm:text-[19px]"
                  />
                  <p className="sr-only">{reason.text}</p>
                </div>
              </Tile>
            )}
          </Shell>
        );
      })}
    </ul>
  );
}
