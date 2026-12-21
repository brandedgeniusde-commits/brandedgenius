"use client";

import { Building2, Network, ShieldCheck, TrendingUp, type LucideIcon } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { accentWordStyle } from "@/components/system/accent";
import { useCopy } from "@/i18n/client";
import { cn } from "@/lib/utils";

/*
  The System section's heading block (2026-12-14; the client: "remove the link and make it more animated and
  good"). The "Request an AI potential analysis" button is gone; in its place the section's own claim ("All tools.
  One system. Smartly connected."), its three phrases joined one after another like nodes on a line.
  - The heading rises word by word out of a blur; the accent's words carry the page's shared accent light (system/accent.ts).
  - The text follows, then the claim: each phrase pops in after a dot, a light running along the line between them.
  - The four qualities: each gets an icon in a small ring, its trace draws out from the dot, the title and line slide
    in, one after another. Then a light runs along one quality's trace at a time, in turn, lighting its ring and
    title; hovering a quality takes the light there.
  Reduced motion: everything is simply there, no loops (v11.css).
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const WORD = 0.07;
const ICONS: LucideIcon[] = [ShieldCheck, Network, TrendingUp, Building2];
const TURN_MS = 2400;

function Words({ text, shown, start, accent = false }: { text: string; shown: boolean; start: number; accent?: boolean }) {
  const words = text.split(" ");
  return words.map((word, k) => (
    <span key={k} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <motion.span
        className="inline-block"
        style={accent ? accentWordStyle(k, words.length) : undefined}
        initial={{ y: "100%", opacity: 0, filter: "blur(8px)" }}
        animate={shown ? { y: "0%", opacity: 1, filter: "blur(0px)" } : undefined}
        transition={{ duration: 0.8, delay: start + k * WORD, ease: EASE }}
      >
        {word}
      </motion.span>
      {" "}
    </span>
  ));
}

export function SystemHead() {
  const { SYSTEM } = useCopy().site;
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, margin: "0px 0px -15% 0px" });
  const live = useInView(box);
  const reduce = useReducedMotion() ?? false;
  const shown = seen || reduce;
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  const titleCount = SYSTEM.title.split(" ").length;
  const accentStart = 0.1 + titleCount * WORD;
  const textStart = accentStart + SYSTEM.accent.split(" ").length * WORD + 0.1;
  const claimStart = textStart + 0.5;
  const qualStart = 0.5;
  const phrases = SYSTEM.claim.split(/(?<=\.)\s+/);

  useEffect(() => {
    if (!live || !seen || held || reduce) return undefined;
    const id = window.setInterval(() => setActive((a) => (a + 1) % SYSTEM.qualities.length), TURN_MS);
    return () => window.clearInterval(id);
  }, [live, seen, held, reduce, SYSTEM.qualities.length]);

  return (
    <div ref={box} className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-end lg:gap-x-16 xl:gap-x-24">
      <div>
        <h2 className="t-h2 max-w-[880px]">
          <span className="sr-only">
            {SYSTEM.title} {SYSTEM.accent}
          </span>
          <span aria-hidden>
            <Words text={SYSTEM.title} shown={shown} start={0.1} />
            <span className="font-normal">
              <Words text={SYSTEM.accent} shown={shown} start={accentStart} accent />
            </span>
          </span>
        </h2>
        <motion.p
          className="t-lead mt-6 max-w-[620px]"
          initial={reduce ? false : { opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={shown ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
          transition={{ duration: 0.9, delay: textStart, ease: EASE }}
        >
          {SYSTEM.text}
        </motion.p>

        {/* The claim, in place of the button: three phrases joined like nodes on a line. */}
        <p className="v11-sys-claim relative mt-9 flex flex-wrap items-center gap-x-3 gap-y-2" data-run={(seen && live && !reduce) || undefined}>
          {phrases.map((phrase, i) => (
            <span key={phrase} className="flex items-center gap-3">
              {i > 0 && (
                <motion.span
                  aria-hidden
                  className="v11-sys-link relative hidden h-px w-10 origin-left overflow-hidden bg-sky/30 sm:block"
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={shown ? { scaleX: 1 } : undefined}
                  transition={{ duration: 0.6, delay: claimStart + i * 0.35 - 0.15, ease: EASE }}
                  style={{ "--i": i } as React.CSSProperties}
                />
              )}
              <motion.span
                className="flex items-center gap-2.5 text-[17px] leading-snug font-medium tracking-[-0.01em] text-white sm:text-[19px]"
                initial={reduce ? false : { opacity: 0, scale: 0.8, y: 8 }}
                animate={shown ? { opacity: 1, scale: 1, y: 0 } : undefined}
                transition={{ type: "spring", stiffness: 220, damping: 16, delay: claimStart + i * 0.35 }}
              >
                <span aria-hidden className="v11-sys-node size-2 rounded-full bg-sky" style={{ animationDelay: `${i * 0.5}s` }} />
                {phrase}
              </motion.span>
            </span>
          ))}
        </p>
      </div>

      {/* The four qualities. */}
      <ul role="list" className="mt-12 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:mt-0 lg:gap-y-10" onPointerLeave={() => setHeld(false)}>
        {SYSTEM.qualities.map((quality, i) => {
          const Icon = ICONS[i % ICONS.length];
          const on = shown && active === i;
          const delay = qualStart + i * 0.18;
          return (
            <li key={quality.title} className="relative pt-6" onPointerEnter={() => (setActive(i), setHeld(true))}>
              <span aria-hidden className="absolute inset-x-0 top-0 h-px overflow-hidden">
                <motion.span
                  className="absolute inset-0 origin-left bg-[linear-gradient(90deg,rgb(105_191_248/0.55),rgb(105_191_248/0.08))]"
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={shown ? { scaleX: 1 } : undefined}
                  transition={{ duration: 1, delay: delay + 0.1, ease: EASE }}
                />
                {on && !reduce && <span key={`run-${active}`} className="v11-sys-run absolute inset-y-0 w-16" />}
              </span>
              <motion.span
                aria-hidden
                className="absolute top-[-3px] left-0 size-1.5 rounded-full bg-sky"
                initial={reduce ? false : { scale: 0 }}
                animate={shown ? { scale: on ? 1.6 : 1 } : undefined}
                transition={{ type: "spring", stiffness: 300, damping: 14, delay: on ? 0 : delay }}
                style={{ boxShadow: on ? "0 0 10px #69bff8" : "none" }}
              />
              <div className="flex items-start gap-3.5">
                <motion.span
                  aria-hidden
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl ring-1 transition-[background-color,box-shadow,color] duration-500 ring-inset",
                    on ? "bg-[#1a6fe0] text-white shadow-[0_0_24px_-4px_rgb(105_191_248/0.7)] ring-sky/70" : "bg-white/[0.05] text-sky ring-white/12"
                  )}
                  initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: -20 }}
                  animate={shown ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                  transition={{ type: "spring", stiffness: 220, damping: 13, delay: delay + 0.2 }}
                >
                  <Icon strokeWidth={1.6} className="size-[18px]" />
                </motion.span>
                <motion.div
                  initial={reduce ? false : { opacity: 0, x: -14 }}
                  animate={shown ? { opacity: 1, x: 0 } : undefined}
                  transition={{ duration: 0.7, delay: delay + 0.3, ease: EASE }}
                >
                  <h3 className={cn("text-[17px] leading-snug font-medium transition-colors duration-500", on ? "text-white" : "text-white/85")}>{quality.title}</h3>
                  <p className={cn("mt-1 text-[14px] leading-normal transition-colors duration-500", on ? "text-white/75" : "text-silver")}>{quality.text}</p>
                </motion.div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
