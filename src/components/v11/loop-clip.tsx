"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/*
  A short silent clip looped without a visible jump (2026-12-14, the Business Impact example card: a 4s clip made
  from its photo with PixVerse V6 through higgscheap). Two copies of the clip lie on top of each other; shortly
  before the one in front ends, the other starts from the beginning and fades in over it, so the cut back to the
  first frame is always covered by a crossfade. Plays only while on screen; with reduced motion the poster stays.
*/

const FADE = 0.9; // seconds of crossfade at the loop point
const VIDEO = "absolute inset-0 h-full w-full object-cover transition-opacity ease-linear";

export function LoopClip({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = box.current;
    const va = a.current;
    const vb = b.current;
    if (!root || !va || !vb) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    va.src = src;
    vb.src = src;
    let front = va;
    let back = vb;
    let visible = false;
    let swapping = false;
    front.style.opacity = "1";
    back.style.opacity = "0";

    const onTime = () => {
      if (swapping || !front.duration || front.currentTime < front.duration - FADE) return;
      swapping = true;
      back.currentTime = 0;
      back.play().catch(() => {});
      back.style.opacity = "1";
      front.style.opacity = "0";
      window.setTimeout(() => {
        front.pause();
        const was = front;
        front = back;
        back = was;
        swapping = false;
      }, FADE * 1000);
    };
    va.addEventListener("timeupdate", onTime);
    vb.addEventListener("timeupdate", onTime);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) front.play().catch(() => {});
      else {
        va.pause();
        vb.pause();
      }
    });
    io.observe(root);
    return () => {
      io.disconnect();
      va.removeEventListener("timeupdate", onTime);
      vb.removeEventListener("timeupdate", onTime);
    };
  }, [src]);

  return (
    <div ref={box} aria-hidden className={cn("absolute inset-0", className)}>
      <video ref={a} poster={poster} muted playsInline preload="metadata" className={VIDEO} style={{ opacity: 1, transitionDuration: `${FADE}s` }} />
      <video ref={b} muted playsInline preload="none" className={VIDEO} style={{ opacity: 0, transitionDuration: `${FADE}s` }} />
    </div>
  );
}
