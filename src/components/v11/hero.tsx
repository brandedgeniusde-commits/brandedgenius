"use client";

import { motion, useInView } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCopy, useWords } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { ProblemTop } from "./problem-top";

/*
  v11 hero: the film fills the screen with nothing on it but the one headline at its foot. On phones and portrait
  tablets the film sits at the top, full width (so the robots are never cropped away), with the headline under it. On
  desktop the film starts under the header bar (72px down, top-aligned) and its top edge fades into the film's own
  edge navy.

  2026-12-21 (the client: "when I scroll the image got bigger, we don't want it, just pass as it is"): the zoom is
  gone. The hero no longer grows and fades while a pinned stage holds the page; it is an ordinary one-screen section
  that scrolls away, and the Problem section follows it in the normal flow.

  The film plays only while the hero can be seen. Reduced motion: no film (the last frame stands).

  Round 5 (DE/EN): copy by language.
*/

const EASE = [0.16, 1, 0.3, 1] as const;

/* The section's own words (round 5, DE/EN); the headline and the film come from the page's copy. */
const WORDS = {
  de: { film: "Roman Tränkle, Gründer von Branded Genius, mit zwei KI-Robotern" },
  en: { film: "Roman Tränkle, founder of Branded Genius, with two AI robots" },
};

export function HeroIntoProblem() {
  const { HERO, MEDIA } = useCopy().site;
  const words = useWords(WORDS);
  const hero = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const onScreen = useInView(hero);
  // The facts rise in once the Problem section has scrolled into view, and stay.
  const arrived = useInView(panel, { once: true, amount: 0.25 });

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onQuery = () => setReduced(query.matches);
    onQuery();
    query.addEventListener("change", onQuery);
    return () => query.removeEventListener("change", onQuery);
  }, []);

  // The film plays only while the hero can be seen.
  const playing = onScreen && !reduced;
  /*
    2026-11-24 (page speed, the site check): the film is only fetched once the page itself has loaded, so on a slow
    phone it never competes with the page's code and styles (it took the first paint from 1.8 s to 4.6 s). Until it
    plays, its first frame stands in for it (the poster image below, painted with the page); then it fades in over it.
  */
  const [filmOn, setFilmOn] = useState(false);
  useEffect(() => {
    const video = film.current;
    if (!video) return undefined;
    if (!playing) {
      video.pause();
      return undefined;
    }
    const start = () => video.play().catch(() => {});
    if (document.readyState === "complete") {
      start();
      return undefined;
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [playing]);

  const line = (delay: number) => ({ initial: { y: "105%" }, animate: { y: "0%" }, transition: { duration: 1.1, delay, ease: EASE } });

  return (
    <>
        {/* The hero: the film over the whole screen, only the headline at its foot. It scrolls away as it is. */}
        <section
          ref={hero}
          id="top"
          className="v11-hero-ground relative z-[2] flex flex-col overflow-hidden md:portrait:h-svh lg:h-svh bg-[linear-gradient(160deg,#082250_0%,#05112c_100%)] lg:bg-[#08111a] lg:bg-none"
        >
          {/*
            Phones (below 768px, 2026-12-27): the 16:9 film shows in a 4:3 frame, so both robots, heads and hands, stay in
            view; the section is only as tall as the film and the headline, so nothing empty sits under it. Tablets: the
            film fills the height between the header and the headline. Desktop: the film over the whole screen.
          */}
          {/*
            2026-11-24: the film's frame settles in (scale) but no longer fades in from nothing: a hidden frame waits
            for the page's script, so phones saw the hero only after it (the hero is the page's largest paint).
          */}
          <motion.div
            initial={{ scale: 1.04 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, delay: 0.1, ease: EASE }}
            className="v11-film-phone relative z-[2] mt-[72px] aspect-[4/3] w-full md:landscape:aspect-video md:portrait:aspect-auto md:portrait:min-h-[96px] md:portrait:flex-1 lg:absolute lg:aspect-auto lg:inset-x-0 lg:top-[72px] lg:bottom-0 lg:mt-0 lg:min-h-0"
          >
            {/*
              The film's first frame, loaded with priority and painted with the page (the page's largest paint).
              Page speed (2026-12-03): Next 16 no longer acts on `priority` (deprecated, it only kept the image from
              lazy loading), so the browser fetched this at low priority; it now asks for it at high priority.
            */}
            <Image
              src={MEDIA.heroPoster}
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              unoptimized
              className="object-cover object-[50%_28%] motion-reduce:hidden lg:object-[50%_0%]"
            />
            {/* The film itself: fetched after the page has loaded (see above), phones get the lighter file. */}
            <video
              ref={film}
              className={cn(
                "absolute inset-0 h-full w-full object-cover object-[50%_28%] transition-opacity duration-700 motion-reduce:hidden lg:object-[50%_0%]",
                filmOn ? "opacity-100" : "opacity-0"
              )}
              loop
              muted
              playsInline
              preload="none"
              onPlaying={() => setFilmOn(true)}
              aria-label={words.film}
            >
              <source src={MEDIA.heroVideoPhone} type="video/mp4" media="(max-width: 767px)" />
              <source src={MEDIA.heroVideo} type="video/mp4" />
            </video>
            <Image src={MEDIA.heroPoster} alt="" fill sizes="100vw" className="hidden object-cover object-[50%_28%] motion-reduce:block lg:object-[50%_0%]" />
          </motion.div>
          {/* Desktop: a navy ground rises at the foot of the film so the headline reads. */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 z-[3] hidden h-[46%] bg-[linear-gradient(0deg,rgb(4_12_30/0.92)_0%,rgb(4_12_30/0.55)_45%,rgb(4_12_30/0)_100%)] lg:block"
          />

          {/* The headline, centred at the foot of the screen; on phones clear of the version pill below it. */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1280px] shrink-0 flex-col px-5 -mt-4 pb-12 md:mt-0 md:px-8 md:pt-2 md:pb-16 lg:h-full lg:justify-end lg:pt-0 lg:pb-4">
            {/* "KI-Automatisierung," is 7.8em wide; the display scale keeps it on one line down to a 360px phone. */}
            <h1 className="t-display text-center max-md:text-[min(8.8vw,2.6rem)] lg:text-[clamp(2.25rem,6.4vh,4.5rem)]">
              <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
                <motion.span className="block whitespace-nowrap" {...line(0.25)}>
                  {HERO.title}
                </motion.span>
              </span>
              <span className="-mb-[0.12em] block overflow-hidden pb-[0.2em]">
                <motion.span className="block" {...line(0.38)}>
                  <span className="accent accent-sweep">{HERO.accent}</span>
                </motion.span>
              </span>
            </h1>
          </div>
        </section>

        {/* The second section: the top of v1's Problem section, in the page's normal flow. */}
        <section ref={panel} id="problem" aria-label="Problem" className="v11-plain-ground relative">
          <ProblemTop active={arrived || reduced} />
        </section>
    </>
  );
}
