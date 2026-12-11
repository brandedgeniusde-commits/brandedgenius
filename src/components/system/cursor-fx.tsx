"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/*
  2026-12-11: the pointer's light. On a desktop mouse only (hover + fine pointer) and only with motion allowed:
  - a ring trails the pointer and a small dot sits on it; over a link or button the ring opens up and fills with a
    soft blue light, while the mouse is pressed it tightens, over text fields and embedded frames it steps aside so
    the system cursor (which always stays visible) is all there is;
  - the page's --cx / --cy follow the pointer, for the background's light and dot grid (background.tsx);
  - the main buttons (.specular-button) lean a few pixels towards the pointer while it is over them.
  Second pass (same day, "make the cursor animation a bit more visible"): a brighter, thicker ring; a soft blue glow
  that trails further behind; over links a light arc circles the ring; a click sends out a ripple; and over
  something that can be dragged (data-cursor="drag", the Leistungen ring) the ring opens wide with two arrows.
  Third pass: cards tilt in 3D towards the pointer and carry a soft glare where it is (bento tiles, project cards
  and anything marked data-tilt); the glare is a small span added to the card the first time it is hovered.
  One requestAnimationFrame loop eases everything and stops itself once the ring has caught up, so nothing runs
  while the mouse rests. Touch devices and reduced motion get nothing at all (the component renders null).
*/

const INTERACTIVE = "a, button, [role='button'], summary, label, select, [data-cursor='link']";
const DRAGGABLE = "[data-cursor='drag']";
const TEXTUAL = "input, textarea, [contenteditable='true'], iframe, [data-cursor='none']";
const MAGNET = ".specular-button";
const MAGNET_PULL = 0.22;
const MAGNET_MAX = 9;
const TILT = ".v11-tile, .uc-card, [data-tilt]";
const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export function CursorFx() {
  const enabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    const glowPos = { x: -100, y: -100 };
    let frame = 0;
    let seen = false;
    let magnet: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;
    const releaseTilt = () => {
      if (!tilted) return;
      tilted.style.removeProperty("--tx");
      tilted.style.removeProperty("--ty");
      delete tilted.dataset.tilting;
      tilted = null;
    };

    const paint = () => {
      frame = 0;
      ringPos.x += (target.x - ringPos.x) * 0.2;
      ringPos.y += (target.y - ringPos.y) * 0.2;
      glowPos.x += (target.x - glowPos.x) * 0.09;
      glowPos.y += (target.y - glowPos.y) * 0.09;
      if (ring.current) ring.current.style.translate = `${ringPos.x}px ${ringPos.y}px`;
      if (dot.current) dot.current.style.translate = `${target.x}px ${target.y}px`;
      if (glow.current) glow.current.style.translate = `${glowPos.x}px ${glowPos.y}px`;
      if (Math.abs(target.x - glowPos.x) > 0.1 || Math.abs(target.y - glowPos.y) > 0.1) frame = requestAnimationFrame(paint);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const release = () => {
      if (magnet) magnet.style.translate = "";
      magnet = null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!seen) {
        seen = true;
        ringPos.x = glowPos.x = target.x;
        ringPos.y = glowPos.y = target.y;
        root.dataset.cursor = "on";
      }
      root.style.setProperty("--cx", `${target.x}px`);
      root.style.setProperty("--cy", `${target.y}px`);

      const el = event.target instanceof Element ? event.target : null;
      const state = el?.closest(TEXTUAL) ? "text" : el?.closest(DRAGGABLE) ? "drag" : el?.closest(INTERACTIVE) ? "link" : "idle";
      if (ring.current && ring.current.dataset.state !== state) ring.current.dataset.state = state;

      const card = el?.closest<HTMLElement>(TILT) ?? null;
      if (card !== tilted) releaseTilt();
      if (card) {
        tilted = card;
        const box = card.getBoundingClientRect();
        const px = (target.x - box.left) / box.width - 0.5;
        const py = (target.y - box.top) / box.height - 0.5;
        // Big cards tilt less, so their far edge never swings far.
        const max = Math.max(2.5, Math.min(9, 2600 / Math.max(box.width, box.height)));
        card.style.setProperty("--tx", `${(-py * max).toFixed(2)}deg`);
        card.style.setProperty("--ty", `${(px * max).toFixed(2)}deg`);
        card.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
        card.dataset.tilting = "";
        if (!card.querySelector(":scope > .tilt-glare")) {
          const glare = document.createElement("span");
          glare.className = "tilt-glare";
          glare.setAttribute("aria-hidden", "true");
          card.appendChild(glare);
        }
      }

      const next = el?.closest<HTMLElement>(MAGNET) ?? null;
      if (next !== magnet) release();
      if (next) {
        magnet = next;
        const box = next.getBoundingClientRect();
        const dx = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, (target.x - (box.left + box.width / 2)) * MAGNET_PULL));
        const dy = Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, (target.y - (box.top + box.height / 2)) * MAGNET_PULL));
        next.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      }
      wake();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      ring.current?.setAttribute("data-down", "");
      // A ripple where the click lands; it removes itself when it has faded.
      const ripple = document.createElement("div");
      ripple.className = "cursor-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.translate = `${event.clientX}px ${event.clientY}px`;
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
      document.body.appendChild(ripple);
    };
    const onUp = () => ring.current?.removeAttribute("data-down");
    const onLeave = () => {
      seen = false;
      delete root.dataset.cursor;
      release();
      releaseTilt();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      release();
      releaseTilt();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      delete root.dataset.cursor;
      root.style.removeProperty("--cx");
      root.style.removeProperty("--cy");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={glow} aria-hidden className="cursor-glow" />
      <div ref={ring} aria-hidden className="cursor-ring" data-state="idle" />
      <div ref={dot} aria-hidden className="cursor-dot" />
    </>
  );
}
