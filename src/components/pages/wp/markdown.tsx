import Markdown from "react-markdown";
import { fromHtml } from "hast-util-from-html";
import { sanitize } from "hast-util-sanitize";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import remarkGfm from "remark-gfm";

/*
  Text written in Markdown (the Supabase articles' and city pages' bodies), in the site's article type (.wp-prose).
  Safe by default: raw HTML in the text is dropped (skipHtml), and react-markdown removes javascript: and other unsafe
  link targets. A "#" heading becomes an h2, so the page keeps its one h1; tables scroll in the frame the WordPress
  articles use.
*/
export function MarkdownBody({ text, className = "wp-prose" }: { text: string; className?: string }) {
  return (
    <div className={className}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: "h2",
          table: ({ children }) => (
            <div className="table-scroll">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

/*
  An English article's body (2026-12-22): the German Markdown as HTML, translated by DeepL (content/deepl.ts). The
  answer is parsed and sanitized (GitHub's schema: no scripts, styles or event handlers, only safe link targets)
  before it is rendered, with the same h1-to-h2 and table frame as the German body.
*/
export function TranslatedBody({ html, className = "wp-prose" }: { html: string; className?: string }) {
  const tree = sanitize(fromHtml(html, { fragment: true }));
  return (
    <div className={className}>
      {toJsxRuntime(tree, {
        Fragment,
        jsx,
        jsxs,
        components: {
          h1: "h2",
          table: ({ children }) => (
            <div className="table-scroll">
              <table>{children}</table>
            </div>
          ),
        },
      })}
    </div>
  );
}
