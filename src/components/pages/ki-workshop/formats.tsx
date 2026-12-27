"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Container, Heading, Section } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";
import { TiltFrame, useOnScreen } from "./fx";

/*
  Formate (2026-12-28, the client: "we provide only online seminars, not on site or hybrid"): the Venn diagram of
  on site, online, hybrid and custom is gone. Three online formats now: Live-Online-Seminar, Online-Teamtraining and
  Individuelles Online-Training. On the left the heading, a line on how they run and the three formats as a tab list
  (glass rows, a number, the name and its label); on the right the chosen format's photo with its description. Every
  row is selectable (hover, focus, tap, arrow keys); while on screen and until someone chooses, they take turns by
  themselves. The photos: Roman's own picture for the live seminar, and two made for the team and custom trainings.
*/

type Format = { key: string; title: string; label: string; text: string; alt: string };
const HOVER_INTENT_MS = 90;
const AUTO_MS = 4800;

export function KwFormats() {
  const { KW_FORMATS, KW_MEDIA } = useCopy().kiWorkshop;
  const ITEMS: Format[] = KW_FORMATS.items;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hover = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(0);
  const baseId = useId();
  const [scope, seen] = useOnScreen<HTMLDivElement>();
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!seen || touched) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = window.setInterval(() => setActive((i) => (i + 1) % ITEMS.length), AUTO_MS);
    return () => window.clearInterval(id);
  }, [seen, touched, ITEMS.length]);

  useEffect(() => () => window.clearTimeout(hover.current), []);

  const select = (index: number) => {
    window.clearTimeout(hover.current);
    setTouched(true);
    setActive(index);
  };
  const hoverSelect = (index: number, pointerType: string) => {
    if (pointerType !== "mouse") return;
    window.clearTimeout(hover.current);
    setTouched(true);
    hover.current = window.setTimeout(() => setActive(index), HOVER_INTENT_MS);
  };
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = ITEMS.length - 1;
    const next = index === last ? 0 : index + 1;
    const prev = index === 0 ? last : index - 1;
    const keys: Record<string, number> = { ArrowRight: next, ArrowDown: next, ArrowLeft: prev, ArrowUp: prev, Home: 0, End: last };
    const target = keys[event.key];
    if (target === undefined) return;
    event.preventDefault();
    tabs.current[target]?.focus();
  };

  return (
    <Section id="formate">
      <Container>
        <div ref={scope} data-live={seen ? "" : undefined} className="grid items-center gap-y-10 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-5">
            <Heading title={KW_FORMATS.title} accent={KW_FORMATS.accent} className="kw-break" />
            <p className="t-lead mt-5 max-w-[460px]">{KW_FORMATS.text}</p>

            <div role="tablist" aria-orientation="vertical" aria-label={`${KW_FORMATS.title} ${KW_FORMATS.accent}`} className="mt-8 flex flex-col gap-3">
              {ITEMS.map((item, i) => {
                const selected = i === active;
                return (
                  <button
                    key={item.key}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${i}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel-${i}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(i)}
                    onFocus={() => select(i)}
                    onKeyDown={(event) => onKey(event, i)}
                    onPointerEnter={(event) => hoverSelect(i, event.pointerType)}
                    onPointerLeave={() => window.clearTimeout(hover.current)}
                    data-on={selected ? "" : undefined}
                    className="kw-format-row"
                  >
                    <span aria-hidden className="kw-format-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex min-w-0 flex-col items-start text-left">
                      <span className="text-[16px] leading-tight font-medium text-white md:text-[18px]">{item.title}</span>
                      <span className="mt-1 text-[13px] leading-snug text-sky md:text-[14px]">{item.label}</span>
                    </span>
                    <span aria-hidden className="kw-format-dot" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* The chosen format: its photo, its name and its description. */}
          <div className="kw-stack lg:col-span-7">
            {ITEMS.map((item, i) => (
              <div
                key={item.key}
                role="tabpanel"
                id={`${baseId}-panel-${i}`}
                aria-labelledby={`${baseId}-tab-${i}`}
                data-on={i === active ? "" : undefined}
                className="kw-panel"
              >
                <TiltFrame radius={22} className="kw-panel-photo">
                  <div className="frame relative aspect-[16/10] rounded-[22px]">
                    <Image
                      src={KW_MEDIA[item.key as keyof typeof KW_MEDIA]}
                      alt={item.alt}
                      fill
                      quality={95}
                      sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, calc(100vw - 40px)"
                      className="object-cover object-[50%_40%]"
                    />
                  </div>
                </TiltFrame>
                <h3 className="mt-6 text-[22px] leading-[1.2] font-medium tracking-[-0.015em] text-white lg:text-[26px]">{item.title}</h3>
                <p className="t-body mt-2.5 max-w-[560px]">{item.text}</p>
              </div>
            ))}
          </div>

          <ul role="list" className="flex flex-wrap gap-x-6 gap-y-2.5 text-[14px] leading-snug text-white/60 lg:col-span-12 lg:justify-center">
            {KW_FORMATS.notes.map((note) => (
              <li key={note} className="flex items-center gap-2.5">
                <span aria-hidden className="size-1 rounded-full bg-sky/80" />
                {note}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
