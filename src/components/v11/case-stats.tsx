"use client";

import { motion } from "motion/react";
import type { CaseStudy } from "@/content/site";
import { CountUp } from "./count";

/*
  The deck card's one result (2026-12-14: "all cards are looking same like same percentage and a lot of text ...
  percentage is everywhere, do different look"). Each area shows its key result its own way, drawn when the card
  arrives in front (play):
  - marketing: a rising line;  vertrieb: a ring gauge, the gain in bright on top of the old rate;
  - kundenservice: "24/7" beside a 24-hour dial whose hours all light;  backoffice: a bar that shrinks to what is left;
  - telefonie: a live voice wave;  crm: a field of dots, the reactivated ones lighting up.
  The words are the card's own short copy (item.card); every result is also in the section's screen-reader list.
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const SKY = "#69BFF8";

function Value({ value, play, className }: { value: string; play: boolean; className?: string }) {
  const numeric = /^[+−-]?\d+%$/.test(value);
  return (
    <p className={className ?? "num text-[34px] leading-none text-white sm:text-[48px] lg:text-[54px]"}>
      {numeric ? <CountUp value={value} play={play} duration={1.4} delay={0.25} /> : value}
    </p>
  );
}

function Label({ children }: { children: string }) {
  return <p className="mt-1.5 text-[12.5px] leading-[1.3] text-white/70 sm:mt-2 sm:text-[14px]">{children}</p>;
}

/** Number and label on the left, the drawing on the right. */
function Split({ card, play, children }: { card: CaseStudy["card"]; play: boolean; children: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <Value value={card.value} play={play} />
        <Label>{card.label}</Label>
      </div>
      <div aria-hidden className="h-[46px] w-[118px] shrink-0 sm:h-[64px] sm:w-[170px]">
        {children}
      </div>
    </div>
  );
}

function Spark({ play }: { play: boolean }) {
  const line = "M2 52 C 22 50, 30 44, 44 42 S 66 40, 78 30 S 104 24, 118 14 S 150 6, 166 4";
  return (
    <svg viewBox="0 0 170 60" className="size-full overflow-visible">
      <defs>
        <linearGradient id="v11-spark-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={SKY} stopOpacity="0.35" />
          <stop offset="1" stopColor={SKY} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={`${line} L166 60 L2 60 Z`}
        fill="url(#v11-spark-fill)"
        initial={false}
        animate={{ opacity: play ? 1 : 0 }}
        transition={{ duration: 0.8, delay: play ? 0.9 : 0 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke={SKY}
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: play ? 1 : 0 }}
        transition={{ duration: play ? 1.4 : 0, delay: play ? 0.25 : 0, ease: EASE }}
      />
      <motion.circle
        cx="166"
        cy="4"
        r="4"
        fill="#fff"
        initial={false}
        animate={{ scale: play ? 1 : 0 }}
        transition={{ duration: 0.4, delay: play ? 1.5 : 0 }}
        style={{ filter: `drop-shadow(0 0 6px ${SKY})` }}
      />
    </svg>
  );
}

function Ring({ card, play }: { card: CaseStudy["card"]; play: boolean }) {
  const R = 42;
  const C = 2 * Math.PI * R;
  const base = 0.42; // the old rate, dim
  const gain = (parseInt(card.value.replace(/\D/g, ""), 10) || 0) / 100;
  return (
    <div className="flex items-center gap-4 sm:gap-5">
      <div aria-hidden className="relative size-[64px] shrink-0 sm:size-[92px]">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="7" />
          <motion.circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke="rgb(255 255 255 / 0.32)"
            strokeWidth="7"
            strokeDasharray={C}
            initial={false}
            animate={{ strokeDashoffset: play ? C * (1 - base) : C }}
            transition={{ duration: play ? 0.9 : 0, delay: play ? 0.2 : 0, ease: EASE }}
          />
          <motion.circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke={SKY}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`0 ${C * base} ${C}`}
            initial={false}
            animate={{ strokeDasharray: play ? `0 ${C * base} ${C * gain} ${C}` : `0 ${C * base} 0 ${C}` }}
            transition={{ duration: play ? 1.1 : 0, delay: play ? 0.95 : 0, ease: EASE }}
            style={{ filter: `drop-shadow(0 0 5px ${SKY})` }}
          />
        </svg>
      </div>
      <div className="min-w-0">
        <Value value={card.value} play={play} />
        <Label>{card.label}</Label>
      </div>
    </div>
  );
}

