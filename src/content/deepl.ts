import { toHtml } from "hast-util-to-html";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/*
  The blog in English (2026-12-22, the client): the German articles n8n publishes to Supabase, machine translated
  with DeepL (API Free, DEEPL_API_KEY in .env.local and in the Vercel environment). Server only: the key never
  reaches the browser.

  Each text goes to DeepL once. Every request is a fetch with cache "force-cache": Next.js keeps the answer in its
  data cache, which lasts across builds and deployments (on Vercel, and in .next/cache locally), keyed on the request
  body. So a text is translated the first time it is needed, an unchanged text is never sent again, and an article
  that is edited in German is translated anew (its text, and so the key, changed). Each text is its own request, so the
  list and the article share the translation of a title. Only a successful answer is stored; a failure is retried on
  the next render.
*/

const KEY = process.env.DEEPL_API_KEY;
// Free keys end in ":fx" and use their own host.
const ENDPOINT = KEY?.endsWith(":fx") ? "https://api-free.deepl.com/v2/translate" : "https://api.deepl.com/v2/translate";
/** The site's English is American (content/en: "optimized"). */
const TARGET = "EN-US";

/** One text, German to English; `html` keeps the markup (tags are left as they are, only the text is translated). */
export async function translate(text: string, html = false): Promise<string> {
  if (!text.trim()) return text;
  if (!KEY) throw new Error("DeepL is not configured: set DEEPL_API_KEY (.env.local, or the Vercel environment).");
  const body = JSON.stringify({
    text: [text],
    source_lang: "DE",
    target_lang: TARGET,
    preserve_formatting: true,
    ...(html ? { tag_handling: "html" } : {}),
  });
  // A few tries when DeepL asks to slow down (429) or is briefly busy (5xx); anything else fails at once.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `DeepL-Auth-Key ${KEY}`, "Content-Type": "application/json" },
      body,
      cache: "force-cache",
    });
    if (res.ok) return ((await res.json()) as { translations: { text: string }[] }).translations[0].text;
    if (attempt < 3 && (res.status === 429 || res.status >= 500)) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
      continue;
    }
    throw new Error(`DeepL: ${res.status} ${await res.text()}`);
  }
}

/** Translates an optional text: null and empty stay as they are. */
export const translateMaybe = async (text: string | null) => (text ? translate(text) : text);

/*
  An article's Markdown, as HTML for DeepL: the same parse the German page uses (GFM, raw HTML in the text dropped),
  so the English article has the same headings, lists, tables and links. DeepL translates the text between the tags
  and keeps the tags; components/pages/wp/markdown.tsx turns the answer back into the page, after sanitizing it.
*/
export function markdownToHtml(markdown: string) {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);
  return toHtml(processor.runSync(processor.parse(markdown)));
}
