"use client";

import { motion, useMotionValueEvent, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { getLenis } from "@/components/system/smooth-scroll";
import { Container } from "@/components/system/primitives";
import { useSectionProgress } from "@/components/system/use-section-progress";
import { useCopy, useWords } from "@/i18n/client";

/*
  v11 Die Realität: the six reasons AI projects never go live, one at a time over the reason's full-stage photo
  (ReasonCinema).

  2026-12-16 (the client, after a status-style version: "make their position like old one ... each bar to complete
  within 10 sec ... the previous method of scroll dependency on bar completion would be same, just add one thing extra
  that it auto completes also in 10 sec each"): on every screen tall enough (PIN) the section is again a runway with a
  sticky one-screen stage; each reason has its own stretch of the scroll and its bar fills with it (scroll-linked and
  reversible), so the page does not move on until the six are through. On top of that, each reason's bar also fills
  on its own over DWELL ms; when it is full the page glides to the next reason's stretch, as if scrolled. Scrolling
  always wins (the step follows the scroll, and a new step restarts the timer). At the sixth the timer stops: leaving
  the section stays the visitor's own scroll. Pressing and holding on the stage pauses the timer, a tap on its right
  goes on, on its left back, a bar picks its reason.

  Short windows (under 600px high): no runway; the reasons take turns on the timer alone, starting from the first
  each time the section comes into view. Reduced motion: no timer and no glide, the scroll and the bars still pick.
  The bars stand under the reason's heading, as before; the section's question stands small above it.
*/

const DWELL = 10000;
// A press longer than this is a hold (pause), not a tap (next or previous).
const HOLD_MS = 250;
// Keep in step with v11.css (.v11-reasons).
const PIN = "(min-height: 600px)";
const stepAt = (progress: number, count: number) => Math.min(count - 1, Math.max(0, Math.floor(progress * count)));

/* The section's own words (DE/EN); the reasons come from the page's copy. */
const WORDS = {
  de: { pick: (n: number, of: number) => `Grund ${n} von ${of} zeigen` },
  en: { pick: (n: number, of: number) => `Show reason ${n} of ${of}` },
};
type Reason = { title: string; heading: { title: string; accent: string }; text: string; img: string };
type Pick = (n: number, of: number) => string;

export function ReasonsSection() {
  const { REALITY } = useCopy().site;
  const REASONS: Reason[] = REALITY.items;
  const COUNT = REASONS.length;
  const words = useWords(WORDS);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  // 0 when the stage pins (section top at the screen top), 1 when it lets go (section bottom at the screen bottom).
  const progress = useSectionProgress(root, ["start start", "end end"]);
  const smooth = useSpring(progress, { stiffness: 120, damping: 28, mass: 0.6, skipInitialAnimation: true });

  // The timer runs while the stage is on screen and the tab is visible.
  const [onScreen, setOnScreen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.55 });
    io.observe(el);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pinQuery = window.matchMedia(PIN);
    const onQuery = () => {
      setReduced(motionQuery.matches);
      setPinned(pinQuery.matches);
    };
    onQuery();
    motionQuery.addEventListener("change", onQuery);
    pinQuery.addEventListener("change", onQuery);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onQuery);
      pinQuery.removeEventListener("change", onQuery);
    };
  }, []);

  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0); // a new number restarts the timed fill
  const [held, setHeld] = useState(false);

  // Pinned: the reason follows the scroll. On a switch into the pinned layout it takes the scroll's step at once.
  useMotionValueEvent(smooth, "change", (p) => {
    if (pinned) setActive(stepAt(p, COUNT));
  });
  const [wasPinned, setWasPinned] = useState(pinned);
  if (wasPinned !== pinned) {
    setWasPinned(pinned);
    if (pinned) setActive(stepAt(smooth.get(), COUNT));
  }
  // Not pinned: each time the section comes into view, the reasons start again from the first.
  const [wasOnScreen, setWasOnScreen] = useState(false);
  if (onScreen !== wasOnScreen) {
    setWasOnScreen(onScreen);
    if (onScreen && !pinned) {
      setActive(0);
      setRun((r) => r + 1);
    }
  }

  const go = (i: number) => {
    const el = root.current;
    if (pinned && el) {
      // Glide to the middle of that reason's stretch of the runway; the scroll then sets the step.
      const n = Math.min(COUNT - 1, Math.max(0, i));
      const top = el.getBoundingClientRect().top + window.scrollY;
      const travel = el.offsetHeight - window.innerHeight;
      const target = top + ((n + 0.5) / COUNT) * travel;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target, { duration: reduced ? 0 : 1.4 });
      else window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    setActive(((i % COUNT) + COUNT) % COUNT);
    setRun((r) => r + 1);
  };
  // The timer: on the runway it stops at the last reason; without one it goes round.
  const timed = !reduced && (!pinned || active < COUNT - 1);
  const paused = !onScreen || !visible || held;
  const onTimeUp = () => go(active + 1);

  // Tap right: next; tap left: previous; press and hold: pause.
  const downAt = useRef(0);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    downAt.current = e.timeStamp;
    setHeld(true);
  };
  const release = () => setHeld(false);
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    setHeld(false);
    if (!downAt.current || (e.target as HTMLElement).closest("button")) return;
    const tap = e.timeStamp - downAt.current < HOLD_MS;
    downAt.current = 0;
    if (!tap) return;
    const box = e.currentTarget.getBoundingClientRect();
    go(e.clientX - box.left < box.width * 0.33 ? active - 1 : active + 1);
  };

  return (
    <section ref={root} id="realitaet" aria-label={`${REALITY.title} ${REALITY.accent}`} className="v11-reasons relative overflow-x-clip">
      {/* The stage: held for the length of the runway on tall enough screens (v11.css), its content centred. */}
      <div
        ref={stage}
        className="v11-reasons-stage relative flex min-h-[100svh] cursor-pointer items-center overflow-hidden py-24 select-none"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={release}
        onPointerCancel={release}
      >
        {/* The reason's photo fills the whole stage behind the text (ReasonCinema). */}
        <ReasonCinema reasons={REASONS} active={active} paused={paused} reduced={reduced} />

        <Container className="relative w-full">
          <div className="md:w-[48%] md:pr-10">
            <h2 className="text-[13px] leading-snug font-medium tracking-[0.14em] text-white/60 uppercase md:text-[14px]">
              {REALITY.title} <span className="text-sky">{REALITY.accent}</span>
            </h2>
            <div aria-hidden className="v11-reasons-swap mt-5 grid md:mt-6">
              {REASONS.map((r, i) => (
                <div key={r.title} data-on={i === active || undefined}>
                  <p className="t-h2">
                    {r.heading.title} <span className="accent block">{r.heading.accent}</span>
                  </p>
                </div>
              ))}
            </div>

            {/* The bars under the heading, as before. */}
            <div className="mt-8">
              <ReasonBars
                reasons={REASONS}
                label={words.pick}
                progress={pinned ? smooth : null}
                active={active}
                run={run}
                timed={timed}
                paused={paused}
                onPick={go}
                onDone={onTimeUp}
              />
            </div>

            <div aria-hidden className="v11-reasons-swap mt-6 grid">
              {REASONS.map((r, i) => (
                <div key={r.title} data-on={i === active || undefined}>
                  <p className="h-[2px] w-8 rounded-full bg-sky/80" />
                  <p className="mt-3 max-w-[460px] text-[16px] leading-[1.6] text-white/80 md:text-[18px]">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </div>

      {/* All six reasons for screen readers, in order; the changing view above is hidden from them. */}
      <ol className="sr-only">
        {REASONS.map((r) => (
          <li key={r.title}>
            {r.title}: {r.text}
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * One bar per reason. Done ones full, the rest empty; the current one fills with its stretch of the scroll (on the
 * runway) and, over it, on its own over DWELL ms (`timed`), whichever is further. Each bar picks its reason.
 */
function ReasonBars({
  reasons,
  label,
  progress,
  active,
  run,
  timed,
  paused,
  onPick,
  onDone,
}: {
  reasons: Reason[];
  label: Pick;
  progress: MotionValue<number> | null;
  active: number;
  run: number;
  timed: boolean;
  paused: boolean;
  onPick: (i: number) => void;
  onDone: () => void;
}) {
  return (
    <div className="-my-3 flex gap-1.5">
      {reasons.map((r, i) => (
        <button
          key={r.title}
          type="button"
          onClick={() => onPick(i)}
          aria-label={label(i + 1, reasons.length)}
          aria-current={i === active ? "step" : undefined}
          className="group relative h-11 min-w-0 flex-1 cursor-pointer rounded-[6px]"
        >
          <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/14 transition-colors duration-200 group-hover:bg-white/28">
            {progress ? (
              <ScrollFill progress={progress} index={i} count={reasons.length} />
            ) : (
              <span className={`absolute inset-0 origin-left rounded-full bg-sky ${i < active ? "scale-x-100" : "scale-x-0"}`} />
            )}
            {i === active && timed ? (
              <span
                key={`${active}-${run}`}
                data-state="running"
                data-paused={paused || undefined}
                onAnimationEnd={onDone}
                style={{ "--v11-dwell": `${DWELL}ms` } as CSSProperties}
                className="v11-bar-fill absolute inset-0 rounded-full bg-sky"
              />
            ) : null}
          </span>
        </button>
      ))}
    </div>
  );
}

/** On the runway: bar `index` fills over its reason's stretch of the scroll. */
function ScrollFill({ progress, index, count }: { progress: MotionValue<number>; index: number; count: number }) {
  const fill = useTransform(() => Math.min(1, Math.max(0, progress.get() * count - index)));
  return <motion.span style={{ scaleX: fill }} className="absolute inset-0 origin-left rounded-full bg-sky" />;
}

/*
  2026-12-15 (the client: "cinematic images instead of these graphics ... full screen images and text over, something
  unique, formal, professional and highly 3D animated"): ReasonCinema. Each reason's photo fills the whole stage,
  graded towards the page's navy, with a slow camera push while it is on show. A new reason does not fade in: its
  photo turns in as six vertical panels, each swinging round on its left hinge in perspective, one after another from
  the left, over the photo before it, like louvres opening on the next scene. The text stands on a navy veil that is
  deepest on the left (phones: over the whole photo), framed by four viewfinder corners, with the reason's number
  large at the bottom right. 2026-12-16: the push holds while the story is paused.
  Reduced motion: no turn and no push, the photo simply changes.
*/
const SLICES = 6;

function ReasonCinema({ reasons, active, paused, reduced }: { reasons: Reason[]; active: number; paused: boolean; reduced: boolean }) {
  // The photo shown before this one stays under it while the new one turns in.
  const [shown, setShown] = useState(active);
  const [prev, setPrev] = useState<number | null>(null);
  if (shown !== active) {
    setPrev(shown);
    setShown(active);
  }
  return (
    <div aria-hidden className="v11-cine absolute inset-0" data-paused={paused || undefined} data-calm={reduced || undefined}>
      {reasons.map((r, i) => (
        <div key={r.img} className="v11-cine-layer" data-on={i === active || undefined} data-prev={i === prev || undefined}>
          {Array.from({ length: SLICES }, (_, k) => (
            // Panels and photo measured on one width (the window's), so the panels line up into one photo exactly;
            // each panel is 1px wider than its share, so no seam shows between them.
            <div key={k} className="v11-cine-slice" style={{ "--k": k, left: `calc(${k} * 100vw / ${SLICES})`, width: `calc(100vw / ${SLICES} + 1px)` } as CSSProperties}>
              <div className="v11-cine-inner" style={{ left: `calc(${-k} * 100vw / ${SLICES})`, width: "100vw" }}>
                {/* 2026-12-21 (the client: "don't compromise the quality"): the supplied photos are served exactly as sent
                    (lossless files, no resizing or recompression by the image optimizer). */}
                <Image src={r.img} alt="" fill unoptimized loading={i < 2 ? "eager" : "lazy"} className="object-cover object-[60%_0%]" />
              </div>
            </div>
          ))}
        </div>
      ))}
      <div className="v11-cine-grade" />
      <div className="v11-cine-veil" />
      {/* Viewfinder corners. */}
      <span className="v11-cine-corner v11-cine-corner-tl" />
      <span className="v11-cine-corner v11-cine-corner-tr" />
      <span className="v11-cine-corner v11-cine-corner-bl" />
      <span className="v11-cine-corner v11-cine-corner-br" />
      {/* 2026-12-21 (the client: "remove 01/06 like counting from each image"): the large slide number is gone. */}
    </div>
  );
}
