"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/i18n/client";

/*
  2026-12-15 (the supervisor: the 3D icons looked "childish"): every card's 3D icon on its glowing stage gave way to a
  flat micro-UI wireframe, a small piece of interface that shows what the card is about (a workflow, a chat, a
  dashboard, a policy checklist). One style for the whole site: a glass panel with a 1px rim, slate fills, and only a
  few cyan and blue accents. Pure inline SVG (no WebGL, no images), so it is sharp at any size and costs nothing to
  run. The only motion is the hover: the panel's rim and its accents brighten (wire.css).

  The labels are numbers, acronyms and words German uses too (CRM, Live, DSGVO-free), so one drawing serves both
  languages; the few real words follow the page's language. Everything here is decoration: the card's own heading carries the meaning (aria-hidden).
*/

export type WireName =
  | "workflow"
  | "chat"
  | "dashboard"
  | "scale"
  | "hub"
  | "toggles"
  | "timeline"
  | "compare"
  | "team"
  | "monitor"
  | "disconnected"
  | "silos"
  | "manual"
  | "noplan"
  | "access"
  | "compliance"
  | "kpiEmpty"
  | "sprawl"
  | "policy"
  | "course"
  | "modules"
  | "funnel"
  | "gdpr"
  | "mail";

const C = {
  card: "#1e293b",
  edge: "rgb(148 163 184 / 0.2)",
  bar: "#334155",
  bar2: "#475569",
  mute: "#64748b",
  text: "#94a3b8",
  hi: "#cbd5e1",
  sky: "#38bdf8",
  blue: "#3b82f6",
};
const FONT = "ui-sans-serif, system-ui, sans-serif";

/* ---------- primitives (a 240 x 160 drawing) ---------- */

