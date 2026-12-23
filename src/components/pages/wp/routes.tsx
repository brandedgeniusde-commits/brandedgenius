import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection } from "@/components/sections/cta";
import { SiteShell } from "@/components/site/site-shell";
import { blogPageEn, getPostEn, recentPostsEn, type EnPost } from "@/content/blog-en";
import { allPosts, blogPage, getPost, postPath, recentPosts, storageUrl, type SbPost } from "@/content/supabase";
import { LEGAL, LISTS, WIKI, postAt, related, type LegalKey } from "@/content/wp";
import { getLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { blogMetadata, fullTitle, germanMetadata } from "@/lib/seo";
import { MarkdownBody, TranslatedBody } from "./markdown";
import { BLOG_EN, BlogList, Glossary, LegalPage, LoadError, PostArticle, type ArticleData } from "./wp";

/*
  What the content routes under app/[lang] share: the glossary and legal pages (the client's WordPress text, 2026-11-24)
  and the blog (Supabase only, 2026-12-11). German only, as on the old site: an English address answers 404 (the
  English pages link to the German legal pages and lists). 2026-12-22: except the blog, which is also in English at
  /en/blog/, translated by DeepL from the German articles (content/blog-en.ts).
*/

/** A glossary entry's params: every slug in German; in English one (Cache Components refuses an empty list) that answers 404. */
export function postParams(lang: string) {
  const slugs = WIKI.map((p) => ({ slug: p.slug }));
  return lang === "de" ? slugs : slugs.slice(0, 1);
}

export async function postMetadata(params: Promise<{ slug: string }>): Promise<Metadata> {
  const wp = postAt("wikipedia", (await params).slug);
  if (!wp) return {};
  return germanMetadata(wp.path, {
    title: wp.seoTitle ?? wp.title,
    description: wp.description ?? wp.excerpt,
    image: wp.image,
    type: "article",
    published: wp.date,
    modified: wp.modified,
  });
}

/** A glossary entry (the client's WordPress text). */
export async function PostRoute({ params }: { params: Promise<{ slug: string }> }) {
  const wp = postAt("wikipedia", (await params).slug);
  if (!wp || (await getLocale()) !== "de") notFound();
  const more = related(wp).map((p) => ({ key: String(p.id), path: p.path, title: p.title, excerpt: p.description ?? p.excerpt }));
  return (
    <SiteShell>
      <PostArticle post={wp} more={more}>
        <div className="wp-prose" dangerouslySetInnerHTML={{ __html: wp.html }} />
      </PostArticle>
      <CtaSection />
    </SiteShell>
  );
}

/* ---------- The blog: Supabase only (blog_posts) ---------- */

const BACK_TO_BLOG = { de: { name: "Zum Blog", path: LISTS.blog.path }, en: { name: "Back to the blog", path: BLOG_EN.path } };

/**
  An article's params, in both languages: those published at build time (later ones render on their first visit).
  With none, or when Supabase cannot be read, one placeholder (Cache Components refuses an empty list) that answers 404.
*/
export async function blogPostParams(lang: string) {
  const posts = lang === "de" || lang === "en" ? await allPosts() : null;
  const slugs = posts?.ok ? posts.data.map((p) => ({ slug: p.slug })) : [];
  return slugs.length ? slugs : [{ slug: "noch-kein-beitrag" }];
}

/** A Supabase article (German, or its English translation) in the fields the article template takes. */
const toArticle = (post: SbPost | EnPost, locale: Locale = "de"): ArticleData => {
  const src = storageUrl(post.featured_image_path);
  return {
    cat: "blog",
    path: postPath(post.slug, locale === "en"),
    title: post.title,
    h1: post.title,
    description: post.seo_description ?? post.excerpt,
    date: post.published_at,
    modified: post.published_at,
    image: src ? { src, alt: post.featured_image_alt ?? "", width: null, height: null } : null,
  };
};

/** The article in the page's language: the German row, or its English translation. */
const postIn = (locale: Locale, slug: string) => (locale === "en" ? getPostEn(slug) : getPost(slug));

export async function blogPostMetadata(params: Promise<{ slug: string }>): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const found = await postIn(locale, slug);
  if (!found.ok) return { title: { absolute: fullTitle("Blog") }, robots: { index: false } };
  if (!found.data) return {};
  const post = toArticle(found.data, locale);
  return blogMetadata(locale, postPath(found.data.slug), {
    title: fullTitle(found.data.seo_title ?? found.data.title),
    description: found.data.seo_description ?? found.data.excerpt ?? "",
    image: post.image,
    type: "article",
    published: post.date,
    modified: post.modified,
  });
}

