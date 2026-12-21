"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useSpring,
  type MotionStyle,
} from "motion/react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

/*
  The KI-Workshop formats on desktop: the image accordion (workshop.tsx keeps its state and keys), animated anew on
  2026-12-14 (the client: "animate the image cards here also in a different way ... the current animation is good
  but we need to improve it").
  - Arrival, like a camera shutter: each photo opens from a thin vertical slit in its middle to the full panel, one
    after another, while the picture settles from closer and out of a blur; then a line of light sweeps down it, and
    its title rises out of a mask.
  - It takes turns on its own: while the row is on screen and nobody has picked a panel yet, the open panel moves on
    every AUTO_MS, a thin line under its title filling meanwhile. Hovering, clicking or focusing a panel stops it.
  - The open panel lives: its photo zooms slowly and leans toward the pointer (parallax), its rim lights sky blue;
    the closed panels dim and lose some colour. The open panel's line of text rises in.
  Reduced motion: no shutter, no turns, no zoom (v11.css).
*/

// Where each photo's subject sits, so the narrow collapsed panels still show the person, not the wall.
// Round 6 (the client's Loom of 2026-11-24: of the two generated pictures of him, "this is not me ... remove that"):
// 02 and 04 showed the format without him until his own photos came. Round 9 (2026-11-26): 02, 03 and 04 are
// Roman's own pictures from his Drive (02: him leading the seminar on a participant's screen, left of centre; 03: him
// advising executives, left of centre; 04: him coaching a small team, right of centre), so the strips hold on him.
export const FOCUS = ["43% 50%", "14% 50%", "28% 50%", "88% 50%"];

// The open panel is 2.4 / 5.4 of the row: about 520px inside the 1280px container.
const PANEL_SIZES = "(min-width: 1280px) 520px, 44vw";
// 2026-12-16: a turn waits long enough for the 1.4s glide (v11.css, .v11-wf) to finish and the open panel to be seen.
const AUTO_MS = 5600;
const EASE = [0.16, 1, 0.3, 1] as const;
const STEP = 0.16;

