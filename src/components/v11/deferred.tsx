"use client";

import dynamic from "next/dynamic";
import { use, useEffect, useSyncExternalStore } from "react";

/*
  Page speed (2026-12-03): the homepage's sections under the hero wake up only when they are needed.

  The server renders every section in full, as before, so the page looks and reads exactly the same from the first
  paint (and to search engines). What waits is the browser's work: a section's code is run and the section is
  hydrated (its animations, scroll effects and buttons switched on) only once it comes within one and a half screens
  of the window, or as soon as someone taps or tabs into it. Until then React keeps the server's HTML in place
  untouched (a Suspense boundary that suspends while hydrating keeps its content). On a phone that removes most of
  the work that used to run while the page loaded, long before anyone could scroll that far.

  A button tapped (or pressed with the keyboard) before its section has woken would otherwise do nothing, so that
  click is held and given to the button again once the section is awake (a link needs no script and simply works).

  Only the page's first load is held like this. When the homepage is opened from another page of the site, the
  sections are rendered at once.
*/

const SECTIONS = {
  realitaet: dynamic(() => import("./reasons").then((m) => m.ReasonsSection)),
  unterschied: dynamic(() => import("./compare").then((m) => m.CompareSection)),
  mehrwert: dynamic(() => import("./promise").then((m) => m.PromiseSection)),
  loesung: dynamic(() => import("./solution").then((m) => m.SolutionSection)),
  system: dynamic(() => import("./system-hub").then((m) => m.SystemSection)),
  leistungen: dynamic(() => import("./services").then((m) => m.ServicesSection)),
  "use-cases": dynamic(() => import("./cases").then((m) => m.CasesSection)),
  prozess: dynamic(() => import("./process").then((m) => m.ProcessSection)),
  "ueber-uns": dynamic(() => import("./why").then((m) => m.WhySection)),
  impact: dynamic(() => import("./impact").then((m) => m.ImpactSection)),
  "ki-workshop": dynamic(() => import("./workshop").then((m) => m.WorkshopSection)),
  kundenstimmen: dynamic(() => import("./voices").then((m) => m.VoicesSection)),
};

/** A section's id on the page: the element that is watched until the section is needed. */
export type DeferredId = keyof typeof SECTIONS;

/** How far ahead of the window a section wakes up (one and a half screens above and below). */
const AHEAD = "150% 0px";

const waits = new Map<string, Promise<void>>();
const wakers = new Map<string, () => void>();
/** The sections that are awake (hydrated, or rendered in the browser). */
const awake = new Set<string>();
/** The last button clicked in a section before it woke, clicked again once it has. */
const held = new Map<string, HTMLElement>();

/** Settles once the section with this id is near the window, or someone taps or tabs into it. */
function whenNeeded(id: string): Promise<void> {
  let wait = waits.get(id);
  if (wait) return wait;
  listen();
  wait = new Promise<void>((resolve) => {
    const el = document.getElementById(id);
    if (!el || typeof IntersectionObserver === "undefined") {
      resolve();
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) wake(id);
    }, { rootMargin: AHEAD });
    io.observe(el);
    wakers.set(id, () => {
      io.disconnect();
      resolve();
    });
  });
  waits.set(id, wait);
  return wait;
}

function wake(id: string) {
  whenNeeded(id);
  wakers.get(id)?.();
  wakers.delete(id);
}

/** The id of the section that holds this element, while that section is still asleep. */
function asleepAround(target: EventTarget | null): DeferredId | null {
  for (let node = target instanceof Element ? target : null; node; node = node.parentElement) {
    if (Object.hasOwn(SECTIONS, node.id)) return awake.has(node.id) ? null : (node.id as DeferredId);
  }
  return null;
}

/*
  A tap, a click or the keyboard's focus inside a sleeping section wakes it. These are heard on the window, ahead of
  React: React stops an event inside a section it has not hydrated yet from going any further. A click on a button is
  held (React would drop it) and given to the button again once the section is awake.
*/
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const onWake = (event: Event) => {
    const id = asleepAround(event.target);
    if (id) wake(id);
  };
  const onClick = (event: Event) => {
    const id = asleepAround(event.target);
    if (!id) return;
    const button = event.target instanceof Element ? event.target.closest("button") : null;
    if (button) {
      event.preventDefault();
      event.stopPropagation();
      held.set(id, button);
    }
    wake(id);
  };
  window.addEventListener("pointerdown", onWake, true);
  window.addEventListener("focusin", onWake, true);
  window.addEventListener("click", onClick, true);
}

// Listening from the moment this code runs, so even a tap in a section React has not reached yet is heard.
if (typeof window !== "undefined") listen();

const subscribe = () => () => {};

/** One of the homepage's sections, rendered by the server and woken in the browser when it is needed. */
export function Deferred({ id }: { id: DeferredId }) {
  const Section = SECTIONS[id];
  // True on the server and while React hydrates the server's HTML; false when the page is rendered in the browser.
  const fromServer = useSyncExternalStore(subscribe, () => false, () => true);
  if (fromServer && typeof window !== "undefined") use(whenNeeded(id));
  // Runs once the section is awake (after its own effects): a click held for it is passed on.
  useEffect(() => {
    awake.add(id);
    const button = held.get(id);
    held.delete(id);
    if (button?.isConnected) button.click();
    return () => {
      awake.delete(id);
    };
  }, [id]);
  return <Section />;
}
