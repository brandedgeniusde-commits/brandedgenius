import { cacheLife } from "next/cache";
import { BLOG, type WpPost } from "./wp";

/*
  The articles and city pages n8n publishes to the project's Supabase (tables blog_posts, cities, local_pages), read
  with the publishable key through Supabase's REST API. Server only: nothing here reaches the browser, and the site
  never writes (n8n holds the write key, not this code).

  The grants allow only the public columns, so every query names its columns (never select=*) and filters on public
  columns only; Row Level Security already returns only rows that are published and due. Every read is cached for a
  few minutes ("minutes": refreshed at most a minute after it was read), so a row n8n publishes shows within a minute or
  two, without a new deploy.

  Not configured (no URL or key, e.g. a local build): every read is empty and the site serves its WordPress articles as
  before. Configured but failing (network, a refused query): the read throws, so a broken connection is an error page
  (or a failed build), never a list that silently lost its posts.
*/

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
/** The public Storage bucket blog_posts.featured_image_path is relative to. */
const BUCKET = "blog-images";
export const SUPABASE_ON = Boolean(URL_BASE && KEY);

/** One read from the REST API; with `count`, also the number of rows the filter matches (for the blog's pages). */
async function read<T>(table: string, query: Record<string, string>, count = false): Promise<{ rows: T[]; total: number }> {
  if (!SUPABASE_ON) return { rows: [], total: 0 };
  const headers: Record<string, string> = { apikey: KEY! };
  // A legacy anon key is a JWT and also goes in Authorization; a publishable key (sb_publishable_...) goes in apikey only.
  if (KEY!.startsWith("eyJ")) headers.Authorization = `Bearer ${KEY}`;
  if (count) headers.Prefer = "count=exact";
  const res = await fetch(`${URL_BASE}/rest/v1/${table}?${new URLSearchParams(query)}`, { headers });
  if (!res.ok) throw new Error(`Supabase ${table}: ${res.status} ${await res.text()}`);
  const rows = (await res.json()) as T[];
  return { rows, total: count ? Number(res.headers.get("content-range")?.split("/")[1] ?? rows.length) : rows.length };
}

/** A Storage path as its public address in the blog-images bucket (a public bucket). */
export const storageUrl = (path: string | null) =>
  path && URL_BASE ? `${URL_BASE}/storage/v1/object/public/${BUCKET}/${path.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}` : null;

/* ---------- blog_posts ---------- */

type PostRow = { id: string; slug: string; title: string; excerpt: string | null; featured_image_path: string | null; featured_image_alt: string | null; published_at: string };
export type SbPost = PostRow & { body_markdown: string | null; seo_title: string | null; seo_description: string | null };

const LIST_COLUMNS = "id,slug,title,excerpt,featured_image_path,featured_image_alt,published_at";
const POST_COLUMNS = `${LIST_COLUMNS},body_markdown,seo_title,seo_description`;

/** The blog's articles keep the address pattern of the client's WordPress posts. */
export const postPath = (slug: string) => `/uncategorized/${slug}/`;

/** A row of the blog list (a Supabase article or one of the WordPress articles). */
export type ListItem = { key: string; path: string; title: string; excerpt: string; date: string; image: { src: string; alt: string } | null };

const fromRow = (p: PostRow): ListItem => {
  const src = storageUrl(p.featured_image_path);
  return { key: `sb-${p.id}`, path: postPath(p.slug), title: p.title, excerpt: p.excerpt ?? "", date: p.published_at, image: src ? { src, alt: p.featured_image_alt ?? "" } : null };
};
const fromWp = (p: WpPost): ListItem => ({ key: `wp-${p.id}`, path: p.path, title: p.title, excerpt: p.description ?? p.excerpt, date: p.date, image: p.image });

export const BLOG_PAGE_SIZE = 12;

/**
  One page of the blog, newest first: the Supabase articles and the WordPress articles together. A WordPress article
  whose slug is also in Supabase is shown once, as the Supabase one (the same address serves the Supabase version).
  shortcut: page n reads the newest n × 12 list rows (never a body) to merge them in date order; switch to a date
  cursor if the blog ever grows to many hundreds of pages.
*/
export async function blogPage(page: number) {
  "use cache";
  cacheLife("minutes");
  const end = page * BLOG_PAGE_SIZE;
  const [posts, twins] = await Promise.all([
    read<PostRow>("blog_posts", { select: LIST_COLUMNS, order: "published_at.desc", limit: String(end) }, true),
    read<{ slug: string }>("blog_posts", { select: "slug", slug: `in.(${BLOG.map((p) => p.slug).join(",")})` }),
  ]);
  const replaced = new Set(twins.rows.map((r) => r.slug));
  const wp = BLOG.filter((p) => !replaced.has(p.slug));
  const all = [...posts.rows.map(fromRow), ...wp.map(fromWp)].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const total = posts.total + wp.length;
  return { items: all.slice(end - BLOG_PAGE_SIZE, end), pages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)) };
}

/** Up to three of the newest articles, never the one being read. */
export async function recentPosts(exceptPath: string) {
  return (await blogPage(1)).items.filter((item) => item.path !== exceptPath).slice(0, 3);
}

/** One published article by its slug, or null (missing, draft, archived and future rows are filtered out by RLS). */
export async function getPost(slug: string): Promise<SbPost | null> {
  "use cache";
  cacheLife("minutes");
  return (await read<SbPost>("blog_posts", { select: POST_COLUMNS, slug: `eq.${slug}`, limit: "1" })).rows[0] ?? null;
}

/** Every published article's slug and date (the static pages and the sitemap). */
export async function allPosts() {
  "use cache";
  cacheLife("minutes");
  return (await read<{ slug: string; published_at: string }>("blog_posts", { select: "slug,published_at", order: "published_at.desc" })).rows;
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
export async function getCityPage(slug: string): Promise<{ city: City; page: LocalPage } | null> {
  "use cache";
  cacheLife("minutes");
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
}

/** Every city with a published landing page: its slug and the page's date (the static pages and the sitemap). */
export async function allCityPages() {
  "use cache";
  cacheLife("minutes");
  const pages = (await read<{ city_id: string; published_at: string }>("local_pages", { select: "city_id,published_at", order: "published_at.desc" })).rows;
  if (!pages.length) return [];
  const cities = (await read<{ id: string; slug: string }>("cities", { select: "id,slug", id: `in.(${[...new Set(pages.map((p) => p.city_id))].join(",")})` })).rows;
  return cities.map((c) => ({ slug: c.slug, published_at: pages.find((p) => p.city_id === c.id)!.published_at }));
}

/** The sections worth showing: each with a heading or a text, never an empty card. */
export const filledSections = (sections: LocalPage["sections"]) =>
  (Array.isArray(sections) ? sections : []).filter((s) => s && (s.heading?.trim() || s.body_markdown?.trim()));
