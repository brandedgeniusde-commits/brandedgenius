import { CityRoute, cityMetadata } from "@/components/pages/standorte/city";
import { allCityPages } from "@/content/supabase";

type Props = { params: Promise<{ slug: string }> };

/*
  brandedgenius.de/standorte/<slug>/: a city landing page from Supabase (cities.slug, its local_pages row). Under
  /standorte/ rather than at the root: a root address (/berlin/) would share its folder with the site's own pages and
  its languages (/en/), and every one-segment address that is no page is answered with the 404 (next.config.ts).
*/
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const cities = params.lang === "de" ? await allCityPages() : null;
  const slugs = cities?.ok ? cities.data.map((c) => ({ slug: c.slug })) : [];
  // At least one entry (Cache Components); a city without a published page answers 404.
  return slugs.length ? slugs : [{ slug: "berlin" }];
}

// A city published after the build renders in full before anything is sent, so a city without a page is a real 404.
export const ensureStatic = "navigation";

export const generateMetadata = ({ params }: Props) => cityMetadata(params);

export default function CityPage({ params }: Props) {
  return <CityRoute params={params} />;
}
