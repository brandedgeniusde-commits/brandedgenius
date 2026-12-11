import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CtaSection } from "@/components/sections/cta";
import { SiteShell } from "@/components/site/site-shell";
import { allPosts, blogPage, getPost, postPath, recentPosts, storageUrl, type SbPost } from "@/content/supabase";
import { BLOG, LEGAL, LISTS, WIKI, postAt, related, type LegalKey, type WpPost } from "@/content/wp";
import { getLocale } from "@/i18n/server";
import { fullTitle, germanMetadata } from "@/lib/seo";
import { MarkdownBody } from "./markdown";
import { BlogList, Glossary, LegalPage, PostArticle, type ArticleData } from "./wp";

/*
  What the WordPress routes under app/[lang] share (2026-11-24). These pages exist in German only, as on the old site:
  an English address answers 404 (the English pages link to the German legal pages and lists).
*/

/**
  A post's params: every slug in German; in English one (Cache Components refuses an empty list) that answers 404.
  The blog's also include the Supabase articles published at build time; later ones render on their first visit.
*/
export async function postParams(cat: WpPost["cat"], lang: string) {
  const slugs = (cat === "uncategorized" ? BLOG : WIKI).map((p) => p.slug);
  if (lang !== "de") return [{ slug: slugs[0] }];
  const fromSupabase = cat === "uncategorized" ? (await allPosts()).map((p) => p.slug) : [];
  return [...new Set([...slugs, ...fromSupabase])].map((slug) => ({ slug }));
}

/** A Supabase article in the fields the template shares with the WordPress posts. */
const fromSupabase = (post: SbPost): ArticleData => {
  const src = storageUrl(post.featured_image_path);
  return {
    cat: "uncategorized",
    path: postPath(post.slug),
    title: post.title,
    h1: post.title,
    description: post.seo_description ?? post.excerpt,
    date: post.published_at,
    modified: post.published_at,
    image: src ? { src, alt: post.featured_image_alt ?? "", width: null, height: null } : null,
  };
};

/** The article at an address: a Supabase one first (it replaces a WordPress post with the same slug), else WordPress. */
async function findPost(cat: WpPost["cat"], slug: string) {
  const sb = cat === "uncategorized" ? await getPost(slug) : null;
  return sb ? { sb } : { wp: postAt(cat, slug) };
}

export async function postMetadata(cat: WpPost["cat"], params: Promise<{ slug: string }>): Promise<Metadata> {
  const { sb, wp } = await findPost(cat, (await params).slug);
  if (sb) {
    const post = fromSupabase(sb);
    return germanMetadata(post.path, {
      title: fullTitle(sb.seo_title ?? sb.title),
      description: sb.seo_description ?? sb.excerpt ?? "",
      image: post.image,
      type: "article",
      published: post.date,
      modified: post.modified,
    });
  }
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

export async function PostRoute({ cat, params }: { cat: WpPost["cat"]; params: Promise<{ slug: string }> }) {
  const { sb, wp } = await findPost(cat, (await params).slug);
  if ((!sb && !wp) || (await getLocale()) !== "de") notFound();
  const post = sb ? fromSupabase(sb) : wp!;
  const more =
    cat === "uncategorized"
      ? await recentPosts(post.path)
      : related(wp!).map((p) => ({ key: String(p.id), path: p.path, title: p.title, excerpt: p.description ?? p.excerpt }));
  return (
    <SiteShell>
      <PostArticle post={post} more={more}>
        {sb ? <MarkdownBody text={sb.body_markdown ?? ""} /> : <div className="wp-prose" dangerouslySetInnerHTML={{ __html: wp!.html }} />}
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

/** One page of the blog list; a page past the last one is a 404. */
export async function BlogRoute({ page }: { page: number }) {
  const { items, pages } = await blogPage(page);
  if (page > pages || (await getLocale()) !== "de") notFound();
  return (
    <SiteShell>
      <BlogList rows={items} page={page} pages={pages} />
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
