import { Container, Heading, PrimaryLink } from "@/components/system/primitives";
import { getCopy } from "@/i18n/server";
import { AssuranceCards } from "./assurance";
import { OnScreen } from "./on-screen";

/*
  Über uns, the close: no panel, only type on the page's own ground under one soft local light. The client's heading
  centred, his paragraph, his booking button, and his reassurance as three short lines on one hairline that draws out
  from the middle: the two "Keine" lines quiet, the "Nur" line, the promise, in full white.
  Round 5 (DE/EN): copy by language (the last line is the promise in both).
  2026-12-14 ("more highly animated"): an aurora drifts behind the heading with a light orbiting it, the single
  button is bigger with a glow breathing behind it, and the three lines are glass cards with a moving light.
*/
export async function UberClosing() {
  const copy = await getCopy();
  const { UU_CTA } = copy.uberUns;
  const { LINKS } = copy.site;
  return (
    <section id="kontakt-cta" className="relative isolate overflow-hidden py-16 md:py-24">
      <OnScreen className="uu-close-fx pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px]">
        <div aria-hidden className="uu-aurora uu-aurora-close">
          <span />
          <span />
          <span />
        </div>
        <div aria-hidden className="uu-orbit uu-orbit-close">
          <span className="uu-orbit-ring" />
          <span className="uu-orbit-dot" />
          <span className="uu-orbit-ring uu-orbit-ring-b" />
          <span className="uu-orbit-dot uu-orbit-dot-b" />
        </div>
      </OnScreen>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(48%_60%_at_50%_34%,rgb(105_191_248/0.1),rgb(0_75_160/0.06)_50%,transparent_78%)]"
      />
      <Container className="text-center">
        <Heading title={UU_CTA.title} accent={UU_CTA.accent} className="mx-auto max-w-[940px]" />
        <p data-reveal="up" data-rd="2" className="t-lead mx-auto mt-6 max-w-[640px]">
          {UU_CTA.text}
        </p>
        <div data-reveal="up" data-rd="3" className="mt-12 flex justify-center">
          {/* The single button, bigger, a glow breathing behind it. Phones: the label may take two lines (uber-uns.css). */}
          <span className="uu-cta-wrap uu-cta-wrap-long">
            <PrimaryLink href={LINKS.booking} size="lg" className="uu-cta">
              {UU_CTA.cta}
            </PrimaryLink>
          </span>
        </div>

        <div className="mx-auto mt-16 max-w-[1040px] md:mt-20">
          <div data-reveal="rule" className="uu-rule-centre hairline" />
          <AssuranceCards lines={UU_CTA.assurance} />
        </div>
      </Container>
    </section>
  );
}
