"use client";

import { motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import { Container, Heading, Section } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";
import { useMedia, useOnScreen, useReducedMotion, useTabVisible } from "./shared";

/*
  Vernetztes KI-Ökosystem: his heading and text centred, then his ten platforms as glass cards on a slowly turning
  ring, a cylinder seen from slightly above. Each card has its own 3D transform under one perspective (the ring is not
  one 3D space, so the drawing order is the z-index and no card ever cuts through another); a card that turns away
  shows its opaque back, never its mirrored face. The card in front stands exactly in the screen plane, so its text
  is as sharp as any other text on the page. His closing line follows.

  Phones: a smaller ring whose sides fade into the page edges (nothing overflows). Off screen, in a hidden tab and with
  reduced motion the ring holds still.
  Round 5 (DE/EN): copy by language; the closing line's white-to-sky half starts at a word index from the copy.
  Round 7 (Roman's Loom of 2026-11-24): "let it swiping like that, that is good", but "remove this in the middle, this
  left and this right play button": his workflow demo under the ring is gone (the status line, the step readout and
  "Workflow abspielen"), and the ring moves up under the text ("make a little bit more up, close to this one as one
  section with the header and sub-header"). The stage's empty top, above the farthest cards, now sits under the text.
  2026-12-11 ("the cards are moving just round ... make it more animated, eye catchy"): the ring now answers. Scrolling
  the page spins it faster in the scroll's direction and lets it coast back to its idle turn; it can be dragged (mouse
  or a sideways swipe) and keeps the flick's momentum; the cards float on a slow wave; the card in front lifts, lights
  its edge and catches one sweep of light; a glowing core with the brand mark pulses at the ring's centre; and the
  mouse tilts the point of view a little. All of it rests with reduced motion, as before.
*/

/** Idle: one turn in 80 seconds. */
const IDLE_DEG_PER_MS = 360 / 80000;
/** Degrees of turn per pixel scrolled, and per pixel dragged. */
const SCROLL_DEG_PER_PX = 0.11;
const DRAG_DEG_PER_PX = 0.2;
/** The share of the pending turn (from a scroll or a flick) spent each frame: it coasts out. */
const COAST = 0.055;

const norm = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

const subscribeNothing = () => () => {};
const useMounted = () => useSyncExternalStore(subscribeNothing, () => true, () => false);

export function EcosystemSection() {
  const { ECOSYSTEM } = useCopy().leistungen;
  return (
    <Section id="oekosystem">
      <Container>
        <div className="mx-auto max-w-[860px] text-center">
          <Heading title={ECOSYSTEM.title} accent={ECOSYSTEM.accent} className="ls-eco-title" />
          <p data-reveal="up" data-rd="2" className="t-lead mx-auto mt-6 max-w-[700px]">
            {ECOSYSTEM.text}
          </p>
        </div>
        <Ring />
        <p data-reveal="up" className="ls-eco-closing mx-auto max-w-[760px] text-center">
          {closingParts(ECOSYSTEM.closing, ECOSYSTEM.closingAccentAt)}
        </p>
      </Container>
    </Section>
  );
}

/** His closing line, with its second half (his own line break, from word `at` on) in the brand's white-to-sky. */
function closingParts(line: string, at: number) {
  const words = line.split(" ");
  return (
    <>
      {words.slice(0, at).join(" ")} <span className="accent">{words.slice(at).join(" ")}</span>
    </>
  );
}

function Ring() {
  const { ECOSYSTEM } = useCopy().leistungen;
  const PLATFORMS = ECOSYSTEM.platforms;
  const stepDeg = 360 / PLATFORMS.length;
  const mounted = useMounted();
  const stage = useRef<HTMLDivElement>(null);
  const phone = useMedia("(max-width: 767px)");
  const reduced = useReducedMotion();
  const visible = useTabVisible();
  const onScreen = useOnScreen(stage, "120px");

  const rot = useMotionValue(0);
  const clock = useMotionValue(0);
  const radius = useMotionValue(500);
  // Degrees still to turn from a scroll or a flick; spent a little each frame.
  const pending = useRef(0);
  const drag = useRef<{ x: number; t: number; v: number } | null>(null);
  useEffect(() => {
    radius.set(phone ? 236 : 500);
  }, [phone, radius]);

  // The idle turn: only on screen, in a visible tab and with motion allowed.
  const idle = onScreen && visible && !reduced;
  useEffect(() => {
    if (!idle) return undefined;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const extra = pending.current * COAST;
      pending.current -= extra;
      if (!drag.current) rot.set(rot.get() + dt * IDLE_DEG_PER_MS + extra);
      clock.set(clock.get() + dt);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    // The page's scroll spins the ring along (down: the idle direction).
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      pending.current = Math.max(-140, Math.min(140, pending.current + (y - lastY) * SCROLL_DEG_PER_PX));
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [idle, rot, clock]);

  // Drag to spin, with the flick's momentum; the mouse also tilts the point of view.
  const [origin, setOrigin] = useState("50% 0%");
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!idle || (event.pointerType === "mouse" && event.button !== 0)) return;
    drag.current = { x: event.clientX, t: performance.now(), v: 0 };
    pending.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d) {
      const now = performance.now();
      const turn = -(event.clientX - d.x) * DRAG_DEG_PER_PX;
      rot.set(rot.get() + turn);
      d.v = turn / Math.max(8, now - d.t);
      d.x = event.clientX;
      d.t = now;
    } else if (idle && event.pointerType === "mouse") {
      const box = event.currentTarget.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width - 0.5;
      const py = (event.clientY - box.top) / box.height - 0.5;
      setOrigin(`${(50 + px * 24).toFixed(1)}% ${(py * 30 - 6).toFixed(1)}%`);
    }
  };
  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    // The flick's speed (deg/ms) carried on as a coasting turn.
    pending.current = Math.max(-220, Math.min(220, (d.v * 16) / COAST));
    drag.current = null;
  };
  // The core floats a little above the ring's centre, so the front card never hides it.
  const coreTransform = useTransform(() => `translateZ(${-radius.get()}px) translateY(${(-radius.get() * 0.15).toFixed(0)}px)`);

  return (
    <div className="ls-eco-ring">
      {/* His ten platforms for screen readers; the turning ring below is their picture. */}
      <ul role="list" aria-label={ECOSYSTEM.ready} className="sr-only">
        {PLATFORMS.map((platform) => (
          <li key={platform.title}>
            {platform.title}: {platform.tools}
          </li>
        ))}
      </ul>
      {/* The edge fade sits on a wrapper, never on the element that holds the perspective. */}
      <div
        ref={stage}
        aria-hidden
        data-reveal="up"
        data-cursor={idle ? "drag" : undefined}
        className="ls-ring-mask"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => setOrigin("50% 0%")}
      >
        <div className="ls-ring-stage" style={{ perspectiveOrigin: origin }}>
          {mounted ? (
            <motion.div className="ls-ring-core" style={{ transform: coreTransform }}>
              <span className="ls-core-pulse" />
              <span className="ls-core-pulse" />
              <span className="ls-core-pulse" />
              {/* eslint-disable-next-line @next/next/no-img-element -- a small static vector mark; next/image adds nothing */}
              <img src="/brand/mark.svg" alt="" width={721} height={454} draggable={false} />
            </motion.div>
          ) : null}
          {mounted
            ? PLATFORMS.map((platform, i) => (
                <RingCard key={platform.title} i={i} stepDeg={stepDeg} rot={rot} clock={clock} radius={radius} title={platform.title} tools={platform.tools} sync={ECOSYSTEM.sync} />
              ))
            : null}
        </div>
      </div>
    </div>
  );
}