/** One article: published (RLS) or a 404; the error state when Supabase cannot be read. */
export async function BlogPostRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const found = await postIn(locale, slug);
  if (found.ok && !found.data) notFound();
  if (!found.ok) {
    return (
      <SiteShell>
        <LoadError
          title={locale === "en" ? "This article cannot be loaded right now." : "Dieser Beitrag kann gerade nicht geladen werden."}
          back={BACK_TO_BLOG[locale]}
          locale={locale}
        />
      </SiteShell>
    );
  }
  const post = toArticle(found.data!, locale);
  const data = found.data!;
  return (
    <SiteShell>
      <PostArticle post={post} more={await (locale === "en" ? recentPostsEn : recentPosts)(post.path)} locale={locale}>
        {"body_html" in data ? <TranslatedBody html={data.body_html} /> : <MarkdownBody text={data.body_markdown ?? ""} />}
      </PostArticle>
      <CtaSection />
    </SiteShell>
  );
}

export async function listMetadata(key: keyof typeof LISTS): Promise<Metadata> {
  if (key === "blog") {
    const locale = await getLocale();
    const page = locale === "en" ? BLOG_EN : LISTS.blog;
    return blogMetadata(locale, LISTS.blog.path, { title: page.seoTitle, description: page.description });
  }
  const page = LISTS[key];
  return germanMetadata(page.path, { title: page.seoTitle, description: page.description });
}

export async function ListRoute({ list }: { list: keyof typeof LISTS }) {
  if (list === "wikipedia") {
    if ((await getLocale()) !== "de") notFound();
    return <SiteShell><Glossary /></SiteShell>;
  }
  return <BlogRoute page={1} />;
}

/** One page of the blog list: its rows, the empty state, or the error state; a page past the last one is a 404. */
export async function BlogRoute({ page }: { page: number }) {
  const locale = await getLocale();
  const list = await (locale === "en" ? blogPageEn : blogPage)(page);
  if (list.ok && page > list.data.pages) notFound();
  const heading = locale === "en" ? BLOG_EN.h1 : LISTS.blog.h1;
  const home = locale === "en" ? { name: "Go to the homepage", path: "/en/" } : { name: "Zur Startseite", path: "/" };
  return (
    <SiteShell>
      {list.ok ? <BlogList rows={list.data.items} page={page} pages={list.data.pages} locale={locale} /> : <LoadError title={heading} back={home} locale={locale} />}
    </SiteShell>
  );
}

/** The blog's later pages: their own address, title and canonical. */
export async function blogPageMetadata(page: number): Promise<Metadata> {
  const locale = await getLocale();
  const list = locale === "en" ? BLOG_EN : LISTS.blog;
  const title = list.seoTitle.replace(" | ", locale === "en" ? `, Page ${page} | ` : ` – Seite ${page} | `);
  return blogMetadata(locale, `${LISTS.blog.path}seite/${page}/`, { title, description: list.description });
}

export function legalMetadata(key: LegalKey): Metadata {
  const page = LEGAL[key];
  return germanMetadata(page.path, { title: page.seoTitle, description: page.description });
}

export async function LegalRoute({ page }: { page: LegalKey }) {
  if ((await getLocale()) !== "de") notFound();
  return (
    <SiteShell>
      <LegalPage page={LEGAL[page]} />
    </SiteShell>
  );
}
