import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteShell } from "@/components/site/site-shell";
import { Deferred } from "@/components/v11/deferred";
import { HeroIntoProblem } from "@/components/v11/hero";
import { PartnersSection } from "@/components/v11/partners";
import { getLocale } from "@/i18n/server";
import { pageMetadata } from "@/lib/seo";

/*
  The home page's title and description (2026-11-24): the German ones are the old site's, word for word, kept for the
  move; the English ones are the site's own.
*/
const HOME_META = {
  de: {
    title: "KI-Automatisierung & digitale Transformation | Branded Genius",
    description:
      "Branded Genius entwickelt KI-Agenten, Automatisierungen und intelligente Workflows für Marketing, Vertrieb, Kundenservice und interne Prozesse – strategisch, messbar und praxisnah umgesetzt.",
  },
  en: {
    title: "AI automation that delivers results | Branded Genius",
    description:
      "Branded Genius builds AI agents, automations and smart workflows for marketing, sales, customer service and internal processes. From the potential analysis to the finished system.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata("home", locale, HOME_META[locale]);
}

/*
  The homepage: v11 "Feedback Plus", approved by the client on 2026-11-16 and now the only version (the ten earlier
  ones live on in the git tag versions-archive-2026-11-16; their old addresses redirect here). v1's page with the
  client's changes from his Loom rounds, on one fixed navy background, no section sliding over another.

  Page speed (2026-12-03): every section under the hero stands in its own Suspense boundary. The server sends the very
  same HTML, so nothing looks different; React then wakes the hero first and the sections below one by one, in short
  slices the browser can interrupt, instead of the whole page in one long task (on a slow phone that one task was
  about 0.4 s, most of the page's blocking time). Since the second round the client sections also wake only when
  they come near the window (Deferred, components/v11/deferred.tsx); Partners and the closing CTA are server
  components and need nothing in the browser.
*/
export default function HomePage() {
  return (
    <SiteShell>
      <HeroIntoProblem />
      <Suspense><Deferred id="realitaet" /></Suspense>
      <Suspense><Deferred id="unterschied" /></Suspense>
      {/* 2026-12-19 (client): the promise section ("We bring AI to where it creates real value", mehrwert) came off the page. */}
      <Suspense><Deferred id="loesung" /></Suspense>
      <Suspense><Deferred id="system" /></Suspense>
      <Suspense><Deferred id="leistungen" /></Suspense>
      <Suspense><Deferred id="use-cases" /></Suspense>
      <Suspense><Deferred id="prozess" /></Suspense>
      {/* 2026-12-30 (client): the "Über uns" tiles are back. */}
      <Suspense><Deferred id="ueber-uns" /></Suspense>
      <Suspense><Deferred id="impact" /></Suspense>
      <Suspense><Deferred id="ki-workshop" /></Suspense>
      <Suspense><PartnersSection /></Suspense>
      <Suspense><Deferred id="kundenstimmen" /></Suspense>
      {/* 2026-12-14: the homepage closes on its own statement (v11 closing.tsx, no buttons); other pages keep CtaSection. */}
      <Suspense><Deferred id="kontakt" /></Suspense>
    </SiteShell>
  );
}
