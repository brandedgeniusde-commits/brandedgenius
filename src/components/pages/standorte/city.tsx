import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CtaSection } from "@/components/sections/cta";
import { SiteShell } from "@/components/site/site-shell";
import { Container, Heading } from "@/components/system/primitives";
import { MarkdownBody } from "@/components/pages/wp/markdown";
import { Crumbs, LoadError } from "@/components/pages/wp/wp";
import { cityPath, filledSections, getCityPage } from "@/content/supabase";
import { getLocale } from "@/i18n/server";
import { fullTitle, germanMetadata } from "@/lib/seo";

/*
  A city landing page (/standorte/<slug>/, 2026-12-11): one template for every city n8n publishes (cities +
  local_pages in Supabase). The hero carries the stored service and city, headline and intro; then the stored sections
  in the site's reading column; then the site's contact CTA. Every claim on the page is the stored text: the template
  adds no address, office, project or testimonial. German only, as the stored text is.
*/

export async function cityMetadata(params: Promise<{ slug: string }>): Promise<Metadata> {
  const found = await getCityPage((await params).slug);
  if (!found.ok) return { title: { absolute: fullTitle("Standorte") }, robots: { index: false } };
  if (!found.data) return {};
  const { city, page } = found.data;
  return germanMetadata(cityPath(city.slug), { title: fullTitle(page.seo_title ?? page.headline), description: page.seo_description ?? page.intro ?? "" });
}

export async function CityRoute({ params }: { params: Promise<{ slug: string }> }) {
  const found = await getCityPage((await params).slug);
  if ((found.ok && !found.data) || (await getLocale()) !== "de") notFound();
  if (!found.ok) {
    return (
      <SiteShell>
        <LoadError title="Diese Seite kann gerade nicht geladen werden." back={{ name: "Zur Startseite", path: "/" }} />
      </SiteShell>
    );
  }
  const { city, page } = found.data!;
  const place = city.state && city.state !== city.name ? `${city.name}, ${city.state}` : city.name;
  const sections = filledSections(page.sections);
  return (
    <SiteShell>
      <section className="relative pt-32 pb-10 md:pt-40 md:pb-14">
        <Container>
          <Crumbs items={[{ name: "Startseite", path: "/" }, { name: city.name }]} here={cityPath(city.slug)} />
          <p data-reveal="up" className="mt-8 text-[15px] font-medium text-sky">
            {page.service_name ? `${page.service_name} · ${place}` : place}
          </p>
          <Heading as="h1" size="display" title={page.headline} className="mt-4 max-w-[900px]" />
          {page.intro ? (
            <p data-reveal="up" data-rd="2" className="t-lead mt-6 max-w-[640px]">
              {page.intro}
            </p>
          ) : null}
        </Container>
      </section>

      {sections.length ? (
        <section className="pb-16 md:pb-24">
          <Container>
            <div className="wp-column">
              {sections.map((s, i) => (
                <div key={i} className="city-section">
                  {s.heading?.trim() ? <h2 className="wp-more-title city-heading">{s.heading}</h2> : null}
                  {s.body_markdown?.trim() ? <MarkdownBody text={s.body_markdown} className="wp-prose city-prose" /> : null}
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      <CtaSection />
    </SiteShell>
  );
}
