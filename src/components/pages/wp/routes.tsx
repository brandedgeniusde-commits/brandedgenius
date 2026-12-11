import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection } from "@/components/sections/cta";
import { SiteShell } from "@/components/site/site-shell";
import { allPosts, blogPage, getPost, postPath, recentPosts, storageUrl, type SbPost } from "@/content/supabase";
import { LEGAL, LISTS, WIKI, postAt, related, type LegalKey } from "@/content/wp";
import { getLocale } from "@/i18n/server";
import { fullTitle, germanMetadata } from "@/lib/seo";
import { MarkdownBody } from "./markdown";
import { BlogList, Glossary, LegalPage, LoadError, PostArticle, type ArticleData } from "./wp";

/*
  What the content routes under app/[lang] share: the glossary and legal pages (the client's WordPress text, 2026-11-24)
  and the blog (Supabase only, 2026-12-11). German only, as on the old site: an English address answers 404 (the
  English pages link to the German legal pages and lists).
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

const BACK_TO_BLOG = { name: "Zum Blog", path: LISTS.blog.path };

/**
  An article's params: those published at build time (later ones render on their first visit). With none, or when
  Supabase cannot be read, one placeholder (Cache Components refuses an empty list) that answers 404.
*/
export async function blogPostParams(lang: string) {
  const posts = lang === "de" ? await allPosts() : null;
  const slugs = posts?.ok ? posts.data.map((p) => ({ slug: p.slug })) : [];
  return slugs.length ? slugs : [{ slug: "noch-kein-beitrag" }];
}

/** A Supabase article in the fields the article template takes. */
const toArticle = (post: SbPost): ArticleData => {
  const src = storageUrl(post.featured_image_path);
  return {
    cat: "blog",
    path: postPath(post.slug),
    title: post.title,
    h1: post.title,
    description: post.seo_description ?? post.excerpt,
    date: post.published_at,
    modified: post.published_at,
    image: src ? { src, alt: post.featured_image_alt ?? "", width: null, height: null } : null,
  };
};

export async function blogPostMetadata(params: Promise<{ slug: string }>): Promise<Metadata> {
  const found = await getPost((await params).slug);
  if (!found.ok) return { title: { absolute: fullTitle("Blog") }, robots: { index: false } };
  if (!found.data) return {};
  const post = toArticle(found.data);
  return germanMetadata(post.path, {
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
  const found = await getPost((await params).slug);
  if ((found.ok && !found.data) || (await getLocale()) !== "de") notFound();
  if (!found.ok) {
    return (
      <SiteShell>
        <LoadError title="Dieser Beitrag kann gerade nicht geladen werden." back={BACK_TO_BLOG} />
      </SiteShell>
    );
  }
  const post = toArticle(found.data!);
  return (
    <SiteShell>
      <PostArticle post={post} more={await recentPosts(post.path)}>
        <MarkdownBody text={found.data!.body_markdown ?? ""} />
      </PostArticle>
      <CtaSection />
    </SiteShell>
  );
}

export function listMetadata(key: keyof typeof LISTS): Metadata {
  const page = LISTS[key];
  return germanMetadata(page.path, { title: page.seoTitle, description: page.description });
}

export async function ListRoute({ list }: { list: keyof typeof LISTS }) {
  if ((await getLocale()) !== "de") notFound();
  if (list === "wikipedia") return <SiteShell><Glossary /></SiteShell>;
  return <BlogRoute page={1} />;
}

/** One page of the blog list: its rows, the empty state, or the error state; a page past the last one is a 404. */
export async function BlogRoute({ page }: { page: number }) {
  const list = await blogPage(page);
  if ((list.ok && page > list.data.pages) || (await getLocale()) !== "de") notFound();
  return (
    <SiteShell>
      {list.ok ? <BlogList rows={list.data.items} page={page} pages={list.data.pages} /> : <LoadError title={LISTS.blog.h1} back={{ name: "Zur Startseite", path: "/" }} />}
    </SiteShell>
  );
}

/** The blog's later pages: their own address, title and canonical. */
export function blogPageMetadata(page: number): Metadata {
  const list = LISTS.blog;
  return germanMetadata(`${list.path}seite/${page}/`, { title: list.seoTitle.replace(" | ", ` – Seite ${page} | `), description: list.description });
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