function Box({ x, y, w, h, r = 6, acc = false, dash = false }: { x: number; y: number; w: number; h: number; r?: number; acc?: boolean; dash?: boolean }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      fill={C.card}
      fillOpacity={0.72}
      stroke={acc ? C.sky : C.edge}
      strokeOpacity={acc ? 0.6 : 1}
      strokeDasharray={dash ? "3 3" : undefined}
      className={acc ? "wa" : undefined}
    />
  );
}
function Bar({ x, y, w, h = 4, c = C.bar, acc = false }: { x: number; y: number; w: number; h?: number; c?: string; acc?: boolean }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} className={acc ? "wa" : undefined} />;
}
function T({ x, y, children, size = 8, c = C.text, anchor = "start", weight = 500 }: { x: number; y: number; children: ReactNode; size?: number; c?: string; anchor?: "start" | "middle" | "end"; weight?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fill={c} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} letterSpacing="0.02em">
      {children}
    </text>
  );
}
function Dot({ cx, cy, r = 3, c = C.sky }: { cx: number; cy: number; r?: number; c?: string }) {
  return <circle cx={cx} cy={cy} r={r} fill={c} className={c === C.sky || c === C.blue ? "wa" : undefined} />;
}
function Pill({ x, y, w, label, acc = true }: { x: number; y: number; w: number; label: string; acc?: boolean }) {
  return (
    <g className={acc ? "wa" : undefined}>
      <rect x={x} y={y} width={w} height={13} rx={6.5} fill={acc ? C.sky : C.bar} fillOpacity={acc ? 0.14 : 0.7} stroke={acc ? C.sky : C.edge} strokeOpacity={acc ? 0.5 : 1} />
      <T x={x + w / 2} y={y + 9.2} size={7} c={acc ? C.sky : C.text} anchor="middle" weight={600}>
        {label}
      </T>
    </g>
  );
}
function Toggle({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g className={on ? "wa" : undefined}>
      <rect x={x} y={y} width={20} height={11} rx={5.5} fill={on ? C.blue : C.bar} />
      <circle cx={on ? x + 14.5 : x + 5.5} cy={y + 5.5} r={3.8} fill={on ? "#e0f2fe" : C.mute} />
    </g>
  );
}
function Check({ x, y, on, warn = false }: { x: number; y: number; on: boolean; warn?: boolean }) {
  if (warn)
    return (
      <g>
        <rect x={x} y={y} width={10} height={10} rx={2.5} fill="none" stroke={C.mute} strokeDasharray="2 2" />
        <T x={x + 5} y={y + 7.8} size={7.5} c={C.text} anchor="middle" weight={700}>
          ?
        </T>
      </g>
    );
  return on ? (
    <g className="wa">
      <rect x={x} y={y} width={10} height={10} rx={2.5} fill={C.blue} />
      <path d={`M${x + 2.6} ${y + 5.2} l1.8 1.8 l3.2 -3.6`} fill="none" stroke="#e0f2fe" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ) : (
    <rect x={x} y={y} width={10} height={10} rx={2.5} fill="none" stroke={C.bar2} />
  );
}
function Avatar({ cx, cy, r = 6 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.bar2} />
      <circle cx={cx} cy={cy - r * 0.22} r={r * 0.36} fill={C.mute} />
    </g>
  );
}
/** A connector with an arrowhead at its end; `dash` for a broken link. */
function Link({ d, end, acc = false, dash = false, head = true }: { d: string; end?: [number, number, number]; acc?: boolean; dash?: boolean; head?: boolean }) {
  const stroke = acc ? C.sky : C.mute;
  return (
    <g className={acc ? "wa" : undefined}>
      <path d={d} fill="none" stroke={stroke} strokeWidth={1.2} strokeDasharray={dash ? "3 3" : undefined} strokeLinecap="round" />
      {head && end ? (
        <path d="M-3.5 -3 L0 0 L-3.5 3" fill="none" stroke={stroke} strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${end[0]} ${end[1]}) rotate(${end[2]})`} />
      ) : null}
    </g>
  );
}
/** A panel's title row: a small square glyph, a label bar and an optional pill at the right. */
function Head({ x, y, w, pill, label }: { x: number; y: number; w: number; pill?: string; label?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={8} height={8} rx={2} fill={C.bar2} />
      {label ? (
        <T x={x + 13} y={y + 7} size={7.5} c={C.hi} weight={600}>
          {label}
        </T>
      ) : (
        <Bar x={x + 13} y={y + 2} w={46} />
      )}
      {pill ? <Pill x={x + w - 34} y={y - 2.5} w={34} label={pill} /> : null}
    </g>
  );
}
/** A small app tile with a glyph and a short label. */
function App({ x, y, label, acc = false, dash = false }: { x: number; y: number; label: string; acc?: boolean; dash?: boolean }) {
  return (
    <g>
      <Box x={x} y={y} w={50} h={30} acc={acc} dash={dash} />
      <rect x={x + 7} y={y + 9} width={12} height={12} rx={3} fill={acc ? C.blue : C.bar2} className={acc ? "wa" : undefined} />
      <T x={x + 24} y={y + 18} size={7.5} c={C.hi} weight={600}>
        {label}
      </T>
    </g>
  );
}

/* ---------- the drawings ---------- */

const DRAWINGS: Record<WireName, (de: boolean) => ReactNode> = {
  /** Automation: trigger, AI step and target, joined, the run marked live. */
  workflow: () => (
    <>
      <Box x={10} y={10} w={220} h={26} />
      <Head x={20} y={19} w={200} pill="Live" />
      <App x={10} y={62} label="Form" />
      <Box x={95} y={56} w={50} h={42} acc />
      <path d="M120 66 l2.2 5.2 5.2 2.2 -5.2 2.2 -2.2 5.2 -2.2 -5.2 -5.2 -2.2 5.2 -2.2z" fill={C.sky} className="wa" />
      <Bar x={106} y={88} w={28} h={3} c={C.bar2} />
      <App x={180} y={62} label="CRM" />
      <Link d="M60 77 H93" end={[93, 77, 0]} acc />
      <Link d="M145 77 H178" end={[178, 77, 0]} acc />
      <Box x={10} y={114} w={220} h={34} />
      <Check x={20} y={126} on />
      <Bar x={36} y={129} w={70} />
      <Bar x={170} y={129} w={48} c={C.bar2} />
    </>
  ),
  /** Fast replies: a request, the reply, and its response time. */
  chat: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} pill="0.8 s" />
      <line x1={10} y1={38} x2={230} y2={38} stroke={C.edge} />
      <Avatar cx={28} cy={60} />
      <rect x={40} y={50} width={110} height={22} rx={8} fill={C.bar} />
      <Bar x={48} y={56} w={80} c={C.bar2} />
      <Bar x={48} y={64} w={52} c={C.bar2} />
      <g className="wa">
        <rect x={86} y={82} width={124} height={30} rx={8} fill={C.blue} fillOpacity={0.22} stroke={C.sky} strokeOpacity={0.45} />
      </g>
      <Bar x={96} y={90} w={96} c={C.sky} acc />
      <Bar x={96} y={99} w={70} c={C.sky} acc />
      <Dot cx={218} cy={112} r={2.4} />
      <rect x={20} y={124} width={200} height={16} rx={8} fill="none" stroke={C.edge} />
      <Bar x={30} y={130} w={60} c={C.bar} />
      <circle cx={210} cy={132} r={5} fill={C.blue} className="wa" />
    </>
  ),
  /** Reporting: KPI tiles above a bar chart. */
  dashboard: () => (
    <>
      <Box x={10} y={10} w={68} h={38} />
      <T x={18} y={24} size={6.5}>
        KPI
      </T>
      <T x={18} y={40} size={12} c={C.hi} weight={600}>
        92%
      </T>
      <Box x={86} y={10} w={68} h={38} />
      <T x={94} y={24} size={6.5}>
        Leads
      </T>
      <T x={94} y={40} size={12} c={C.hi} weight={600}>
        +38
      </T>
      <Box x={162} y={10} w={68} h={38} acc />
      <T x={170} y={24} size={6.5}>
        ROI
      </T>
      <T x={170} y={40} size={12} c={C.sky} weight={600}>
        2.4×
      </T>
      <Box x={10} y={56} w={220} h={94} />
      {[30, 44, 38, 56, 50, 66, 74].map((h, i) => (
        <rect key={i} x={26 + i * 28} y={138 - h} width={14} height={h} rx={2} fill={i === 6 ? C.blue : C.bar2} className={i === 6 ? "wa" : undefined} />
      ))}
      <line x1={20} y1={138.5} x2={220} y2={138.5} stroke={C.edge} />
    </>
  ),
  /** Scaling: volume climbs, the team's effort stays flat. */
  scale: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} />
      {[48, 74, 100, 126].map((y) => (
        <line key={y} x1={22} y1={y} x2={218} y2={y} stroke={C.edge} strokeDasharray="2 4" />
      ))}
      <path d="M22 126 C60 122 80 110 110 96 S170 62 218 46 L218 134 L22 134 Z" fill={C.blue} fillOpacity={0.12} className="wa" />
      <path d="M22 126 C60 122 80 110 110 96 S170 62 218 46" fill="none" stroke={C.sky} strokeWidth={1.6} className="wa" />
      <path d="M22 112 H218" fill="none" stroke={C.mute} strokeWidth={1.3} strokeDasharray="4 3" />
      <Dot cx={218} cy={46} r={3} />
      <Dot cx={30} cy={142} r={2.4} />
      <Bar x={36} y={140} w={30} h={3.5} c={C.bar2} />
      <circle cx={84} cy={142} r={2.4} fill={C.mute} />
      <Bar x={90} y={140} w={30} h={3.5} c={C.bar2} />
    </>
  ),
  /** Integration: one hub joined to the tools the team already uses. */
  hub: () => (
    <>
      <App x={10} y={12} label="CRM" />
      <App x={180} y={12} label="Mail" />
      <App x={10} y={118} label="ERP" />
      <App x={180} y={118} label="Docs" />
      <Link d="M60 34 L100 66" acc head={false} />
      <Link d="M180 34 L140 66" acc head={false} />
      <Link d="M60 126 L100 96" acc head={false} />
      <Link d="M180 126 L140 96" acc head={false} />
      <Box x={95} y={58} w={50} h={46} r={10} acc />
      <circle cx={120} cy={81} r={11} fill="none" stroke={C.sky} strokeWidth={1.4} className="wa" />
      <Dot cx={120} cy={81} r={4} />
    </>
  ),
  /** Routine work running itself: tasks with their switch on. */
  toggles: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} pill="Auto" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <line x1={20} y1={42 + i * 27} x2={220} y2={42 + i * 27} stroke={C.edge} />
          <rect x={20} y={50 + i * 27} width={10} height={10} rx={2.5} fill={C.bar2} />
          <Bar x={38} y={51 + i * 27} w={[84, 64, 96, 72][i]} c={C.bar2} />
          <Bar x={38} y={58 + i * 27} w={[50, 40, 58, 44][i]} h={3} c={C.bar} />
          <Toggle x={196} y={49 + i * 27} on={i !== 3} />
        </g>
      ))}
    </>
  ),
  /** Time to value: phases on a timeline, the go-live marked. */
  timeline: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      {["M1", "M2", "M3", "M4", "M5", "M6"].map((m, i) => (
        <T key={m} x={58 + i * 30} y={26} size={6.5} anchor="middle">
          {m}
        </T>
      ))}
      <line x1={20} y1={34} x2={220} y2={34} stroke={C.edge} />
      {[
        [0, 44, 30],
        [1, 64, 50],
        [2, 104, 60],
        [3, 150, 64],
      ].map(([i, x, w]) => (
        <g key={i}>
          <Bar x={20} y={48 + i * 22} w={20} h={4} c={C.bar2} />
          <rect x={x} y={44 + i * 22} width={w} height={12} rx={4} fill={i === 2 ? C.blue : C.bar} fillOpacity={i === 2 ? 0.85 : 1} className={i === 2 ? "wa" : undefined} />
        </g>
      ))}
      <line x1={164} y1={38} x2={164} y2={140} stroke={C.sky} strokeDasharray="3 3" className="wa" />
      <Pill x={146} y={128} w={36} label="Live" />
    </>
  ),
  /** Less manual work: before and after, per step. */
  compare: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} pill="−60%" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Bar x={20} y={50 + i * 32} w={34} h={4} c={C.bar2} />
          <rect x={64} y={45 + i * 32} width={[140, 122, 150][i]} height={8} rx={3} fill={C.bar} />
          <rect x={64} y={56 + i * 32} width={[52, 46, 60][i]} height={8} rx={3} fill={C.blue} className="wa" />
        </g>
      ))}
    </>
  ),
  /** Every team up to speed: people, each at 100%. */
  team: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} pill="100%" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Avatar cx={28} cy={54 + i * 25} r={7} />
          <Bar x={42} y={50 + i * 25} w={[56, 44, 62, 50][i]} c={C.bar2} />
          <rect x={120} y={51 + i * 25} width={84} height={5} rx={2.5} fill={C.bar} />
          <rect x={120} y={51 + i * 25} width={84} height={5} rx={2.5} fill={C.blue} className="wa" />
          <Check x={210} y={48.5 + i * 25} on />
        </g>
      ))}
    </>
  ),
  /** Lasting: documented workflows, monitored after go-live. */
  monitor: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} pill="99.9%" />
      <g>
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={20 + i * 6.7} y={44} width={4.6} height={18} rx={1.5} fill={i === 17 ? C.bar2 : C.blue} fillOpacity={i === 17 ? 1 : 0.75} className="wa" />
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1={20} y1={76 + i * 24} x2={220} y2={76 + i * 24} stroke={C.edge} />
          <Dot cx={25} cy={88 + i * 24} r={3} />
          <Bar x={36} y={86 + i * 24} w={[78, 62, 88][i]} c={C.bar2} />
          <T x={220} y={90.5 + i * 24} size={7} anchor="end">
            {["v1.4", "v2.0", "v1.1"][i]}
          </T>
        </g>
      ))}
    </>
  ),
  /** Problem: tools that do not talk to each other. */
  disconnected: () => (
    <>
      <App x={14} y={16} label="CRM" dash />
      <App x={176} y={16} label="Mail" dash />
      <App x={14} y={114} label="Excel" dash />
      <App x={176} y={114} label="ERP" dash />
      <Link d="M64 31 H112" dash head={false} />
      <Link d="M128 31 H176" dash head={false} />
      <Link d="M39 46 V70" dash head={false} />
      <Link d="M39 90 V114" dash head={false} />
      <Link d="M201 46 V114" dash head={false} />
      <Link d="M64 129 H176" dash head={false} />
      {[
        [120, 31],
        [39, 80],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={7} fill="#0f172a" stroke={C.mute} />
          <path d={`M${x - 2.5} ${y - 2.5} l5 5 M${x + 2.5} ${y - 2.5} l-5 5`} stroke={C.text} strokeWidth={1.2} strokeLinecap="round" />
        </g>
      ))}
      <Box x={96} y={66} w={48} h={30} />
      <path d="M106 75 h8 l3 3 v9 h-11z" fill="none" stroke={C.mute} />
      <Bar x={122} y={77} w={14} h={3} c={C.bar2} />
      <Bar x={122} y={83} w={10} h={3} c={C.bar2} />
    </>
  ),
  /** Problem: data kept in separate systems. */
  silos: () => (
    <>
      {[24, 96, 168].map((x, i) => (
        <g key={x}>
          <ellipse cx={x + 24} cy={44} rx={24} ry={7} fill={C.bar2} />
          <path d={`M${x} 44 V112 A24 7 0 0 0 ${x + 48} 112 V44`} fill={C.card} fillOpacity={0.8} stroke={C.edge} />
          <ellipse cx={x + 24} cy={44} rx={24} ry={7} fill="none" stroke={C.edge} />
          <path d={`M${x} 67 A24 7 0 0 0 ${x + 48} 67 M${x} 90 A24 7 0 0 0 ${x + 48} 90`} fill="none" stroke={C.edge} />
          <T x={x + 24} y={140} size={7} anchor="middle">
            {["CRM", "ERP", "Excel"][i]}
          </T>
        </g>
      ))}
      <path d="M77 80 H91 M149 80 H163" stroke={C.mute} strokeDasharray="2 3" strokeLinecap="round" />
    </>
  ),
  /** Problem: typed in by hand, field by field. */
  manual: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Bar x={20} y={44 + i * 30} w={34} h={3.5} c={C.bar2} />
          <rect x={20} y={51 + i * 30} width={200} height={14} rx={4} fill="none" stroke={i === 2 ? C.text : C.edge} />
          {i < 2 ? <Bar x={28} y={56 + i * 30} w={[90, 62][i]} c={C.bar2} /> : <line x1={28} y1={114} x2={28} y2={122} stroke={C.hi} strokeWidth={1.2} />}
        </g>
      ))}
      <path d="M150 128 l0 14 3.6 -3.4 3 6 2.4 -1.2 -3 -5.8 5 -.4z" fill={C.hi} stroke="#0f172a" strokeWidth={0.8} />
      <rect x={176} y={128} width={44} height={14} rx={4} fill={C.bar} />
    </>
  ),
  /** Problem: no plan; ideas pile up without a priority. */
  noplan: () => (
    <>
      {[10, 86, 162].map((x, c) => (
        <g key={x}>
          <Box x={x} y={10} w={68} h={140} />
          <Bar x={x + 8} y={20} w={30} h={4} c={C.bar2} />
          <T x={x + 60} y={25} size={7} anchor="end">
            {["?", "?", "0"][c]}
          </T>
        </g>
      ))}
      {[
        [18, 34],
        [18, 66],
        [18, 98],
        [94, 34],
        [94, 66],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={52} height={26} rx={4} fill={C.bar} stroke={C.edge} />
          <Bar x={x + 6} y={y + 7} w={[34, 26, 38, 30, 22][i]} c={C.bar2} />
          <Bar x={x + 6} y={y + 15} w={18} h={3} c={C.mute} />
        </g>
      ))}
      <rect x={170} y={34} width={52} height={26} rx={4} fill="none" stroke={C.mute} strokeDasharray="3 3" />
    </>
  ),
  /** Unsure team: which tools are allowed? Nobody knows. */
  access: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} />
      {["ChatGPT", "Copilot", "Gemini", "Claude"].map((tool, i) => (
        <g key={tool}>
          <line x1={20} y1={40 + i * 26} x2={220} y2={40 + i * 26} stroke={C.edge} />
          <rect x={20} y={48 + i * 26} width={10} height={10} rx={2.5} fill={C.bar2} />
          <T x={38} y={56 + i * 26} size={7.5} c={C.hi}>
            {tool}
          </T>
          <rect x={158} y={47 + i * 26} width={50} height={13} rx={6.5} fill="none" stroke={C.mute} strokeDasharray="2.5 2.5" />
          <T x={183} y={56.2 + i * 26} size={7} anchor="middle" weight={700}>
            ?
          </T>
        </g>
      ))}
    </>
  ),
  /** Data protection checked too late: the review still open at the end. */
  compliance: (de) => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} label="Go-live" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Check x={20} y={44 + i * 22} on={i < 3} warn={i === 3} />
          <Bar x={38} y={47 + i * 22} w={[90, 70, 104, 0][i]} c={C.bar2} />
          {i === 3 ? (
            <T x={38} y={52 + i * 22} size={7.5} c={C.hi} weight={600}>
              {de ? "DSGVO" : "GDPR"}
            </T>
          ) : null}
        </g>
      ))}
      <rect x={20} y={130} width={200} height={6} rx={3} fill={C.bar} />
      <rect x={20} y={130} width={150} height={6} rx={3} fill={C.blue} className="wa" />
      <line x1={170} y1={124} x2={170} y2={142} stroke={C.hi} strokeWidth={1.5} />
    </>
  ),
  /** Value never measured: the KPIs stay blank. */
  kpiEmpty: () => (
    <>
      {[10, 86, 162].map((x) => (
        <g key={x}>
          <Box x={x} y={10} w={68} h={38} />
          <Bar x={x + 8} y={19} w={28} h={3.5} c={C.bar2} />
          <T x={x + 8} y={40} size={12} c={C.mute} weight={600}>
            —
          </T>
        </g>
      ))}
      <Box x={10} y={56} w={220} h={94} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={26 + i * 28} y={78} width={14} height={60} rx={2} fill="none" stroke={C.bar2} strokeDasharray="2 3" />
      ))}
      <line x1={20} y1={138.5} x2={220} y2={138.5} stroke={C.edge} />
    </>
  ),
  /** Tool chaos: many apps, none in a process. */
  sprawl: () => (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = 14 + col * 56 + (row % 2) * 8;
        const y = 14 + row * 46 + (col % 2) * 6;
        return (
          <g key={i}>
            <rect x={x} y={y} width={40} height={34} rx={7} fill={C.card} fillOpacity={0.72} stroke={C.edge} strokeDasharray={i % 3 === 0 ? "3 3" : undefined} />
            <rect x={x + 13} y={y + 7} width={14} height={14} rx={4} fill={i % 5 === 0 ? C.mute : C.bar2} />
            <Bar x={x + 10} y={y + 26} w={20} h={3} c={C.bar} />
          </g>
        );
      })}
    </>
  ),
  /** Missing guidelines: the policy exists, its rules are blank. */
  policy: () => (
    <>
      <Box x={44} y={8} w={152} h={144} />
      <rect x={58} y={20} width={16} height={18} rx={3} fill="none" stroke={C.sky} className="wa" />
      <path d="M62 27 h8 M62 31 h6" stroke={C.sky} strokeLinecap="round" className="wa" />
      <Bar x={82} y={24} w={70} h={4.5} c={C.bar2} />
      <Bar x={82} y={33} w={44} h={3} c={C.bar} />
      <line x1={58} y1={48} x2={182} y2={48} stroke={C.edge} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <Check x={58} y={58 + i * 22} on={i === 0} />
          {i === 0 ? <Bar x={76} y={61 + i * 22} w={80} c={C.bar2} /> : <rect x={76} y={60 + i * 22} width={[92, 76, 100][i - 1]} height={6} rx={3} fill="none" stroke={C.bar2} strokeDasharray="3 3" />}
        </g>
      ))}
    </>
  ),
  /** Too little practice: theory done, practice barely started. */
  course: (de) => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} />
      {[
        [de ? "Theorie" : "Theory", 200, true],
        [de ? "Praxis" : "Practice", 26, false],
      ].map(([label, w, done], i) => (
        <g key={String(label)}>
          <T x={20} y={60 + i * 44} size={7.5} c={C.hi} weight={600}>
            {label}
          </T>
          <T x={220} y={60 + i * 44} size={7} anchor="end">
            {done ? "100%" : "12%"}
          </T>
          <rect x={20} y={67 + i * 44} width={200} height={7} rx={3.5} fill={C.bar} />
          <rect x={20} y={67 + i * 44} width={Number(w)} height={7} rx={3.5} fill={done ? C.bar2 : C.blue} className={done ? undefined : "wa"} />
        </g>
      ))}
    </>
  ),
  /** The academy: a course of modules, the first ones done. */
  modules: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <Head x={20} y={20} w={200} pill="4/6" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={20} y={42 + i * 26} width={200} height={20} rx={5} fill={i === 2 ? C.blue : C.bar} fillOpacity={i === 2 ? 0.16 : 0.55} stroke={i === 2 ? C.sky : "none"} strokeOpacity={0.45} className={i === 2 ? "wa" : undefined} />
          <T x={30} y={55 + i * 26} size={7} c={C.text} weight={600}>
            {`0${i + 1}`}
          </T>
          <Bar x={48} y={50 + i * 26} w={[90, 72, 100, 64][i]} c={C.bar2} />
          {i < 2 ? <Check x={202} y={47 + i * 26} on /> : <circle cx={207} cy={52 + i * 26} r={4.5} fill="none" stroke={i === 2 ? C.sky : C.bar2} className={i === 2 ? "wa" : undefined} />}
        </g>
      ))}
    </>
  ),
  /** Marketing and sales: a funnel, step by step. */
  funnel: () => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      {[
        [200, "1.240"],
        [150, "486"],
        [100, "132"],
        [56, "41"],
      ].map(([w, n], i) => (
        <g key={i}>
          <rect x={20} y={24 + i * 30} width={Number(w)} height={20} rx={4} fill={i === 3 ? C.blue : C.bar} fillOpacity={i === 3 ? 0.9 : 0.6 + i * 0.1} className={i === 3 ? "wa" : undefined} />
          <T x={28} y={37 + i * 30} size={7.5} c={C.hi} weight={600}>
            {String(n)}
          </T>
        </g>
      ))}
    </>
  ),
  /** Trust: data protection checked and confirmed. */
  gdpr: (de) => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      <path d="M38 24 l14 5 v10 c0 8 -6 13 -14 16 c-8 -3 -14 -8 -14 -16 v-10z" fill={C.blue} fillOpacity={0.18} stroke={C.sky} strokeOpacity={0.7} className="wa" />
      <path d="M32 39 l4 4 l8 -8" fill="none" stroke={C.sky} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="wa" />
      <T x={62} y={36} size={8} c={C.hi} weight={600}>
        {de ? "DSGVO" : "GDPR"}
      </T>
      <Bar x={62} y={42} w={60} h={3} c={C.bar2} />
      <Pill x={180} y={28} w={40} label="OK" />
      {["EU", "SSL", de ? "AVV" : "DPA"].map((label, i) => (
        <g key={label}>
          <line x1={20} y1={68 + i * 26} x2={220} y2={68 + i * 26} stroke={C.edge} />
          <Check x={20} y={77 + i * 26} on />
          <T x={38} y={85 + i * 26} size={7.5} c={C.hi}>
            {label}
          </T>
          <Bar x={70} y={80 + i * 26} w={[70, 56, 80][i]} c={C.bar2} />
        </g>
      ))}
    </>
  ),
  /** Contact by email: a message being written. */
  mail: (de) => (
    <>
      <Box x={10} y={10} w={220} h={140} />
      {(de ? ["An", "Betr."] : ["To", "Re"]).map((label, i) => (
        <g key={label}>
          <T x={20} y={30 + i * 20} size={7}>
            {label}
          </T>
          <Bar x={42} y={26 + i * 20} w={[96, 120][i]} c={C.bar2} />
          <line x1={20} y1={38 + i * 20} x2={220} y2={38 + i * 20} stroke={C.edge} />
        </g>
      ))}
      <Bar x={20} y={70} w={180} c={C.bar} />
      <Bar x={20} y={80} w={160} c={C.bar} />
      <Bar x={20} y={90} w={120} c={C.bar} />
      <rect x={156} y={122} width={64} height={18} rx={6} fill={C.blue} className="wa" />
      <path d="M182 126 l12 5 -12 5 2 -5z" fill="#e0f2fe" />
    </>
  ),
};

/**
 * A micro-UI wireframe in its glass panel. `on` brightens its rim and accents (the card is lit or hovered); hovering
 * the panel or its `.group` card does the same. `bare` draws it without the panel, for a slot that is a panel already.
 */
export function Wire({ name, on = false, bare = false, className = "" }: { name: WireName; on?: boolean; bare?: boolean; className?: string }) {
  const de = useLocale() === "de";
  return (
    <div aria-hidden className={`wire ${bare ? "wire-bare" : ""} ${className}`} data-on={on || undefined}>
      {/* The margin is part of the viewBox (a padding in % would follow the parent's width, not the panel's). */}
      <svg viewBox="-12 -8 264 176" className="block h-full w-full" preserveAspectRatio="xMidYMid meet">
        {DRAWINGS[name](de)}
      </svg>
    </div>
  );
}
