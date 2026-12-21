"use client";

import { AnimatePresence, LayoutGroup, motion, useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Wire, type WireName } from "@/components/wire/wire";
import { cn } from "@/lib/utils";
import { CountUp, RiseLetters } from "./count";

/*
  v11 Versprechen cards (2026-12-14; the client: "when I reach this section, the cards come onto the screen in an
  animated way, all small cards; when I click a card it opens in a modal and shows the detail, expanded"; "no
  photos: infographics, 3D icons, highly cinematic"; a Dribbble card-motion shot for the feel). Replaces the single
  3D card, the bank-card deck and the horizontal flow.

  - The four cards rise into place one after another as the section comes on screen (up, out of a tilt and a blur).
    Each shows its 3D icon (promise-icons-3d.tsx), the figure counting up and what it stands for; hovering lifts
    the card and speeds its icon up.
  - A click opens the card: its frame grows from where it stands into a modal (a shared layout animation), with the
    icon large and the three points on how the figure comes about. The
    arrows (or the arrow keys) step through the four inside the modal; Escape, the close button or a click outside
    closes it, and the frame shrinks back into its card.
  - While the modal is open the page holds still (overflow-hidden on <body>, which also pauses Lenis).
  Reduced motion: no rise-in, the modal simply fades.

  2026-12-14, round 2 (the client): no "details" cue and no "01 / 04" count on the cards or in the modal; one icon
  in the modal (the chart under it came off); a clearer hover (the whole card lifts and grows, its rim lights up);
  and a bigger entrance: each card flies in from the right, close to the viewer, sweeps far back into the depth,
  then comes forward into its place.
*/

type Figure = { value: string; label: string; tag: string; proof: readonly string[] };
type Words = { proofTitle: string; more: string; close: string; prev: string; next: string };

const EASE = [0.16, 1, 0.3, 1] as const;
// 2026-12-15: a flat wireframe per promise (time to value, efficiency, enablement, lasting), in place of the 3D icons.
const WIRES: WireName[] = ["timeline", "compare", "team", "monitor"];
const hasNumber = (value: string) => /\d/.test(value);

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

/*
  The entrance, in three beats per card: it flies in from the right, close to the viewer and tilted; sweeps far back
  into the depth, small and turned the other way; then comes forward into its place, the cards one after another.
*/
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

