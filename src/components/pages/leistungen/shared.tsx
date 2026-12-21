"use client";

import type { LucideIcon } from "lucide-react";
import { motion, useInView, useSpring } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { Heading, TextLink } from "@/components/system/primitives";
import { useCopy } from "@/i18n/client";
import { BorderBeam } from "@/components/ui/border-beam";
import { cn } from "@/lib/utils";

/*
  What the /leistungen sections share: a few browser hooks (all hydration-safe: the server value is the calm one),
  the text column of a service section (heading, text, use cases as pills, link), and the small button the demos use.
  Round 5 (DE/EN): copy by language.
*/

/** A media query through useSyncExternalStore: false on the server and while hydrating, then the real value. */
export function useMedia(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}
/** False while the browser tab is hidden. */
export const useTabVisible = () => useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => true);

/** Whether the element is on screen now (with an optional margin). */
export function useOnScreen(ref: RefObject<Element | null>, rootMargin = "0px") {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([entry]) => setOn(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return on;
}

/** Becomes true once, the first time the element is well inside the screen (`share` of it visible). */
export function useSeenOnce(ref: RefObject<Element | null>, share = 0.45) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: share }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, share, seen]);
  return seen;
}

/**
 * A use case list as pills (his "Mögliche Einsatzbereiche" and the like), under a plain label. Phones: one row you
 * swipe sideways (faded at its edges) instead of eight to ten stacked lines (the client: "too much text").
 * 2026-12-14 (the client: "make cards more animated"): the pills pop in one after another out of a blur, then a light
 * moves from pill to pill by itself while the list is on screen (its dot glows, its rim lights); hovering a pill
 * takes the light there. Reduced motion: plain pills.
 */
export function UsePills({ label, items, className, center = false }: { label: string; items: readonly string[]; className?: string; center?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const shown = useInView(list, { once: true, margin: "0px 0px -12% 0px" });
  const live = useInView(list);
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!live || !shown || held || reduced) return undefined;
    const id = window.setInterval(() => setLit((i) => (i + 1) % items.length), 1700);
    return () => window.clearInterval(id);
  }, [live, shown, held, reduced, items.length]);

  return (
    <div className={cn("min-w-0", className)}>
      <p className={cn("text-[14px] leading-snug text-silver", center && "text-center")}>{label}</p>
      <ul
        ref={list}
        role="list"
        data-lenis-prevent-horizontal
        onPointerLeave={() => setHeld(false)}
        className={cn("ls-use-row mt-3 flex gap-2 sm:flex-wrap", center && "sm:justify-center")}
      >
        {items.map((item, i) => (
          <motion.li
            key={item}
            className="ls-use"
            data-on={(!reduced && shown && i === lit) || undefined}
            onPointerEnter={() => (setLit(i), setHeld(true))}
            initial={reduced ? false : { opacity: 0, y: 16, scale: 0.7, filter: "blur(6px)" }}
            animate={shown || reduced ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" } : undefined}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 + i * 0.07 }}
          >
            <span aria-hidden className="ls-use-dot" />
            {item}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/** The text side of a service section: his heading (white and sky), his text, the use cases, his link. */
export function ServiceText({
  title,
  accent,
  text,
  usesLabel,
  uses,
  cta,
  className,
}: {
  title: string;
  accent: string;
  text: string;
  usesLabel?: string;
  uses?: readonly string[];
  cta: string;
  className?: string;
}) {
  const { LINKS } = useCopy().site;
  return (
    <div className={cn("min-w-0", className)}>
      <Heading title={title} accent={accent} className="ls-service-title" />
      <p data-reveal="up" data-rd="2" className="t-body mt-5 max-w-[540px] text-white/75 md:mt-6">
        {text}
      </p>
      {usesLabel && uses ? <UsePills label={usesLabel} items={uses} className="mt-7 md:mt-8" /> : null}
      <div data-reveal="up" data-rd="3" className="mt-6 md:mt-7">
        <TextLink href={LINKS.contact} className="min-h-11">
          {cta}
        </TextLink>
      </div>
    </div>
  );
}

type DemoButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: LucideIcon;
  tone?: "primary" | "quiet";
  children: ReactNode;
};

/** The demos' own button: 40px, 12px corners; royal with a sky rim (primary) or clear with a hairline (quiet). */
export function DemoButton({ icon: Icon, tone = "quiet", className, children, type = "button", ...props }: DemoButtonProps) {
  return (
    <button type={type} {...props} className={cn("ls-btn", tone === "primary" && "ls-btn-primary", className)}>
      {Icon ? <Icon aria-hidden strokeWidth={1.75} className="size-4 shrink-0" /> : null}
      <span>{children}</span>
    </button>
  );
}

/** Keeps hyphenated compounds whole, so a line never breaks after "KI-". */
export function keepCompounds(text: string): ReactNode {
  return text.split(/(\s+)/).map((part, i) =>
    part.includes("-") && part.trim() ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    )
  );
}

/**
 * 2026-12-14 (the client: "more animated and eye catchy"): the stage a live demo stands on. It swings up out of the
 * depth when it first comes into view, then tilts toward the pointer (a soft glare follows it), a light runs around
 * its edge and a glow breathes behind it. `radius` matches the demo's own corners; `tilt` off for the wide pipeline.
 * Reduced motion: the demo as it was.
 */
export function DemoStage({ children, radius, tilt = true, className }: { children: ReactNode; radius: number; tilt?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useInView(box, { once: true, margin: "0px 0px -15% 0px" });
  const reduced = useReducedMotion();
  const rx = useSpring(0, { stiffness: 140, damping: 18 });
  const ry = useSpring(0, { stiffness: 140, damping: 18 });
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el || !tilt || reduced || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((0.5 - py) * 7);
    ry.set((px - 0.5) * 9);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <div className={cn("ls-stage relative [perspective:1400px]", className)}>
      <span aria-hidden className="ls-stage-glow" />
      <motion.div
        ref={box}
        onPointerMove={move}
        onPointerLeave={leave}
        className="ls-stage-body relative"
        style={{ borderRadius: radius, rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        initial={reduced ? false : { opacity: 0, y: 90, rotateX: 26, scale: 0.9, filter: "blur(10px)" }}
        animate={shown || reduced ? { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: "blur(0px)" } : undefined}
        transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
        <span aria-hidden className="ls-stage-glare" />
        <BorderBeam colorFrom="#dcecff" colorTo="#69bff8" duration={12} size={220} className="ls-stage-beam" />
      </motion.div>
    </div>
  );
}
