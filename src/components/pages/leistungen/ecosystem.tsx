"use client";

import { CalendarDays, Database, Globe, Mail, Megaphone, MessageCircle, Send, Users, Webhook, Wrench, type LucideIcon } from "lucide-react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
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
*/

/** Idle: one turn in 80 seconds. */
const IDLE_DEG_PER_MS = 360 / 80000;

/** One icon per platform, in his order (CRM, email, calendar, websites, WhatsApp, Telegram, APIs, databases, marketing, internal tools). */
const ICONS: LucideIcon[] = [Users, Mail, CalendarDays, Globe, MessageCircle, Send, Webhook, Database, Megaphone, Wrench];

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
        {/* 2026-12-19 (the client): the closing line under the ring ("The result is one connected system…") was removed. */}
      </Container>
    </Section>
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
  /** 2026-12-14: the entrance's extra turn, spinning down to 0 as the cards fly out from the centre. */
  const boost = useMotionValue(0);
  const radius = useMotionValue(500);
  const entered = useRef(false);
  const hubDepth = useTransform(() => `translateZ(${-radius.get()}px)`);
  useEffect(() => {
    const target = phone ? 236 : 500;
    if (entered.current || reduced) {
      radius.set(target);
      return undefined;
    }
    if (!onScreen) {
      // Not yet seen: the cards wait folded into the centre.
      radius.set(20);
      boost.set(-160);
      return undefined;
    }
    entered.current = true;
    const a = animate(radius, target, { type: "spring", stiffness: 38, damping: 13, mass: 1.1 });
    const b = animate(boost, 0, { duration: 2.2, ease: [0.16, 1, 0.3, 1] });
    return () => {
      a.stop();
      b.stop();
    };
  }, [phone, radius, boost, onScreen, reduced]);

  // The idle turn: only on screen, in a visible tab and with motion allowed.
  const idle = onScreen && visible && !reduced;
  useEffect(() => {
    if (!idle) return undefined;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      rot.set(rot.get() + Math.min(64, now - last) * IDLE_DEG_PER_MS);
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [idle, rot]);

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
      <div ref={stage} aria-hidden data-reveal="up" className="ls-ring-mask">
        <div className="ls-ring-stage">
          {/* The hub at the ring's centre and the orbit of light on its floor. */}
          <motion.div className="ls-ring-hub" style={{ transform: hubDepth }}>
            <span className="ls-ring-hub-wave" />
            <span className="ls-ring-hub-wave" style={{ animationDelay: "-1.4s" }} />
            <span className="ls-ring-hub-core">
              {/* eslint-disable-next-line @next/next/no-img-element -- a small static vector mark; next/image adds nothing */}
              <img src="/brand/mark.svg" alt="" width={721} height={454} draggable={false} />
            </span>
          </motion.div>
          <span className="ls-ring-floor" />
          {mounted
            ? PLATFORMS.map((platform, i) => (
                <RingCard key={platform.title} i={i} stepDeg={stepDeg} rot={rot} boost={boost} radius={radius} title={platform.title} tools={platform.tools} sync={ECOSYSTEM.sync} />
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
  boost,
  radius,
  title,
  tools,
  sync,
}: {
  i: number;
  /** The angle between two cards (a full turn over the platforms). */
  stepDeg: number;
  rot: MotionValue<number>;
  boost: MotionValue<number>;
  radius: MotionValue<number>;
  title: string;
  tools: string;
  /** His "Sync" label. */
  sync: string;
}) {
  // The card's angle on the ring, 0 in front.
  const theta = useTransform(() => norm(i * stepDeg - rot.get() - boost.get()));
  /*
    A card that has turned away flips itself half a turn more and shows its back: one flat face, so no browser has to
    sort two faces in 3D (no preserve-3d, no backface-visibility), and the back is never a mirrored front.
  */
  const facesAway = (deg: number) => Math.abs(deg) > 90;
  const transform = useTransform(() => {
    const r = radius.get();
    const t = theta.get();
    // 2026-12-14: the card passing the front steps forward and rises a little (strongest exactly in front).
    const k = Math.max(0, Math.cos((t * Math.PI) / 180)) ** 8;
    return `translateZ(${-r}px) rotateY(${t.toFixed(3)}deg) translateZ(${(r + k * 60).toFixed(2)}px) translateY(${(-k * 14).toFixed(2)}px)${facesAway(t) ? " rotateY(180deg)" : ""}`;
  });
  const zIndex = useTransform(() => Math.round(100 + 100 * Math.cos((theta.get() * Math.PI) / 180)));
  // Depth: the further back, the deeper the shade over the card (the card itself stays opaque).
  const shade = useTransform(() => Math.round(((1 - Math.cos((theta.get() * Math.PI) / 180)) / 2) * 620) / 1000);

  // Which side shows changes only when the card passes the ring's side, so it is React state (a rare update).
  const [away, setAway] = useState(() => facesAway(theta.get()));
  /** The card in front is "live": its rim lights, its sync runs (also React state, it changes once per card pass). */
  const isLive = (t: number) => Math.abs(t) < stepDeg / 2;
  const [live, setLive] = useState(() => isLive(theta.get()));
  useMotionValueEvent(theta, "change", (t) => {
    const next = facesAway(t);
    if (next !== away) setAway(next);
    const on = isLive(t);
    if (on !== live) setLive(on);
  });
  const Icon = ICONS[i % ICONS.length];

  return (
    <motion.div className="ls-ring-card" style={{ transform, zIndex }} data-away={away ? "" : undefined} data-live={live && !away ? "" : undefined}>
      {away ? (
        <div aria-hidden className="ls-ring-face ls-ring-back">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small static vector mark; next/image adds nothing */}
          <img src="/brand/mark.svg" alt="" width={721} height={454} draggable={false} />
        </div>
      ) : (
        <div className="ls-ring-face ls-ring-front" style={{ "--d": `${(i * -0.37).toFixed(2)}s` } as CSSProperties}>
          <span aria-hidden className="ls-ring-sheen" />
          <div className="flex items-start justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2.5 md:gap-3">
              <span aria-hidden className="ls-ring-icon">
                <Icon strokeWidth={1.75} />
              </span>
              <h3 className="ls-ring-title">{title}</h3>
            </span>
            <span className="ls-sync">
              <span aria-hidden className="ls-sync-dot" />
              {sync}
            </span>
          </div>
          <div>
            <p className="ls-ring-tools">{tools}</p>
            {/* Data flowing through the connection; in front, a sync bar filling. */}
            <span aria-hidden className="ls-ring-flow">
              <i />
              <i />
              <i />
              <b />
            </span>
          </div>
        </div>
      )}
      <motion.span aria-hidden className="ls-ring-shade" style={{ opacity: shade }} />
    </motion.div>
  );
}
