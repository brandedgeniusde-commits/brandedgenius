"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/*
  2026-12-11: the pointer's light. On a desktop mouse only (hover + fine pointer) and only with motion allowed:
  - a ring trails the pointer and a small dot sits on it; over a link or button the ring opens up and fills with a
    soft blue light, while the mouse is pressed it tightens, over text fields and embedded frames it steps aside so
    the system cursor (which always stays visible) is all there is;
  - the page's --cx / --cy follow the pointer, for the background's light and dot grid (background.tsx);
  - the main buttons (.specular-button) lean a few pixels towards the pointer while it is over them.
  One requestAnimationFrame loop eases everything and stops itself once the ring has caught up, so nothing runs
  while the mouse rests. Touch devices and reduced motion get nothing at all (the component renders null).
*/

const INTERACTIVE = "a, button, [role='button'], summary, label, select, [data-cursor='link']";
const TEXTUAL = "input, textarea, [contenteditable='true'], iframe, [data-cursor='none']";
const MAGNET = ".specular-button";
const MAGNET_PULL = 0.22;
const MAGNET_MAX = 9;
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

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    const target = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let frame = 0;
    let seen = false;
    let magnet: HTMLElement | null = null;

    const paint = () => {
      frame = 0;
      ringPos.x += (target.x - ringPos.x) * 0.2;
      ringPos.y += (target.y - ringPos.y) * 0.2;
      if (ring.current) ring.current.style.translate = `${ringPos.x}px ${ringPos.y}px`;
      if (dot.current) dot.current.style.translate = `${target.x}px ${target.y}px`;
      if (Math.abs(target.x - ringPos.x) > 0.1 || Math.abs(target.y - ringPos.y) > 0.1) frame = requestAnimationFrame(paint);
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
        ringPos.x = target.x;
        ringPos.y = target.y;
        root.dataset.cursor = "on";
      }
      root.style.setProperty("--cx", `${target.x}px`);
      root.style.setProperty("--cy", `${target.y}px`);

      const el = event.target instanceof Element ? event.target : null;
      const state = el?.closest(TEXTUAL) ? "text" : el?.closest(INTERACTIVE) ? "link" : "idle";
      if (ring.current && ring.current.dataset.state !== state) ring.current.dataset.state = state;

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
    const onDown = () => ring.current?.setAttribute("data-down", "");
    const onUp = () => ring.current?.removeAttribute("data-down");
    const onLeave = () => {
      seen = false;
      delete root.dataset.cursor;
      release();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      release();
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
      <div ref={ring} aria-hidden className="cursor-ring" data-state="idle" />
      <div ref={dot} aria-hidden className="cursor-dot" />
    </>
  );
}
