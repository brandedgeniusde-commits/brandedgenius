"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

/*
  /ki-workshop motion kit (2026-12-14): the pieces the page's sections share.
  - useTilt: a pointer tilt with a glare spot, written as CSS variables in one animation frame (mouse only).
  - TiltFrame: a wrapper with that tilt, a glare and a light running round its edge (ki-workshop.css, "Motion kit").
  - useCycle: an index that moves on by itself while its block is on screen, and holds while a pointer rests on one.
  (2026-12-15: the WebGL Icon3D is gone; the sections use the flat wireframes of components/wire instead.)
*/

const TILT_VARS = ["--rx", "--ry", "--mx", "--my"];

/** Pointer tilt handlers for any element: `--rx`/`--ry` (degrees) and `--mx`/`--my` (the glare spot, %). */
export function useTilt<T extends HTMLElement>(max = 7) {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const onPointerMove = (event: PointerEvent<T>) => {
    if (event.pointerType !== "mouse") return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.dataset.tilt = "";
      el.style.setProperty("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    });
  };
  const onPointerLeave = (event: PointerEvent<T>) => {
    cancelAnimationFrame(frame.current);
    const el = event.currentTarget;
    delete el.dataset.tilt;
    TILT_VARS.forEach((name) => el.style.removeProperty(name));
  };
  return { onPointerMove, onPointerLeave };
}

/** A tilting wrapper with a glare and an edge light; the content (a photo frame) is left exactly as it is. */
export function TiltFrame({
  children,
  className = "",
  radius = 24,
  max = 6,
  beam = true,
  still = false,
}: {
  children: ReactNode;
  className?: string;
  radius?: number;
  max?: number;
  beam?: boolean;
  /** 2026-12-19: keep the frame's look but ignore the pointer (no tilt, no glare). */
  still?: boolean;
}) {
  const tilt = useTilt<HTMLDivElement>(max);
  const [ref, live] = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} {...(still ? {} : tilt)} data-live={live ? "" : undefined} className={`kw-tilt ${className}`} style={{ "--r": `${radius}px` } as CSSProperties}>
      {children}
      {!still && <span aria-hidden className="kw-glare" />}
      {beam && <span aria-hidden className="kw-beam" />}
    </div>
  );
}

/** Whether an element is on screen (with an optional margin), for pausing loops. */
export function useOnScreen<T extends HTMLElement>(margin = "0px") {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setOn(Boolean(entry?.isIntersecting)), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

/** An index that cycles every `ms` while its block is on screen; `hold(i)` pins it (hover), `release()` lets it go. */
export function useCycle<T extends HTMLElement>(count: number, ms = 2500) {
  const [ref, on] = useOnScreen<T>();
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!on || held || count < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = window.setInterval(() => setLit((i) => (i + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [on, held, count, ms]);
  const hold = (index: number) => {
    setLit(index);
    setHeld(true);
  };
  const release = () => setHeld(false);
  return { ref, on, lit, hold, release };
}

/** A big call to action with a breathing light behind it. */
export function CtaGlow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`kw-cta-wrap ${className}`}>{children}</div>;
}
