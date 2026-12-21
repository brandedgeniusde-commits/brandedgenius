"use client";

import { Check, Maximize2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { PrimaryLink } from "@/components/system/primitives";
import type { Project } from "@/content/pages/use-cases";
import { useCopy } from "@/i18n/client";
import { CASE_IMAGE, caseImage } from "./case-image";
import { caseStore } from "./case-store";

/*
  The full case view (2026-11-16): his popup for one project, as a panel over the page with his text in order:
  Projektübersicht, Ausgangssituation & Herausforderung, the solution points as a checklist, Mehrwert, then his
  question and his two buttons. Phones: one sheet over the whole screen.
  Round 7 (Roman's Loom of 2026-11-24): the animated cover drawing beside the text is gone with the posters' drawings
  ("not really fitting to the logos, the brands"), so the panel is one column of his text.

  A modal dialog: focus moves to the close button, Tab stays inside, Escape, the cross and a click beside the panel
  close it, and focus returns to the poster (or button) that opened it. The page is held while it is open: the body
  gets `overflow-hidden`, which SmoothScroll reads to stop Lenis, and the panel's own scroller is marked
  `data-lenis-prevent`. It is rendered into <body> inside a `.v11` box, so the site's v11 tokens and buttons apply.
  Round 5 (DE/EN): copy by language (the portal keeps the page's language context).
  2026-12-11: the project's picture opens the panel, across its full width, captioned "Symbolbild" (an illustrative
  photo, case-image.ts). A click on it shows it full size over everything (the zoom view); Escape, the cross or a
  click anywhere closes the zoom view first and the case view after it.
*/

const EASE = [0.16, 1, 0.3, 1] as const;
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const subscribeNever = () => () => {};

export function CaseView() {
  const { UC_ITEMS } = useCopy().useCases;
  const slug = useSyncExternalStore(caseStore.subscribe, caseStore.get, caseStore.getServer);
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  if (!ready) return null;
  const project = slug ? (UC_ITEMS.find((item) => item.slug === slug) ?? null) : null;
  return createPortal(
    <div className="v11">
      <AnimatePresence>{project && <CaseDialog key={project.slug} project={project} />}</AnimatePresence>
    </div>,
    document.body
  );
}

/** Keeps Tab and Shift+Tab inside the panel. */
function keepFocus(event: KeyboardEvent, root: HTMLElement | null) {
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const outside = !root.contains(active);
  if (event.shiftKey ? outside || active === first : outside || active === last) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

function CaseDialog({ project }: { project: Project }) {
  const copy = useCopy();
  const { UC_CASE } = copy.useCases;
  const { LINKS } = copy.site;
  const panel = useRef<HTMLDivElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const close = () => caseStore.close();
  const [zoom, setZoom] = useState(false);
  const zoomed = useRef(false);
  const zoomView = useRef<HTMLDivElement>(null);
  const zoomCloser = useRef<HTMLButtonElement>(null);
  const media = useRef<HTMLButtonElement>(null);
  const src = caseImage(project.slug);
  // 2026-12-14 (the client: "opening it make more good"): the panel flies out of the poster that opened it, turning
  // in 3D, and goes back into it on close. Measured once, as the view opens.
  const [from] = useState(() => {
    const card = caseStore.opener()?.closest(".uc-card")?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!card || vw < 1024 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return { opacity: 0, x: 0, y: 40, scale: 0.96, rotateX: 0, rotateY: 0, filter: "blur(0px)" };
    }
    const w = Math.min(860, vw - 48);
    return {
      opacity: 0,
      x: card.left + card.width / 2 - vw / 2,
      y: card.top + card.height / 2 - vh / 2,
      scale: Math.max(0.25, card.width / w),
      rotateX: 14,
      rotateY: card.left + card.width / 2 < vw / 2 ? -22 : 22,
      filter: "blur(6px)",
    };
  });

  // The zoom view takes the focus while it is open and gives it back to the picture after.
  useEffect(() => {
    zoomed.current = zoom;
    if (zoom) zoomCloser.current?.focus({ preventScroll: true });
    else if (document.activeElement === document.body || zoomView.current?.contains(document.activeElement)) media.current?.focus({ preventScroll: true });
  }, [zoom]);

  useEffect(() => {
    const body = document.body;
    // The scrollbar goes while the page is held; its width is kept as padding so nothing behind the panel shifts.
    const bar = window.innerWidth - document.documentElement.clientWidth;
    if (bar > 0) body.style.paddingRight = `${bar}px`;
    body.classList.add("overflow-hidden");
    closer.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (zoomed.current) setZoom(false);
        else caseStore.close();
      } else if (event.key === "Tab") {
        keepFocus(event, zoomed.current ? zoomView.current : panel.current);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      body.classList.remove("overflow-hidden");
      body.style.paddingRight = "";
      caseStore.opener()?.focus({ preventScroll: true });
    };
  }, []);

  const rows = [
    { title: UC_CASE.overview, body: <p className="uc-case-lead">{project.overview}</p> },
    { title: UC_CASE.challenge, body: <p>{project.challenge}</p> },
    {
      title: UC_CASE.solution,
      body: (
        <ul role="list" className="uc-case-checks">
          {project.solution.map((point, i) => (
            <li key={point} style={{ "--i": i } as CSSProperties}>
              <Check aria-hidden strokeWidth={1.75} />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ),
    },
    { title: UC_CASE.value, body: <p className="uc-case-value">{UC_CASE.valueText}</p> },
  ];

  return (
    <motion.div className="uc-case" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.45, delay: 0.15 } }} transition={{ duration: 0.4, ease: "easeOut" }}>
      <div aria-hidden className="uc-case-backdrop" onClick={close} />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="uc-case-panel"
        initial={from}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, filter: "blur(0px)" }}
        exit={{ ...from, transition: { duration: 0.55, ease: [0.7, 0, 0.84, 0] } }}
        transition={{ duration: 0.95, ease: EASE, opacity: { duration: 0.35 } }}
      >
        <span aria-hidden className="uc-case-beam" />
        <button ref={closer} type="button" onClick={close} aria-label={UC_CASE.close} className="uc-case-close">
          <X aria-hidden strokeWidth={1.5} />
        </button>

        <div className="uc-case-scroll" data-lenis-prevent>
          {/* The cinematic header: the picture drifting slowly (a camera move), graded, a light sweeping over it as
              the view opens, and the project's name rising over its foot. A click on the picture still enlarges it. */}
          <div className="uc-case-hero">
            <button ref={media} type="button" onClick={() => setZoom(true)} aria-label={`${UC_CASE.enlarge}: ${project.imageAlt}`} className="uc-case-media">
              <motion.span
                className="uc-case-media-inner"
                initial={{ scale: 1.35, filter: "blur(10px) brightness(0.6)" }}
                animate={{ scale: 1, filter: "blur(0px) brightness(1)" }}
                transition={{ duration: 1.6, delay: 0.1, ease: EASE }}
              >
                <Image src={src} alt="" width={CASE_IMAGE.width} height={CASE_IMAGE.height} unoptimized priority className="uc-case-img" />
              </motion.span>
              <span aria-hidden className="uc-case-grade" />
              <span aria-hidden className="uc-case-sweep" />
              <span aria-hidden className="uc-case-media-zoom">
                <Maximize2 strokeWidth={1.5} />
              </span>
            </button>
            <div className="uc-case-head">
              <motion.p
                className="uc-case-meta"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
              >
                <span className="uc-case-pill">
                  {UC_CASE.project} {project.number}
                </span>
                <span className="uc-case-pill">{project.tag}</span>
                <span className="uc-case-pill uc-case-pill-quiet">{UC_CASE.illustration}</span>
              </motion.p>
              <h2 id={titleId} className="uc-case-title">
                {project.name.split(" ").map((word, i) => (
                  <Fragment key={i}>
                    <span className="uc-case-word">
                      <motion.span
                        className="inline-block"
                        initial={{ y: "110%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        transition={{ duration: 0.9, delay: 0.5 + i * 0.07, ease: EASE }}
                      >
                        {word}
                      </motion.span>
                    </span>{" "}
                  </Fragment>
                ))}
              </h2>
            </div>
          </div>
          <div className="uc-case-body">

            <div className="uc-case-rows">
              {rows.map((row, i) => (
                <motion.section
                  key={row.title}
                  className="uc-case-row"
                  style={{ "--d": `${(0.75 + i * 0.12).toFixed(2)}s` } as CSSProperties}
                  initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.8, delay: 0.7 + i * 0.12, ease: EASE }}
                >
                  <h3>
                    <span aria-hidden className="uc-case-row-mark" />
                    {row.title}
                  </h3>
                  <div>{row.body}</div>
                </motion.section>
              ))}
            </div>

            <motion.div
              className="uc-case-cta"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2, ease: EASE }}
            >
              <p>{UC_CASE.question}</p>
              {/* 2026-12-14: one larger button (the client: keep the first of two). */}
              <div className="uc-cta-wrap">
                <PrimaryLink href={LINKS.booking} size="lg" className="uc-cta">
                  {UC_CASE.booking}
                </PrimaryLink>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {zoom && (
          <motion.div
            ref={zoomView}
            role="dialog"
            aria-modal="true"
            aria-label={project.imageAlt}
            className="uc-zoom"
            onClick={() => setZoom(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <button ref={zoomCloser} type="button" onClick={() => setZoom(false)} aria-label={UC_CASE.close} className="uc-case-close uc-zoom-close">
              <X aria-hidden strokeWidth={1.5} />
            </button>
            <motion.figure
              className="uc-zoom-figure"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <Image src={src} alt={project.imageAlt} width={CASE_IMAGE.width} height={CASE_IMAGE.height} unoptimized className="uc-zoom-img" />
              <figcaption>
                {project.name} · {UC_CASE.illustration}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