export function PromiseCards({ figures, words }: { figures: readonly Figure[]; words: Words }) {
  const reduced = useReduced();
  const grid = useRef<HTMLUListElement>(null);
  const arrived = useInView(grid, { once: true, amount: 0.2 });
  // `origin`: the card the modal opened from (its frame grows out of it and shrinks back into it); `index`: the one
  // on show inside the modal.
  const [origin, setOrigin] = useState<number | null>(null);
  const [index, setIndex] = useState(0);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const count = figures.length;

  const openAt = (i: number) => {
    setOrigin(i);
    setIndex(i);
  };
  const close = () => {
    const from = origin;
    setOrigin(null);
    if (from !== null) window.setTimeout(() => triggers.current[from]?.focus({ preventScroll: true }), 0);
  };
  const go = (d: number) => setIndex((i) => (i + d + count) % count);

  return (
    <LayoutGroup>
      <ul ref={grid} role="list" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {figures.map((figure, i) => (
          <li key={figure.value} className="[perspective:1600px]">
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
              <SmallCard
                figure={figure}
                index={i}
                open={origin === i}
                count3d={arrived}
                more={words.more}
                onOpen={() => openAt(i)}
                buttonRef={(el) => void (triggers.current[i] = el)}
              />
            </motion.div>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {origin !== null ? (
          <Modal key="modal" figures={figures} origin={origin} index={index} words={words} reduced={reduced} onClose={close} onGo={go} />
        ) : null}
      </AnimatePresence>
    </LayoutGroup>
  );
}

function SmallCard({
  figure,
  index,
  open,
  count3d,
  more,
  onOpen,
  buttonRef,
}: {
  figure: Figure;
  index: number;
  open: boolean;
  count3d: boolean;
  more: string;
  onOpen: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  const [hot, setHot] = useState(false);
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onOpen}
      onPointerEnter={() => setHot(true)}
      onPointerLeave={() => setHot(false)}
      onFocus={() => setHot(true)}
      onBlur={() => setHot(false)}
      aria-haspopup="dialog"
      aria-label={`${figure.value}: ${figure.label}. ${more}`}
      className="group relative block h-full w-full cursor-pointer text-left outline-none"
    >
      {/* The frame: grows into the modal when this card opens. */}
      {open ? null : (
        <motion.div
          layoutId={`promise-frame-${index}`}
          className="v11-pc-frame absolute inset-0 transition-[box-shadow,translate,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-4 group-hover:scale-[1.035] group-focus-visible:-translate-y-4 group-focus-visible:scale-[1.035]"
          style={{ borderRadius: 26 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
      )}

      <div
        aria-hidden
        className={cn(
          "relative flex h-full flex-col p-3.5 transition-[opacity,translate,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-4 group-hover:scale-[1.035] group-focus-visible:-translate-y-4 group-focus-visible:scale-[1.035] sm:p-5 lg:p-6",
          open ? "opacity-0" : "opacity-100"
        )}
      >
        <span className="truncate text-[10px] font-medium tracking-[0.16em] text-sky uppercase sm:text-[11px]">{figure.tag}</span>

        {/* The promise's wireframe. */}
        <Wire name={WIRES[index % WIRES.length]} on={hot} className="mt-3 mb-4 w-full lg:mt-4 lg:mb-5" />

        <p className="num mt-1 text-[clamp(22px,5.6vw,30px)] leading-[1.05] tracking-[-0.02em] whitespace-nowrap text-white lg:text-[clamp(28px,2.5vw,40px)]">
          {hasNumber(figure.value) ? <CountUp value={figure.value} play={count3d} duration={1.3} delay={1.35 + index * 0.16} /> : <RiseLetters text={figure.value} play={count3d} />}
        </p>
        <p className="mt-1.5 mb-1 text-[13px] leading-[1.35] text-white/75 sm:text-[14px] lg:text-[15px]">{figure.label}</p>

      </div>
    </button>
  );
}

function Modal({
  figures,
  origin,
  index,
  words,
  reduced,
  onClose,
  onGo,
}: {
  figures: readonly Figure[];
  origin: number;
  index: number;
  words: Words;
  reduced: boolean;
  onClose: () => void;
  onGo: (d: number) => void;
}) {
  const figure = figures[index];
  const closeButton = useRef<HTMLButtonElement>(null);
  const [dir, setDir] = useState(1);
  const step = (d: number) => {
    setDir(d);
    onGo(d);
  };

  // Hold the page, focus the close button, keys: Escape closes, the arrows step.
  useEffect(() => {
    document.body.classList.add("overflow-hidden");
    closeButton.current?.focus({ preventScroll: true });
    return () => document.body.classList.remove("overflow-hidden");
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") {
        setDir(1);
        onGo(1);
      }
      if (event.key === "ArrowLeft") {
        setDir(-1);
        onGo(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onGo]);


  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="promise-modal-title">
      <motion.div
        aria-hidden
        className="absolute inset-0 bg-[rgb(3_9_24/0.72)] backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        onClick={onClose}
      />

      <div className="relative h-[min(780px,calc(100svh-24px))] w-full max-w-[1080px] lg:h-[min(640px,calc(100svh-48px))]">
        <motion.div layoutId={`promise-frame-${origin}`} className="v11-pc-frame v11-pc-modal absolute inset-0" style={{ borderRadius: 32 }} transition={{ duration: reduced ? 0 : 0.7, ease: EASE }} />

        <motion.div
          className="relative h-full overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.4, delay: reduced ? 0 : 0.3 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={index}
              custom={dir}
              className="absolute inset-0 grid grid-rows-[minmax(0,40%)_minmax(0,1fr)] lg:grid-cols-[1.05fr_1fr] lg:grid-rows-1"
              initial={{ opacity: 0, x: dir * 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -60 }}
              transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
            >
              {/* The wireframe, large. */}
              <div className="relative flex min-h-0 flex-col items-center justify-center p-4 lg:p-8">
                <Wire name={WIRES[index % WIRES.length]} on className="h-full max-h-[340px] min-h-0 max-w-full lg:h-auto lg:w-full" />
              </div>

              {/* The words. */}
              <div className="relative flex min-h-0 flex-col overflow-y-auto px-5 pt-2 pb-5 sm:px-8 lg:py-12 lg:pr-12 lg:pl-4" data-lenis-prevent>
                <span className="pr-12 text-[11px] font-medium tracking-[0.16em] text-sky uppercase lg:pr-14 lg:text-[12px]">{figure.tag}</span>
                <h3 id="promise-modal-title" className="num mt-2 text-[40px] leading-[1.02] tracking-[-0.025em] text-white lg:mt-4 lg:text-[clamp(48px,5vw,72px)]">
                  {hasNumber(figure.value) ? <CountUp value={figure.value} play duration={1.3} delay={0.35} /> : <RiseLetters text={figure.value} play />}
                </h3>
                <p className="mt-2 text-[17px] leading-[1.35] text-white/90 lg:text-[22px]">{figure.label}</p>


                <p className="mt-5 border-t border-white/12 pt-4 text-[11px] font-medium tracking-[0.16em] text-white/50 uppercase lg:mt-8 lg:pt-6">{words.proofTitle}</p>
                <ul className="mt-3 space-y-2.5 lg:mt-4 lg:space-y-3.5">
                  {figure.proof.map((point, k) => (
                    <motion.li
                      key={point}
                      className="flex gap-3 text-[14px] leading-[1.5] text-white/80 lg:text-[16px]"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.55, delay: reduced ? 0 : 0.45 + k * 0.12, ease: EASE }}
                    >
                      <span className="mt-[3px] grid size-[18px] shrink-0 place-items-center rounded-full bg-sky/15 text-sky ring-1 ring-sky/40">
                        <svg viewBox="0 0 16 16" className="size-[11px]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="m3.5 8.5 3 3 6-7" />
                        </svg>
                      </span>
                      <span>{point}</span>
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center gap-2 pt-6">
                  <RoundButton label={words.prev} onClick={() => step(-1)}>
                    <path d="M10 3.5 5.5 8l4.5 4.5" />
                  </RoundButton>
                  <RoundButton label={words.next} onClick={() => step(1)}>
                    <path d="M6 3.5 10.5 8 6 12.5" />
                  </RoundButton>
                  <div className="ml-3 flex gap-1.5">
                    {figures.map((f, i) => (
                      <span key={f.value} className={cn("h-[3px] rounded-full transition-all duration-500", i === index ? "w-6 bg-sky" : "w-3 bg-white/20")} />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <motion.button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label={words.close}
          className="absolute top-3 right-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 transition-colors hover:bg-white/20 lg:top-5 lg:right-5 lg:size-11"
          initial={{ opacity: 0, scale: 0.6, rotate: -90 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.5, delay: reduced ? 0 : 0.35, ease: EASE } }}
          exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}

function RoundButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 cursor-pointer place-items-center rounded-full bg-white/8 text-white ring-1 ring-white/20 transition-colors hover:bg-sky/25"
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}
