import Markdown from "react-markdown";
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
