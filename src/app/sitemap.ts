import type { MetadataRoute } from "next";
import { allCityPages, allPosts, cityPath, postPath } from "@/content/supabase";
import { BLOG, LEGAL, LISTS, WIKI } from "@/content/wp";
import { LOCALES, PAGES, type PageKey } from "@/i18n/config";
import { absolute } from "@/lib/seo";

/*
  /sitemap.xml (2026-11-24): every page the site serves, at the live domain. The six pages in both languages with
  their language pairs; the blog and glossary lists, the legal pages and the 141 posts in German with the dates
  their content last changed (the posts' own WordPress dates). The old sitemaps (sitemap_index.xml and its parts)
  redirect here. 2026-12-11: also the articles and city pages published in Supabase (their publishing dates; refreshed
  with the same few-minute cache as the pages).
*/

/** The day the six pages' current content went live. */
const PAGES_UPDATED = "2026-11-24";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sbPosts, cities] = await Promise.all([allPosts(), allCityPages()]);
  const wpOnly = BLOG.filter((p) => !sbPosts.some((s) => s.slug === p.slug));
  const pages = (Object.keys(PAGES) as PageKey[]).flatMap((page) =>
    LOCALES.map((locale) => ({
      url: absolute(PAGES[page][locale]),
      lastModified: PAGES_UPDATED,
      alternates: { languages: { de: absolute(PAGES[page].de), en: absolute(PAGES[page].en), "x-default": absolute(PAGES[page].de) } },
    }))
  );
  const latest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b));
  const lists = [
    { url: absolute(LISTS.blog.path), lastModified: latest([LISTS.blog.modified, ...BLOG.map((p) => p.modified), ...sbPosts.map((p) => new Date(p.published_at).toISOString())]) },
    { url: absolute(LISTS.wikipedia.path), lastModified: latest([LISTS.wikipedia.modified, ...WIKI.map((p) => p.modified)]) },
  ];
  const legal = Object.values(LEGAL).map((page) => ({ url: absolute(page.path), lastModified: page.modified }));
  const posts = [...wpOnly, ...WIKI].map((post) => ({ url: absolute(post.path), lastModified: post.modified }));
  const supabase = [
    ...sbPosts.map((p) => ({ url: absolute(postPath(p.slug)), lastModified: p.published_at })),
    ...cities.map((c) => ({ url: absolute(cityPath(c.slug)), lastModified: c.published_at })),
  ];
  return [...pages, ...lists, ...legal, ...posts, ...supabase];
}
