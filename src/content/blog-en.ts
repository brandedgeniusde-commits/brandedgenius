import { markdownToHtml, translate, translateMaybe } from "./deepl";
import { blogPage, getPost, load, postPath, type ListItem, type SbPost } from "./supabase";

/*
  The blog in English (2026-12-22, the client): the same articles as the German blog, at /en/blog/<slug>/ (the German
  slug), translated by DeepL (content/deepl.ts). German stays the source: n8n publishes in German only, and each
  English page is read from the German row and translated, so the two never drift apart. The German reads keep their
  few-minute cache (content/supabase.ts); the translations are stored for good, so only a new or edited text costs
  DeepL characters.

  A failure (Supabase or DeepL) is the page's error state, as on the German blog, and is retried after 30 seconds.
*/

/** An article in English: the German row's fields translated, and its body as translated HTML. */
export type EnPost = Omit<SbPost, "body_markdown"> & { body_html: string };

const englishRow = async (item: ListItem): Promise<ListItem> => {
  const [title, excerpt] = await Promise.all([translate(item.title), translate(item.excerpt)]);
  return { ...item, path: `/en${item.path}`, title, excerpt };
};

/** One page of the English blog list: the German page's rows, translated. */
export async function blogPageEn(page: number) {
  "use cache";
  return load(async () => {
    const list = await blogPage(page);
    if (!list.ok) throw new Error("The blog list could not be read from Supabase.");
    return { ...list.data, items: await Promise.all(list.data.items.map(englishRow)) };
  });
}

/** Up to three of the newest articles in English, never the one being read. */
export async function recentPostsEn(exceptPath: string) {
  const list = await blogPageEn(1);
  return list.ok ? list.data.items.filter((item) => item.path !== exceptPath).slice(0, 3) : [];
}

/** One published article in English, or null when there is no German one. */
export async function getPostEn(slug: string) {
  "use cache";
  return load(async (): Promise<EnPost | null> => {
    const found = await getPost(slug);
    if (!found.ok) throw new Error(`The article ${slug} could not be read from Supabase.`);
    if (!found.data) return null;
    const { body_markdown, ...post } = found.data;
    const [title, excerpt, seo_title, seo_description, featured_image_alt, body_html] = await Promise.all([
      translate(post.title),
      translateMaybe(post.excerpt),
      translateMaybe(post.seo_title),
      translateMaybe(post.seo_description),
      translateMaybe(post.featured_image_alt),
      translate(markdownToHtml(body_markdown ?? ""), true),
    ]);
    return { ...post, title, excerpt, seo_title, seo_description, featured_image_alt, body_html };
  });
}

export const englishPostPath = (slug: string) => postPath(slug, true);
