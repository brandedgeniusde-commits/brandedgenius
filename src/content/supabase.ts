import { cacheLife } from "next/cache";

/*
  The articles and city pages n8n publishes to the project's Supabase (tables blog_posts, cities, local_pages), read
  with the publishable key through Supabase's REST API. Server only: nothing here reaches the browser, and the site
  never writes (n8n holds the write key, not this code).

  The grants allow only the public columns, so every query names its columns (never select=*) and filters on public
  columns only; Row Level Security already returns only rows that are published and due. Every read is cached for a
  few minutes ("minutes": refreshed at most a minute after it was read), so a row n8n publishes shows within a minute or
  two, without a new deploy. That is the only cache: the request itself is never stored (no-store), because Next.js
  would otherwise keep each Supabase answer for 15 minutes in its data cache, which Vercel carries from one deployment
  and build to the next, so a fresh build could still serve the answer from before a row was published.

  An empty table is an empty list ("Noch keine Beiträge"). Anything else is a failure, never an empty list: the keys
  missing where the site was built (the NEXT_PUBLIC_ values are fixed at build time), a network failure or a refused
  query. A failed read is logged with its reason (Vercel's logs), the page shows its error state, and the read is tried
  again after 30 seconds. It never fails the build: a failing blog read once stopped every deploy of the whole site,
  which left the previous version (with the old WordPress articles) live.

  Supabase is the only source of the blog (2026-12-11, the client): the WordPress articles are gone from the code.
*/

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
/** The public Storage bucket blog_posts.featured_image_path is relative to. */
const BUCKET = "blog-images";

/** One read from the REST API; with `count`, also the number of rows the filter matches (for the blog's pages). */
async function read<T>(table: string, query: Record<string, string>, count = false): Promise<{ rows: T[]; total: number }> {
  if (!URL_BASE || !KEY) {
    throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (.env.local, or the Vercel environment) and build again.");
  }
  const headers: Record<string, string> = { apikey: KEY };
  // A legacy anon key is a JWT and also goes in Authorization; a publishable key (sb_publishable_...) goes in apikey only.
  if (KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${KEY}`;
  if (count) headers.Prefer = "count=exact";
  const res = await fetch(`${URL_BASE}/rest/v1/${table}?${new URLSearchParams(query)}`, { headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Supabase ${table}: ${res.status} ${await res.text()}`);
  const rows = (await res.json()) as T[];
  return { rows, total: count ? Number(res.headers.get("content-range")?.split("/")[1] ?? rows.length) : rows.length };
}

/** A read's outcome: the data, or a failure the page shows as its error state. */
export type Loaded<T> = { ok: true; data: T } | { ok: false };

/** A failure is kept only briefly, then read again (the shortest life a static page accepts). */
const RETRY = { stale: 30, revalidate: 30, expire: 300 };

/** Runs the reads of one cached function: its answer is kept a minute, a failure 30 seconds. */
export async function load<T>(work: () => Promise<T>): Promise<Loaded<T>> {
  try {
    const data = await work();
    cacheLife("minutes");
    return { ok: true, data };
  } catch (error) {
    console.error(error);
    cacheLife(RETRY);
    return { ok: false };
  }
}

/** A Storage path as its public address in the blog-images bucket (a public bucket). */
export const storageUrl = (path: string | null) =>
  path && URL_BASE ? `${URL_BASE}/storage/v1/object/public/${BUCKET}/${path.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}` : null;

/* ---------- blog_posts ---------- */

type PostRow = { id: string; slug: string; title: string; excerpt: string | null; featured_image_path: string | null; featured_image_alt: string | null; published_at: string };
export type SbPost = PostRow & { body_markdown: string | null; seo_title: string | null; seo_description: string | null };

const LIST_COLUMNS = "id,slug,title,excerpt,featured_image_path,featured_image_alt,published_at";
const POST_COLUMNS = `${LIST_COLUMNS},body_markdown,seo_title,seo_description`;

/** An article's address: under the blog list (the English translation under /en, 2026-12-22, content/blog-en.ts). */
export const postPath = (slug: string, english = false) => `${english ? "/en" : ""}/blog/${slug}/`;

