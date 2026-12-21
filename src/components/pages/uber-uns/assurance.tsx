"use client";

import { Compass, MessageCircle, Puzzle, type LucideIcon } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useMemo, useRef } from "react";
import { useReducedMotion } from "@/components/pages/leistungen/shared";
import { cn } from "@/lib/utils";
import { tiltHandlers, useLitCycle } from "./fx";

/*
  Über uns, the close (2026-12-14): the client's three reassurance lines as glass cards, each with an icon, flipping up
  out of the depth one after another; a light moves from card to card on its own and follows the pointer (the lit
  card's edge carries a running light, its icon glows). The last line, the promise, stays the strongest.
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const ICONS: LucideIcon[] = [MessageCircle, Puzzle, Compass];

export function AssuranceCards({ lines }: { lines: readonly string[] }) {
  const list = useRef<HTMLUListElement>(null);
  const shown = useInView(list, { once: true, margin: "0px 0px -10% 0px" });
  const { lit, setHover } = useLitCycle(lines.length, list);
  const reduced = useReducedMotion();
  const tilt = useMemo(() => tiltHandlers(10), []);
  return (
    <ul ref={list} role="list" onPointerLeave={() => setHover(null)} className="grid gap-3 pt-8 md:grid-cols-3 md:gap-4 md:pt-10">
      {lines.map((line, i) => {
        const Icon = ICONS[i % ICONS.length];
        const on = lit === i;
        const promise = i === lines.length - 1;
        return (
          <li key={line} className="[perspective:1100px]">
            <motion.div
              initial={false}
              animate={shown || reduced ? { opacity: 1, rotateY: 0, rotateX: 0, y: 0 } : { opacity: 0, rotateY: (i - 1) * 40, rotateX: 30, y: 60 }}
              transition={reduced ? { duration: 0 } : { duration: 1.2, delay: shown ? 0.1 + i * 0.15 : 0, ease: EASE }}
              className="h-full"
            >
              <div
                {...tilt}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHover(i);
                }}
                data-lit={on || undefined}
                className="uu-card flex h-full items-center gap-4 px-5 py-4 text-left md:flex-col md:px-6 md:py-8 md:text-center"
              >
                <span aria-hidden data-on={on || undefined} className="uu-ex-chip relative grid size-11 shrink-0 place-items-center rounded-[14px] md:size-12 md:rounded-[16px]">
                  <Icon strokeWidth={1.6} className="size-[22px]" />
                </span>
                <span className={cn("text-[15px] leading-[1.55] text-balance transition-colors duration-500 md:text-[16px]", promise ? "font-medium text-white" : on ? "text-white/85" : "text-white/60")}>
                  {line}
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