/** Keeps a hyphenated word (Vor-Ort) on one line in the narrow collapsed panels. */
function Title({ text }: { text: string }) {
  return text.split(/(\s+)/).map((part, i) =>
    part.includes("-") ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

type Format = { title: string; text: string; img: string };

export function FormatAccordion({
  formats,
  label,
  active,
  auto,
  baseId,
  buttons,
  onOpen,
  onHover,
  onCancel,
  onKey,
  onNext,
}: {
  formats: readonly Format[];
  label: string;
  active: number;
  auto: boolean;
  baseId: string;
  buttons: RefObject<(HTMLButtonElement | null)[]>;
  onOpen: (i: number) => void;
  onHover: (i: number, pointerType: string) => void;
  onCancel: () => void;
  onKey: (event: KeyboardEvent<HTMLButtonElement>, i: number) => void;
  onNext: () => void;
}) {
  const row = useRef<HTMLUListElement>(null);
  const arrived = useInView(row, { once: true, amount: 0.35 });
  const onScreen = useInView(row, { amount: 0.3 });
  const reduce = useReducedMotion() ?? false;
  const turning = auto && onScreen && arrived && !reduce;

  // The turns: one step every AUTO_MS (started after the arrival has played).
  const next = useRef(onNext);
  useEffect(() => {
    next.current = onNext;
  });
  useEffect(() => {
    if (!turning) return undefined;
    const id = window.setInterval(() => next.current(), AUTO_MS);
    return () => window.clearInterval(id);
  }, [turning, active]);

  // The open panel's lean toward the pointer.
  const px = useSpring(0, { stiffness: 120, damping: 20 });
  const py = useSpring(0, { stiffness: 120, damping: 20 });
  const onMove = (event: PointerEvent<HTMLLIElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width - 0.5);
    py.set((event.clientY - box.top) / box.height - 0.5);
  };

  return (
    <ul
      ref={row}
      role="list"
      aria-label={label}
      className="hidden gap-4 lg:flex"
    >
      {formats.map((format, i) => {
        const on = i === active;
        const textId = `${baseId}-format-${i}`;
        const delay = i * STEP;
        return (
          <motion.li
            key={format.title}
            style={
              {
                flexGrow: on ? 2.4 : 1,
                "--px": on ? px : 0,
                "--py": on ? py : 0,
              } as MotionStyle
            }
            onPointerMove={on ? onMove : undefined}
            onPointerLeave={() => {
              px.set(0);
              py.set(0);
            }}
            className="v11-wf relative min-w-0 basis-0"
            data-on={on || undefined}
          >
            <motion.div
              className="v11-wf-frame frame h-[400px] xl:h-[460px]"
              initial={
                reduce
                  ? false
                  : { clipPath: "inset(0% 50% 0% 50% round 20px)", y: 50 }
              }
              animate={
                arrived || reduce
                  ? { clipPath: "inset(0% 0% 0% 0% round 20px)", y: 0 }
                  : undefined
              }
              transition={{ duration: 1.25, delay, ease: [0.76, 0, 0.24, 1] }}
            >
              <motion.div
                className="absolute inset-0"
                initial={reduce ? false : { scale: 1.45, filter: "blur(12px)" }}
                animate={
                  arrived || reduce
                    ? { scale: 1, filter: "blur(0px)" }
                    : undefined
                }
                transition={{ duration: 1.8, delay: delay + 0.1, ease: EASE }}
              >
                <div className="v11-wf-lean absolute -inset-[4%]">
                  <div className="v11-wf-zoom absolute inset-0">
                    <Image
                      src={format.img}
                      alt={format.title}
                      fill
                      quality={85}
                      sizes={PANEL_SIZES}
                      style={{ objectPosition: FOCUS[i] }}
                      className="v11-wf-img object-cover"
                    />
                  </div>
                </div>
              </motion.div>
              {/* The line of light sweeping down once the shutter is open. */}
              {!reduce && (
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 z-[2] h-24 bg-[linear-gradient(180deg,transparent,rgb(105_191_248/0.35)_50%,transparent)] mix-blend-screen"
                  initial={{ top: "-25%", opacity: 0 }}
                  animate={
                    arrived ? { top: "110%", opacity: [0, 1, 1, 0] } : undefined
                  }
                  transition={{
                    duration: 1.2,
                    delay: delay + 0.95,
                    ease: "easeInOut",
                  }}
                />
              )}
              <span
                aria-hidden
                className="v11-wf-rim pointer-events-none absolute inset-0 z-[3] rounded-[inherit]"
              />
            </motion.div>

            <h3 className="mt-5 min-h-[52px] text-[20px] leading-[1.3] font-medium tracking-[-0.01em]">
              {/* The button's ::after spans the whole panel (photo and text), so the panel is one target. */}
              <button
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                aria-expanded={on}
                aria-controls={textId}
                onClick={() => onOpen(i)}
                onFocus={(event) => {
                  // A focus the pointer causes is followed by its click; keyboard focus picks the panel.
                  if (event.currentTarget.matches(":focus-visible")) onOpen(i);
                }}
                onKeyDown={(event) => onKey(event, i)}
                onPointerEnter={(event) => onHover(i, event.pointerType)}
                onPointerLeave={onCancel}
                className="flex w-full cursor-pointer items-baseline text-left after:absolute after:inset-0 after:rounded-panel focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-sky"
              >
                {/* hyphens-auto only acts if a word is wider than the narrowest collapsed panel (lang="de"). */}
                {/* The title rises out of a mask (inside the button, so its ::after still spans the panel). */}
                <span className="block min-w-0 overflow-hidden pb-[0.1em]">
                  <motion.span
                    className={cn(
                      "block hyphens-auto transition-colors duration-700",
                      on ? "text-white" : "text-white/60",
                    )}
                    initial={reduce ? false : { y: "110%", opacity: 0 }}
                    animate={
                      arrived || reduce ? { y: "0%", opacity: 1 } : undefined
                    }
                    transition={{
                      duration: 0.8,
                      delay: delay + 0.7,
                      ease: EASE,
                    }}
                  >
                    <Title text={format.title} />
                  </motion.span>
                </span>
              </button>
            </h3>

            {/* The turn's progress: fills under the open panel's title while the panels take turns. */}
            <span
              aria-hidden
              className="relative -mt-2 mb-1 block h-px overflow-hidden bg-white/10"
            >
              <span
                key={turning && on ? `run-${active}` : "still"}
                className={cn(
                  "absolute inset-0 origin-left bg-sky",
                  turning && on
                    ? "v11-wf-progress"
                    : on
                      ? "scale-x-100"
                      : "scale-x-0",
                )}
                style={{ animationDuration: `${AUTO_MS}ms` }}
              />
            </span>

            <div
              id={textId}
              className={cn(
                "v11-wf-text overflow-hidden",
                on ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0",
              )}
            >
              <p className="t-small mt-2 w-[300px] xl:w-[380px]">
                {format.text}
              </p>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