/** A row of the blog list. */
export type ListItem = { key: string; path: string; title: string; excerpt: string; date: string; image: { src: string; alt: string } | null };

const fromRow = (p: PostRow): ListItem => {
  const src = storageUrl(p.featured_image_path);
  return { key: `sb-${p.id}`, path: postPath(p.slug), title: p.title, excerpt: p.excerpt ?? "", date: p.published_at, image: src ? { src, alt: p.featured_image_alt ?? "" } : null };
};

export const BLOG_PAGE_SIZE = 12;

/** One page of the blog, newest first: just that page's rows, and how many pages there are in all. */
export async function blogPage(page: number) {
  "use cache";
  return load(async () => {
    const { rows, total } = await read<PostRow>(
      "blog_posts",
      { select: LIST_COLUMNS, order: "published_at.desc", offset: String((page - 1) * BLOG_PAGE_SIZE), limit: String(BLOG_PAGE_SIZE) },
      true
    );
    return { items: rows.map(fromRow), pages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)) };
  });
}

/** Up to three of the newest articles, never the one being read (none when the list cannot be read). */
export async function recentPosts(exceptPath: string) {
  const list = await blogPage(1);
  return list.ok ? list.data.items.filter((item) => item.path !== exceptPath).slice(0, 3) : [];
}

/** One published article by its slug, or null (missing, draft, archived and future rows are filtered out by RLS). */
export async function getPost(slug: string) {
  "use cache";
  return load(async () => (await read<SbPost>("blog_posts", { select: POST_COLUMNS, slug: `eq.${slug}`, limit: "1" })).rows[0] ?? null);
}

/** Every published article's slug and date (the static pages and the sitemap). */
export async function allPosts() {
  "use cache";
  return load(async () => (await read<{ slug: string; published_at: string }>("blog_posts", { select: "slug,published_at", order: "published_at.desc" })).rows);
}

/* ---------- cities + local_pages ---------- */

export type City = { id: string; name: string; slug: string; state: string | null };
export type CitySection = { heading?: string | null; body_markdown?: string | null };
export type LocalPage = {
  id: string;
  city_id: string;
  service_name: string | null;
  headline: string;
  intro: string | null;
  sections: CitySection[] | null;
  seo_title: string | null;
  seo_description: string | null;
  published_at: string;
};

export const cityPath = (slug: string) => `/standorte/${slug}/`;

/** A city and its published landing page (the newest, if there are several), or null when it has none. */
export async function getCityPage(slug: string) {
  "use cache";
  return load(async (): Promise<{ city: City; page: LocalPage } | null> => {
    const city = (await read<City>("cities", { select: "id,name,slug,state", slug: `eq.${slug}`, limit: "1" })).rows[0];
    if (!city) return null;
    const page = (
      await read<LocalPage>("local_pages", {
        select: "id,city_id,service_name,headline,intro,sections,seo_title,seo_description,published_at",
        city_id: `eq.${city.id}`,
        order: "published_at.desc",
        limit: "1",
      })
    ).rows[0];
    return page ? { city, page } : null;
  });
}

/** Every city with a published landing page: its slug and the page's date (the static pages and the sitemap). */
export async function allCityPages() {
  "use cache";
  return load(async () => {
    const pages = (await read<{ city_id: string; published_at: string }>("local_pages", { select: "city_id,published_at", order: "published_at.desc" })).rows;
    if (!pages.length) return [];
    const cities = (await read<{ id: string; slug: string }>("cities", { select: "id,slug", id: `in.(${[...new Set(pages.map((p) => p.city_id))].join(",")})` })).rows;
    return cities.map((c) => ({ slug: c.slug, published_at: pages.find((p) => p.city_id === c.id)!.published_at }));
  });
}

/** The sections worth showing: each with a heading or a text, never an empty card. */
export const filledSections = (sections: LocalPage["sections"]) =>
  (Array.isArray(sections) ? sections : []).filter((s) => s && (s.heading?.trim() || s.body_markdown?.trim()));
