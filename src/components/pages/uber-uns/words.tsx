import { Fragment } from "react";

/*
  Über uns (2026-12-14): a line of the client's words rising word by word out of its own mask, each a beat after the
  last (CSS only, uber-uns.css .uu-w, so it runs before any script; reduced motion: the words stand in place).
  The spaces sit between the word boxes, so the line wraps and reads as plain text.
*/
export function Words({ text, start = 0, step = 0.07, accent = false }: { text: string; start?: number; step?: number; accent?: boolean }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          {i ? " " : null}
          <span className="uu-w">
            <span className={accent ? "accent" : undefined} style={{ animationDelay: `${(start + i * step).toFixed(2)}s` }}>
              {w}
            </span>
          </span>
        </Fragment>
      ))}
    </>
  );
}
