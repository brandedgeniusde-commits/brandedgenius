import type { MetadataRoute } from "next";
import { allCityPages, allPosts, cityPath, postPath } from "@/content/supabase";
import { LEGAL, LISTS, WIKI } from "@/content/wp";
import { LOCALES, PAGES, type PageKey } from "@/i18n/config";
import { absolute } from "@/lib/seo";

/*
  /sitemap.xml (2026-11-24): every page the site serves, at the live domain. The six pages in both languages with
  their language pairs; the blog and glossary lists, the legal pages and the 141 posts in German with the dates
  their content last changed (the posts' own WordPress dates). The old sitemaps (sitemap_index.xml and its parts)
  redirect here. 2026-12-11: the blog's articles and the city pages are the ones published in Supabase (their
  publishing dates, refreshed with the same few-minute cache as the pages); the WordPress articles are gone. While
  Supabase cannot be read they are left out for the 30 seconds until the next try (content/supabase.ts).
*/

/** A German blog address in a language. */
const postPathIn = (locale: string, dePath: string) => (locale === "en" ? `/en${dePath}` : dePath);

/** The day the six pages' current content went live. */
const PAGES_UPDATED = "2026-11-24";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [postsRead, citiesRead] = await Promise.all([allPosts(), allCityPages()]);
  const sbPosts = postsRead.ok ? postsRead.data : [];
  const cities = citiesRead.ok ? citiesRead.data : [];
  const pages = (Object.keys(PAGES) as PageKey[]).flatMap((page) =>
    LOCALES.map((locale) => ({
      url: absolute(PAGES[page][locale]),
      lastModified: PAGES_UPDATED,
      alternates: { languages: { de: absolute(PAGES[page].de), en: absolute(PAGES[page].en), "x-default": absolute(PAGES[page].de) } },
    }))
  );
  const latest = (dates: string[]) => dates.reduce((a, b) => (a > b ? a : b));
  // 2026-12-22: the blog in both languages (the English translated by DeepL), each with its pair.
  const pair = (dePath: string) => ({ languages: { de: absolute(dePath), en: absolute(`/en${dePath}`), "x-default": absolute(dePath) } });
  const blogModified = latest([LISTS.blog.modified, ...sbPosts.map((p) => new Date(p.published_at).toISOString())]);
  const lists = [
    ...LOCALES.map((locale) => ({ url: absolute(postPathIn(locale, LISTS.blog.path)), lastModified: blogModified, alternates: pair(LISTS.blog.path) })),
    { url: absolute(LISTS.wikipedia.path), lastModified: latest([LISTS.wikipedia.modified, ...WIKI.map((p) => p.modified)]) },
  ];
  const legal = Object.values(LEGAL).map((page) => ({ url: absolute(page.path), lastModified: page.modified }));
  const posts = WIKI.map((post) => ({ url: absolute(post.path), lastModified: post.modified }));
  const supabase = [
    ...sbPosts.flatMap((p) => LOCALES.map((locale) => ({ url: absolute(postPath(p.slug, locale === "en")), lastModified: p.published_at, alternates: pair(postPath(p.slug)) }))),
    ...cities.map((c) => ({ url: absolute(cityPath(c.slug)), lastModified: c.published_at })),
  ];
  return [...pages, ...lists, ...legal, ...posts, ...supabase];
}
