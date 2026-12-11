/*
  v11's one background: v1's PageBackground (one fixed ground for the whole page, sixteen thin flowing lines) in v2's
  light navy instead of v1's black (the client: "this navy blue background, can we use it for a full website?").
  Fixed behind the page inside .v11, so it covers v1's black ground underneath.

  2026-12-11 (more life in the ground, same colours): the navy ground and its sixteen lines stay, and on top of them
  - three soft glows in the brand blues (royal, royal-bright, sky) drift very slowly, like light moving in water;
  - four light pulses travel along some of the lines, one at a time, every few seconds;
  - the lines move a little slower than the page as it scrolls (where scroll-driven animations exist);
  - on a desktop mouse, a wide blue light follows the pointer and a fine dot grid shows only around it
    (--cx / --cy from CursorFx).
  With reduced motion, the ground stands still exactly as before (motion-fx.css gates every animation).
*/

// v1's sixteen gentle curves sweeping across the screen, like contour lines; deterministic.
const LINES = Array.from({ length: 16 }, (_, i) => {
  const y = -120 + i * 78;
  const bend = 140 + (i % 4) * 36;
  return `M -80 ${y} C 420 ${y + bend}, 980 ${y - bend * 0.6}, 1680 ${y + bend * 0.9}`;
});

// The lines a pulse travels along, with its own pace and start, so they never move in step.
const PULSES = [
  { line: 3, duration: 11, delay: 0 },
  { line: 7, duration: 14, delay: 4 },
  { line: 10, duration: 12, delay: 8 },
  { line: 13, duration: 16, delay: 2 },
];

export function V11Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 isolate overflow-hidden">
      <div className="v11-ground" />
      <div className="bg-aurora bg-aurora-a" />
      <div className="bg-aurora bg-aurora-b" />
      <div className="bg-aurora bg-aurora-c" />
      <div className="bg-cursor-light" />
      <div className="bg-lines absolute inset-0">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" fill="none">
          <g stroke="#69bff8" strokeOpacity="0.13" strokeWidth="1">
            {LINES.map((d, i) => (
              <path key={i} d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <g className="bg-pulses" stroke="#69bff8" strokeWidth="1.5" strokeLinecap="round">
            {PULSES.map((pulse) => (
              <path
                key={pulse.line}
                d={LINES[pulse.line]}
                pathLength={1000}
                vectorEffect="non-scaling-stroke"
                className="bg-pulse"
                style={{ animationDuration: `${pulse.duration}s`, animationDelay: `${pulse.delay}s` }}
              />
            ))}
          </g>
        </svg>
      </div>
      <div className="bg-grid" />
      <div className="v11-ground-grain" />
    </div>
  );
}
