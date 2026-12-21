import type { CSSProperties } from "react";

/*
  The headline accent for phrases whose words animate one by one (2026-12-14: "the same color animation all over
  the page"). A gradient clipped to moving words can drop them in Chrome, so each word takes a solid colour from the
  page's accent gradient (#f1f1ee, #dcecff at 38%, #69bff8) at its place in the phrase, and carries the same light
  as every .accent (globals.css, bg-accent-glint), starting a little later word by word so it travels across.
*/

const STOPS: [number, [number, number, number]][] = [
  [0, [241, 241, 238]],
  [0.38, [220, 236, 255]],
  [1, [105, 191, 248]],
];

function colourAt(t: number) {
  const at = Math.min(1, Math.max(0, t));
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i];
    const [p0, c0] = STOPS[i - 1];
    if (at <= p1) {
      const k = (at - p0) / (p1 - p0);
      return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(" ")})`;
    }
  }
  return "rgb(105 191 248)";
}

const SHINE = "linear-gradient(100deg, rgb(255 255 255 / 0) 42%, rgb(255 255 255 / 0.9) 50%, rgb(255 255 255 / 0) 58%)";

/** The style of word `index` of an accent phrase of `count` words (`start`: when its light first passes, in s). */
export function accentWordStyle(index: number, count: number, start = 1.6): CSSProperties {
  const colour = colourAt(count <= 1 ? 1 : (index + 0.5) / count);
  return {
    color: "transparent",
    backgroundImage: `${SHINE}, linear-gradient(${colour}, ${colour})`,
    backgroundSize: "250% 100%, 100% 100%",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "var(--accent-glint) 0, 0 0",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    paddingBottom: "0.12em",
    marginBottom: "-0.12em",
    animation: `bg-accent-glint 6s ease-in-out ${(start + index * 0.18).toFixed(2)}s infinite`,
  };
}