function RingCard({
  i,
  stepDeg,
  rot,
  clock,
  radius,
  title,
  tools,
  sync,
}: {
  i: number;
  /** The angle between two cards (a full turn over the platforms). */
  stepDeg: number;
  rot: MotionValue<number>;
  /** Milliseconds of motion so far, for the float. */
  clock: MotionValue<number>;
  radius: MotionValue<number>;
  title: string;
  tools: string;
  /** His "Sync" label. */
  sync: string;
}) {
  // The card's angle on the ring, 0 in front.
  const theta = useTransform(() => norm(i * stepDeg - rot.get()));
  /*
    A card that has turned away flips itself half a turn more and shows its back: one flat face, so no browser has to
    sort two faces in 3D (no preserve-3d, no backface-visibility), and the back is never a mirrored front.
  */
  const facesAway = (deg: number) => Math.abs(deg) > 90;
  const transform = useTransform(() => {
    const r = radius.get();
    const t = theta.get();
    // The float (a slow wave round the ring) and the front card's lift.
    const front = Math.max(0, (Math.cos((t * Math.PI) / 180) - 0.8) / 0.2);
    const y = Math.sin(clock.get() * 0.0015 + i * 1.3) * 7 - front * 14;
    return `translateY(${y.toFixed(2)}px) translateZ(${-r}px) rotateY(${t.toFixed(3)}deg) translateZ(${r}px)${facesAway(t) ? " rotateY(180deg)" : ""}`;
  });
  const zIndex = useTransform(() => Math.round(100 + 100 * Math.cos((theta.get() * Math.PI) / 180)));
  // Depth: the further back, the deeper the shade over the card (the card itself stays opaque).
  const shade = useTransform(() => Math.round(((1 - Math.cos((theta.get() * Math.PI) / 180)) / 2) * 620) / 1000);

  // Which side shows changes only when the card passes the ring's side, so it is React state (a rare update).
  const sideOf = (t: number) => (facesAway(t) ? "away" : Math.abs(t) < stepDeg / 2 ? "front" : "side");
  const [side, setSide] = useState(() => sideOf(theta.get()));
  useMotionValueEvent(theta, "change", (t) => {
    const next = sideOf(t);
    if (next !== side) setSide(next);
  });
  const away = side === "away";

  return (
    <motion.div className="ls-ring-card" style={{ transform, zIndex }} data-away={away ? "" : undefined} data-front={side === "front" ? "" : undefined}>
      {away ? (
        <div aria-hidden className="ls-ring-face ls-ring-back">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small static vector mark; next/image adds nothing */}
          <img src="/brand/mark.svg" alt="" width={721} height={454} draggable={false} />
        </div>
      ) : (
        <div className="ls-ring-face ls-ring-front">
          <div className="flex items-start justify-between gap-3">
            <h3 className="ls-ring-title">{title}</h3>
            <span className="ls-sync">
              <span aria-hidden className="ls-sync-dot" />
              {sync}
            </span>
          </div>
          <p className="ls-ring-tools">{tools}</p>
        </div>
      )}
      <motion.span aria-hidden className="ls-ring-shade" style={{ opacity: shade }} />
    </motion.div>
  );
}
