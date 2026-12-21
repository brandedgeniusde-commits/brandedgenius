import { Container, Heading, PrimaryLink, Section } from "@/components/system/primitives";
import { getCopy } from "@/i18n/server";

/*
  The closing statement: his question very large and centred, his line and one large button. 2026-12-19 (the
  client): the background animation (edge lights, aurora, orbit rings, sparks) and the second button were removed.
  Earlier note: 2026-12-14 (the client:
  "more animated and eye catchy"): on a glass panel now, two lights running round its edge, an aurora drifting behind,
  three tilted orbit rings turning (the hero's rings echoed) with a light on each, and sparks rising. All CSS
  (leistungen.css, "Closing"); reduced motion: still.
  Round 5 (DE/EN): copy by language.
*/
export async function ClosingSection() {
  const copy = await getCopy();
  const { CLOSING } = copy.leistungen;
  const { LINKS } = copy.site;
  return (
    <Section id="kontakt-cta" className="ls-closing">
      <Container className="relative">
        <div className="ls-close-panel glass glass-lit relative overflow-hidden rounded-panel px-6 py-16 md:px-14 md:py-24">
          <div className="relative mx-auto max-w-[1000px] text-center">
            <Heading title={CLOSING.title} accent={CLOSING.accent} size="display" className="ls-closing-title mx-auto" />
            <p data-reveal="up" data-rd="2" className="t-lead mx-auto mt-6 max-w-[640px] md:mt-8">
              {CLOSING.text}
            </p>
            <div data-reveal="up" data-rd="3" className="mt-9 flex justify-center md:mt-10">
              <PrimaryLink href={LINKS.booking} size="lg" className="h-16 w-full justify-center px-10 text-[18px] sm:w-auto sm:min-w-[400px]">
                {CLOSING.primary}
              </PrimaryLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
