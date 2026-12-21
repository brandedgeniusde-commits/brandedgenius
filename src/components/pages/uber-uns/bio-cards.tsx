"use client";

import { motion, useInView } from "motion/react";
import { useMemo, useRef } from "react";
import { useReducedMotion } from "@/components/pages/leistungen/shared";
import { cn } from "@/lib/utils";
import { tiltHandlers, useLitCycle } from "./fx";

/*
  Über uns, the founder's bio (2026-12-14): his four paragraphs as a column of slim glass cards on a line of light.
  They flip up out of the depth one after another as they come into view; a light moves from card to card on its own
  (its node on the line glows, its edge carries a running light) and follows the pointer. Reduced motion: still.
*/

const EASE = [0.16, 1, 0.3, 1] as const;

export function BioCards({ paragraphs, className }: { paragraphs: readonly string[]; className?: string }) {
  const list = useRef<HTMLOListElement>(null);
  const shown = useInView(list, { once: true, margin: "0px 0px -12% 0px" });
  const { lit, setHover } = useLitCycle(paragraphs.length, list);
  const tilt = useMemo(() => tiltHandlers(5), []);
  const reduced = useReducedMotion();
  return (
    <ol ref={list} role="list" onPointerLeave={() => setHover(null)} className={cn("uu-bio relative space-y-3.5 pl-7", className)}>
      <span aria-hidden className="uu-bio-line" />
      {paragraphs.map((p, i) => (
        <li key={p} className="relative [perspective:1200px]">
          <span aria-hidden data-lit={lit === i || undefined} className="uu-bio-node" />
          <motion.div
            initial={false}
            animate={shown || reduced ? { opacity: 1, rotateX: 0, y: 0, filter: "blur(0px)" } : { opacity: 0, rotateX: -60, y: 40, filter: "blur(6px)" }}
            transition={reduced ? { duration: 0 } : { duration: 1.1, delay: shown ? 0.1 + i * 0.14 : 0, ease: EASE }}
            className="origin-top"
          >
            <div
              {...tilt}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHover(i);
              }}
              data-lit={lit === i || undefined}
              className="uu-card px-5 py-4 md:px-6 md:py-5"
            >
              <p className={cn("relative text-[15px] leading-[1.7] text-pretty transition-colors duration-500 md:text-[16px]", lit === i ? "text-white/88" : "text-white/62")}>{p}</p>
              <span aria-hidden className="uu-glare" />
              <span aria-hidden className="uu-beam" />
            </div>
          </motion.div>
        </li>
      ))}
    </ol>
  );
}
