import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/system/primitives";
import { LISTS, WIKI, germanDate, type WpLegal } from "@/content/wp";
import { breadcrumbGraph, ldJson, postGraph } from "@/lib/seo";
import "./wp.css";

/*
  The client's WordPress content in the new design (2026-11-24): a post (the blog's 49 articles and the glossary's 92
  entries share one template), the blog list, the glossary A to Z and the legal pages. Each sits on the site's ground
  (SiteShell) below the fixed header, in one reading column. The text is the client's own, as his site served it;
  the labels around it are the site's own (the footer's "Blogs" and "KI Wikipedia", the nav's "Startseite").
*/

const LIST_OF = {
  blog: { name: "Blogs", path: "/blog/", more: "Weitere Beiträge", all: "Alle Beiträge" },
  wikipedia: { name: "KI Wikipedia", path: "/wikipedia/", more: "Weitere Begriffe", all: "Zum KI-Glossar" },
} as const;

/**
 * The trail above a heading: where the page sits on the site. Given the page's own address (`here`), the same trail is
 * also written as BreadcrumbList structured data (technical SEO, 2026-12-10); posts leave it out, as postGraph already
 * carries theirs.
 */
export function Crumbs({ items, here }: { items: { name: string; path?: string }[]; here?: string }) {
  return (
    <>
      <nav aria-label="Brotkrumen" className="wp-crumbs">
        <ol>
          {items.map((item) => (
            <li key={item.name}>{item.path ? <a href={item.path}>{item.name}</a> : <span aria-current="page">{item.name}</span>}</li>
          ))}
        </ol>
      </nav>
      {here ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ldJson(breadcrumbGraph(items.map((item) => ({ name: item.name, path: item.path ?? here })))) }}
        />
      ) : null}
    </>
  );
}

/** An article as the template needs it: a WordPress post, or a Supabase article mapped to the same fields. */
export type ArticleData = {
  cat: keyof typeof LIST_OF;
  path: string;
  title: string;
  h1: string;
  description: string | null;
  date: string;
  modified: string;
  image: { src: string; alt: string; width: number | null; height: number | null } | null;
};
/** A row of a list: the blog, the glossary, the posts after an article. */
export type Row = { key: string; path: string; title: string; excerpt: string; date?: string; image?: { src: string; alt: string } | null };

/** The article (its body is passed in: the WordPress HTML or the rendered Markdown), then a few more from its list. */
export function PostArticle({ post, more, children }: { post: ArticleData; more: Row[]; children: ReactNode }) {
  const list = LIST_OF[post.cat];
  return (
    <>
      <article className="wp-page">
        <Container>
          <div className="wp-column">
            <Crumbs items={[{ name: "Startseite", path: "/" }, { name: list.name, path: list.path }, { name: post.title }]} />
            <h1 className="wp-title">{post.h1}</h1>
            <p className="wp-meta">
              <span>Roman Tränkle</span>
              <time dateTime={post.date}>{germanDate(post.date)}</time>
            </p>
            {post.image ? (
              <figure className="wp-figure wp-img-fallback">
                <Image
                  src={post.image.src}
                  alt={post.image.alt || post.title}
                  width={post.image.width ?? 1600}
                  height={post.image.height ?? 900}
                  sizes="(min-width: 840px) 760px, calc(100vw - 40px)"
                  priority
                />
              </figure>
            ) : null}
            {children}
          </div>

          {more.length ? (
            <section aria-labelledby="wp-more" className="wp-column wp-more">
              <h2 id="wp-more" className="wp-more-title">
                {list.more}
              </h2>
              <RowList rows={more} />
              <p className="mt-6">
                <a href={list.path} className="wp-link">
                  {list.all}
                </a>
              </p>
            </section>
          ) : null}
        </Container>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(postGraph(post, { name: list.name, path: list.path })) }} />
    </>
  );
}

/** Hairline rows: title and excerpt, with the date and the picture where the row has them. */
function RowList({ rows, blog = false }: { rows: Row[]; blog?: boolean }) {
  const Tag = blog ? "ol" : "ul";
  return (
    <Tag role="list" className={blog ? "wp-list wp-list-blog" : "wp-list"}>
      {rows.map((p, i) => (
        <li key={p.key}>
          <a href={p.path} className="wp-row">
            <span className="wp-row-text">
              {p.date ? (
                <time dateTime={p.date} className="wp-row-date">
                  {germanDate(p.date)}
                </time>
              ) : null}
              <span className="wp-row-title">{p.title}</span>
              {p.excerpt ? <span className="wp-row-excerpt">{p.excerpt}</span> : null}
            </span>
            {blog ? (
              // Without a picture (or when its file is missing) the frame shows the brand's own ground instead.
              <span className="wp-row-img wp-img-fallback">
                {p.image ? <Image src={p.image.src} alt="" fill sizes="(min-width: 768px) 240px, calc(100vw - 40px)" loading={i < 3 ? "eager" : "lazy"} className="object-cover" /> : null}
              </span>
            ) : null}
          </a>
        </li>
      ))}
    </Tag>
  );
}

