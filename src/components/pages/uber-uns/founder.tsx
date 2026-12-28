import Image from "next/image";
import { Container, Heading } from "@/components/system/primitives";
import { getCopy } from "@/i18n/server";
import { BioCards } from "./bio-cards";
import { TiltFrame } from "./fx";

/*
  Über uns, the founder: an editorial spread. Roman's portrait large on the left (it opens from its foot as it comes
  into view); on the right his quote set big in the heading style, the title
  sentence in off-white and the second in the brand gradient. His heading follows as the quote's byline (it is the
  section's h2, first in the markup), after a short sky rule. His four bio paragraphs sit in a narrow, quiet column,
  set in from the quote, so the right side steps down like a magazine page.
  Round 5 (DE/EN): copy by language.
*/
export async function UberFounder() {
  const { UU_FOUNDER } = (await getCopy()).uberUns;
  return (
    <section id="gruender" className="relative py-16 md:py-24">
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-x-8">
          {/*
            Round 5 (2026-11-18, Roman: "that picture for me is wrong cropped, you need to crop it correctly"). The frame
            used to stretch to the height of the bio (488x892 at 1659px, against the photo's 3:4) and pinned the crop
            to the left edge, which cut off his arm and shoulder and pressed him against the frame. Now the frame has
            the photo's own 3:4 shape on every screen, so the whole picture shows (his head, both arms, the wall
            sign), with no drift zoom; on desktop it stays beside the bio while the text scrolls past (uber-uns.css).
          */}
          {/* 2026-12-14: Roman's photo is unchanged (same image, same crop); only its frame tilts toward the pointer, a light
              runs round its edge and a glow breathes behind it. */}
          {/* 2026-12-28: a new portrait, and under it a short fact card, so the left column runs beside the whole bio
              instead of leaving an empty gap below the photo. The photo no longer sticks (the column now fills). */}
          <div className="flex flex-col gap-6 lg:col-span-5 lg:gap-8">
          <TiltFrame strength={4}>
          <figure data-reveal="photo" className="frame relative aspect-[3/4] w-full shadow-[0_40px_80px_-40px_rgb(1_4_12/0.95)]">
            <Image
              src={UU_FOUNDER.photo}
              alt={UU_FOUNDER.alt}
              fill
              quality={95}
              sizes="(min-width: 1280px) 500px, (min-width: 1024px) 40vw, 92vw"
              className="object-cover object-[50%_30%]"
            />
            {/* A navy grade at the foot, so the photo sits in the page's light. */}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(4_12_30/0.55)_0%,rgb(4_12_30/0)_38%)]" />
          </figure>
          </TiltFrame>

          <aside className="uu-founder-facts" aria-label={UU_FOUNDER.facts.title}>
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-sky">{UU_FOUNDER.facts.title}</p>
            <dl className="mt-4 divide-y divide-white/[0.07]">
              {UU_FOUNDER.facts.items.map((f) => (
                <div key={f.label} className="grid gap-1 py-3 sm:grid-cols-[130px_1fr] sm:gap-4">
                  <dt className="text-[14px] text-white/55">{f.label}</dt>
                  <dd className="text-[15px] leading-snug text-white/90">{f.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
          </div>

          <div className="flex flex-col lg:col-span-7 lg:col-start-6 lg:pt-6 lg:pl-10 xl:pl-14">
            {/* The heading comes first for screen readers; on screen it is the quote's byline. */}
            <div className="order-2 mt-8 flex items-center gap-4 md:mt-10">
              <span aria-hidden data-reveal="rule" className="h-px w-10 shrink-0 bg-sky" />
              <Heading as="h2" size="h3" title={UU_FOUNDER.name} accent={UU_FOUNDER.role} className="text-[20px] md:text-[24px]" />
            </div>

            <blockquote className="relative order-1">
              {/* A large quote mark, glowing, rising in behind the first line. */}
              <span aria-hidden data-reveal="up" className="uu-quote-mark">
                &ldquo;
              </span>
              <Heading as="p" title={UU_FOUNDER.quoteTitle} accent={UU_FOUNDER.quoteAccent} className="uu-quote" />
            </blockquote>

            <BioCards paragraphs={UU_FOUNDER.bio} className="order-3 mt-12 max-w-[520px] md:mt-14 lg:ml-[12%]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