function Dial({ card, play }: { card: CaseStudy["card"]; play: boolean }) {
  return (
    <div className="flex items-center gap-4 sm:gap-5">
      <div aria-hidden className="relative size-[64px] shrink-0 sm:size-[92px]">
        <svg viewBox="0 0 100 100" className="size-full">
          {Array.from({ length: 24 }, (_, h) => {
            const a = (h / 24) * Math.PI * 2;
            const x1 = 50 + Math.sin(a) * 34;
            const y1 = 50 - Math.cos(a) * 34;
            const x2 = 50 + Math.sin(a) * 45;
            const y2 = 50 - Math.cos(a) * 45;
            return (
              <motion.line
                key={h}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth={h % 6 === 0 ? 4 : 3}
                strokeLinecap="round"
                initial={false}
                animate={{ stroke: play ? SKY : "rgb(255 255 255 / 0.16)" }}
                transition={{ duration: 0.25, delay: play ? 0.2 + h * 0.045 : 0 }}
              />
            );
          })}
        </svg>
        <span className="v11-case-live absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full bg-sky sm:size-3.5" data-play={play || undefined} />
      </div>
      <div className="min-w-0">
        <Value value={card.value} play={play} />
        <Label>{card.label}</Label>
      </div>
    </div>
  );
}

function Shrink({ card, play }: { card: CaseStudy["card"]; play: boolean }) {
  const left = 1 - (parseInt(card.value.replace(/\D/g, ""), 10) || 0) / 100;
  return (
    <div>
      <div className="flex items-baseline gap-3 sm:gap-4">
        <Value value={card.value} play={play} />
        <Label>{card.label}</Label>
      </div>
      <div aria-hidden className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-white/15 ring-inset sm:mt-4 sm:h-3">
        <motion.span
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ background: `linear-gradient(90deg, #1a6fe0, ${SKY})`, boxShadow: `0 0 12px ${SKY}` }}
          initial={false}
          animate={{ width: play ? `${left * 100}%` : "100%" }}
          transition={{ duration: play ? 1.4 : 0, delay: play ? 0.35 : 0, ease: EASE }}
        />
      </div>
    </div>
  );
}

function Wave({ play }: { play: boolean }) {
  return (
    <div className="v11-case-wave flex size-full items-center justify-between" data-play={play || undefined}>
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full bg-sky sm:w-1"
          style={{ height: `${28 + ((i * 37) % 64)}%`, animationDelay: `${-((i * 0.137) % 1.1)}s` }}
        />
      ))}
    </div>
  );
}

function Dots({ card, play }: { card: CaseStudy["card"]; play: boolean }) {
  const COLS = 14;
  const ROWS = 4;
  const total = COLS * ROWS;
  const lit = Math.round(total * ((parseInt(card.value.replace(/\D/g, ""), 10) || 0) / 100));
  // A fixed scatter (no randomness, the same on the server and in the browser): which dots light, in what order.
  const order = Array.from({ length: total }, (_, i) => i).sort((a, b) => ((a * 29 + 7) % total) - ((b * 29 + 7) % total));
  const rank = new Map(order.map((d, k) => [d, k]));
  return (
    <div className="grid size-full grid-cols-[repeat(14,minmax(0,1fr))] place-items-center gap-y-1">
      {Array.from({ length: total }, (_, i) => {
        const k = rank.get(i) ?? 0;
        const on = k < lit;
        return (
          <motion.span
            key={i}
            className="size-[5px] rounded-full sm:size-[7px]"
            initial={false}
            animate={{
              backgroundColor: play && on ? SKY : "rgb(255 255 255 / 0.18)",
              boxShadow: play && on ? `0 0 6px ${SKY}` : "0 0 0px rgba(0,0,0,0)",
            }}
            transition={{ duration: 0.3, delay: play && on ? 0.3 + k * 0.045 : 0 }}
          />
        );
      })}
    </div>
  );
}

export function CaseStat({ item, play }: { item: CaseStudy; play: boolean }) {
  const { card } = item;
  switch (item.id) {
    case "marketing":
      return (
        <Split card={card} play={play}>
          <Spark play={play} />
        </Split>
      );
    case "vertrieb":
      return <Ring card={card} play={play} />;
    case "kundenservice":
      return <Dial card={card} play={play} />;
    case "backoffice":
      return <Shrink card={card} play={play} />;
    case "telefonie":
      return (
        <Split card={card} play={play}>
          <Wave play={play} />
        </Split>
      );
    case "crm":
      return (
        <Split card={card} play={play}>
          <Dots card={card} play={play} />
        </Split>
      );
    default:
      return (
        <div>
          <Value value={card.value} play={play} />
          <Label>{card.label}</Label>
        </div>
      );
  }
}
