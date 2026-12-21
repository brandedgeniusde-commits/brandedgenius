"use client";

import { Check, Database, FlaskConical, Handshake, MessagesSquare, RefreshCcw, Route, Sparkles, type LucideIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useMemo, useRef } from "react";
import { useReducedMotion } from "@/components/pages/leistungen/shared";
import { cn } from "@/lib/utils";
import { tiltHandlers, useLitCycle } from "./fx";

/*
  Über uns, Vertrauen (2026-12-14, "more highly animated"):
  - SealShield: the seal's centre, a flat line shield with its check (2026-12-15, it was a 3D glass shield).
  - PromiseTiles: the client's seven promises as glass tiles, each with its own icon, flipping up out of the depth one
    after another; a light moves from tile to tile on its own and follows the pointer, the lit tile's edge carries a
    running light and its check draws in. Reduced motion: the tiles stand still, the light stays on the first.
*/

const EASE = [0.16, 1, 0.3, 1] as const;
// One icon per promise, in the copy's order (both languages share it).
const ICONS: LucideIcon[] = [MessagesSquare, Sparkles, Route, Handshake, FlaskConical, RefreshCcw, Database];

/** The seal's centre (2026-12-15, in place of the 3D shield): a flat line shield with its check, no glow. */
export function SealShield() {
  return (
    <svg aria-hidden viewBox="0 0 64 72" className="uu-seal-shield mb-3 h-[60px] w-auto md:h-[78px]">
      <path d="M32 4 L58 13 V33 C58 50 47 61 32 68 C17 61 6 50 6 33 V13 Z" fill="rgb(56 189 248 / 0.08)" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 11 L51 17.5 V33 C51 46 43 54.5 32 60 C21 54.5 13 46 13 33 V17.5 Z" fill="none" stroke="rgb(148 163 184 / 0.25)" strokeWidth="1" strokeLinejoin="round" />
      <path d="M22 35 L29 42 L43 27" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PromiseTiles({ promises }: { promises: readonly string[] }) {
  const list = useRef<HTMLUListElement>(null);
  const shown = useInView(list, { once: true, margin: "0px 0px -10% 0px" });
  const { lit, setHover } = useLitCycle(promises.length, list);
  const reduced = useReducedMotion();
  const tilt = useMemo(() => tiltHandlers(10), []);
  return (
    <ul ref={list} role="list" onPointerLeave={() => setHover(null)} className="mt-5 grid gap-3 sm:grid-cols-2">
      {promises.map((promise, i) => {
        const Icon = ICONS[i % ICONS.length];
        const on = lit === i;
        return (
          <li key={promise} className={cn("[perspective:1000px]", i === promises.length - 1 && promises.length % 2 ? "sm:col-span-2" : undefined)}>
            <motion.div
              initial={false}
              animate={shown || reduced ? { opacity: 1, rotateX: 0, y: 0, scale: 1 } : { opacity: 0, rotateX: 70, y: 50, scale: 0.92 }}
              transition={reduced ? { duration: 0 } : { duration: 1, delay: shown ? 0.05 + i * 0.09 : 0, ease: EASE }}
              className="h-full origin-bottom"
            >
              <div
                {...tilt}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHover(i);
                }}
                data-lit={on || undefined}
                className="uu-card uu-promise flex h-full items-center gap-3.5 px-4 py-3.5"
              >
                <span aria-hidden className="uu-ex-chip relative grid size-10 shrink-0 place-items-center rounded-[12px]" data-on={on || undefined}>
                  <Icon strokeWidth={1.6} className="size-[18px]" />
                </span>
                <span className={cn("min-w-0 flex-1 text-[15px] leading-[1.45] transition-colors duration-500", on ? "text-white" : "text-white/75")}>{promise}</span>
                <span aria-hidden className={cn("uu-promise-check grid size-6 shrink-0 place-items-center rounded-full", on && "is-on")}>
                  <Check strokeWidth={2.2} className="size-3.5" />
                </span>
                <span aria-hidden className="uu-glare" />
                <span aria-hidden className="uu-beam" />
              </div>
            </motion.div>
          </li>
        );
      })}
    </ul>
  );
}