/** The blog list, one page of it (12 rows), with links to the newer and older pages. */
export function BlogList({ rows, page, pages }: { rows: Row[]; page: number; pages: number }) {
  const list = LISTS.blog;
  const pageHref = (n: number) => (n === 1 ? list.path : `${list.path}seite/${n}/`);
  return (
    <section className="wp-page">
      <Container>
        <div className="wp-column wp-column-wide">
          <Crumbs items={[{ name: "Startseite", path: "/" }, { name: "Blogs" }]} here={list.path} />
          <h1 className="wp-title wp-title-xl">{list.h1}</h1>
          {page === 1 ? <p className="wp-intro">{list.intro}</p> : <p className="wp-intro">Seite {page} von {pages}</p>}
          {rows.length ? <RowList rows={rows} blog /> : <p className="wp-intro wp-empty">Noch keine Beiträge veröffentlicht. Schauen Sie bald wieder vorbei.</p>}
          {pages > 1 ? (
            <nav aria-label="Seiten" className="wp-pager">
              {page > 1 ? (
                <a href={pageHref(page - 1)} rel="prev" className="wp-link">
                  Neuere Beiträge
                </a>
              ) : (
                <span />
              )}
              <span className="wp-pager-count">
                Seite {page} von {pages}
              </span>
              {page < pages ? (
                <a href={pageHref(page + 1)} rel="next" className="wp-link">
                  Ältere Beiträge
                </a>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

/** What a page shows when Supabase cannot be read: its heading, a line, and the way back (the read is retried soon). */
export function LoadError({ title, back }: { title: string; back: { name: string; path: string } }) {
  return (
    <section className="wp-page">
      <Container>
        <div className="wp-column">
          <h1 className="wp-title">{title}</h1>
          <p role="alert" className="wp-intro">
            Die Inhalte können gerade nicht geladen werden. Bitte versuchen Sie es in einer Minute erneut.
          </p>
          <p className="mt-8">
            <a href={back.path} className="wp-link">
              {back.name}
            </a>
          </p>
        </div>
      </Container>
    </section>
  );
}

/** The first letter a term is filed under (Ä with A, and so on). */
const letterOf = (title: string) => {
  const c = title.trim().charAt(0).toUpperCase();
  return ({ Ä: "A", Ö: "O", Ü: "U" } as Record<string, string>)[c] ?? (/[A-Z]/.test(c) ? c : "#");
};

export function Glossary() {
  const page = LISTS.wikipedia;
  const groups = new Map<string, typeof WIKI>();
  for (const p of WIKI) groups.set(letterOf(p.title), [...(groups.get(letterOf(p.title)) ?? []), p]);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return (
    <section className="wp-page">
      <Container>
        <div className="wp-column wp-column-wide">
          <Crumbs items={[{ name: "Startseite", path: "/" }, { name: "KI Wikipedia" }]} here={page.path} />
          <h1 className="wp-title wp-title-xl">{page.h1}</h1>
          <p className="wp-intro">{page.intro}</p>
          <nav aria-label="Buchstaben" className="wp-letters">
            {letters.map((l) =>
              groups.has(l) ? (
                <a key={l} href={`#buchstabe-${l.toLowerCase()}`}>
                  {l}
                </a>
              ) : (
                <span key={l} aria-hidden>
                  {l}
                </span>
              )
            )}
          </nav>
          {[...groups.entries()].map(([letter, items]) => (
            <section key={letter} id={`buchstabe-${letter.toLowerCase()}`} aria-labelledby={`wp-letter-${letter}`} className="wp-letter-group">
              <h2 id={`wp-letter-${letter}`} className="wp-letter">
                {letter}
              </h2>
              <RowList rows={items.map((p) => ({ key: String(p.id), path: p.path, title: p.title, excerpt: p.description ?? p.excerpt }))} />
            </section>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function LegalPage({ page }: { page: WpLegal }) {
  return (
    <article className="wp-page">
      <Container>
        <div className="wp-column">
          <Crumbs items={[{ name: "Startseite", path: "/" }, { name: page.h1 }]} here={page.path} />
          <h1 className="wp-title">{page.h1}</h1>
          {page.lead.map((line) => (
            <p key={line} className="wp-intro">
              {line}
            </p>
          ))}
          <div className="wp-prose wp-prose-legal" dangerouslySetInnerHTML={{ __html: page.html }} />
        </div>
      </Container>
    </article>
  );
}
