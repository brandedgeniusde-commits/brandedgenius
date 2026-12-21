"use client";

import { ChartColumn, Check, Database, FileText, Handshake, CalendarDays, Settings, Sparkles, Star, TrendingUp, Users } from "lucide-react";
import { useWords } from "@/i18n/client";

/*
  Über uns, Mission, 2026-12-19 (the client sent a mockup: "replace the old graph images with the attached similar
  section images"): each goal's picture is a small product screen in place of the flat wireframe:
  1 an automation flow (form, AI, CRM, approved), 2 the sales funnel as bars (leads, meetings, deals, closed),
  3 a growth curve with ROI. Drawn as SVG (sharp at any size, labels by language), static: no animation of its own.
*/

const WORDS = {
  de: {
    automation: "Automatisierung",
    live: "Live",
    form: "Formular",
    input: "Eingang",
    ai: "Automatisierung / KI",
    crm: "CRM",
    database: "Datenbank",
    approved: "Freigegeben",
    done: "Aufgabe erledigt",
    leads: "Leads",
    meetings: "Termine",
    deals: "Angebote",
    closed: "Abschlüsse",
    roi: "+320% ROI",
    growth: "Wachstum: +142%",
    revenue: "Umsatzwachstum",
    scaled: "Skalierte Abläufe",
  },
  en: {
    automation: "Automation",
    live: "Live",
    form: "Form",
    input: "Input",
    ai: "Automation / AI",
    crm: "CRM",
    database: "Database",
    approved: "Approved",
    done: "Task completed",
    leads: "Leads",
    meetings: "Meetings",
    deals: "Deals",
    closed: "Closed",
    roi: "+320% ROI",
    growth: "Growth: +142%",
    revenue: "Revenue growth",
    scaled: "Scaled operations",
  },
};
type Words = (typeof WORDS)["en"];

const SKY = "#69bff8";
const INK = "#e8f0fc";
const BOX = "#12233f";
const EDGE = "rgb(255 255 255 / 0.12)";
const FONT = { fontFamily: "inherit" } as const;

export function GoalArt({ index, className }: { index: number; className?: string }) {
  const w = useWords(WORDS);
  const Art = [FlowArt, FunnelArt, GrowthArt][index % 3];
  return (
    <svg viewBox="0 0 360 230" className={className} style={FONT} aria-hidden>
      <defs>
        <filter id={`uu-art-glow-${index}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <rect x="6" y="6" width="348" height="218" rx="16" fill="#0a1830" stroke={EDGE} />
      <Art w={w} glow={`url(#uu-art-glow-${index})`} />
    </svg>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const down = x1 === x2;
  const head = down ? `M${x2 - 4} ${y2 - 5} L${x2} ${y2} L${x2 + 4} ${y2 - 5}` : `M${x2 - 5} ${y2 - 4} L${x2} ${y2} L${x2 - 5} ${y2 + 4}`;
  return (
    <g stroke={SKY} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <path d={head} />
    </g>
  );
}

/** 1: form → automation/AI → CRM, approved. */
function FlowArt({ w, glow }: { w: Words; glow: string }) {
  return (
    <g>
      <rect x="28" y="22" width="304" height="34" rx="9" fill={BOX} stroke={EDGE} />
      <Settings x={40} y={31} width={16} height={16} color={INK} strokeWidth={1.6} />
      <text x="64" y="43.5" fontSize="12" fill={INK} fontWeight={500}>{w.automation}</text>
      <rect x="276" y="30" width="46" height="18" rx="9" fill="rgb(52 211 153 / 0.12)" stroke="#34d399" strokeOpacity="0.6" />
      <circle cx="287" cy="39" r="3" fill="#34d399" />
      <text x="294" y="42.5" fontSize="10" fill="#86efac">{w.live}</text>

      <Arrow x1={180} y1={56} x2={180} y2={77} />

      <rect x="28" y="86" width="74" height="40" rx="9" fill={BOX} stroke={EDGE} />
      <FileText x={36} y={95} width={14} height={14} color={INK} strokeWidth={1.6} />
      <text x="54" y="103" fontSize="11" fill={INK} fontWeight={500}>{w.form}</text>
      <text x="54" y="116" fontSize="8.5" fill="rgb(255 255 255 / 0.5)">{w.input}</text>
      <Arrow x1={102} y1={106} x2={134} y2={106} />

      <rect x="138" y="80" width="84" height="54" rx="11" fill={SKY} opacity="0.35" filter={glow} />
      <rect x="138" y="80" width="84" height="54" rx="11" fill="#11305f" stroke={SKY} strokeWidth="1.4" />
      <Sparkles x={168} y={86} width={24} height={24} color="#a8e0ff" strokeWidth={1.6} />
      <text x="180" y="125" fontSize="8.5" fill="rgb(255 255 255 / 0.75)" textAnchor="middle">{w.ai}</text>
      <Arrow x1={222} y1={106} x2={254} y2={106} />

      <rect x="258" y="86" width="74" height="40" rx="9" fill={BOX} stroke={EDGE} />
      <Database x={266} y={95} width={14} height={14} color={INK} strokeWidth={1.6} />
      <text x="284" y="103" fontSize="11" fill={INK} fontWeight={500}>{w.crm}</text>
      <text x="284" y="116" fontSize="8.5" fill="rgb(255 255 255 / 0.5)">{w.database}</text>

      <line x1="180" y1="134" x2="180" y2="158" stroke={SKY} strokeWidth="1.4" />

      <rect x="28" y="158" width="304" height="46" rx="9" fill={BOX} stroke={EDGE} />
      <rect x="40" y="173" width="16" height="16" rx="3.5" fill="#2f7ff0" />
      <Check x={42} y={175} width={12} height={12} color="#fff" strokeWidth={3} />
      <text x="66" y="179" fontSize="11.5" fill={INK} fontWeight={500}>{w.approved}</text>
      <text x="66" y="193" fontSize="8.5" fill="rgb(255 255 255 / 0.5)">{w.done}</text>
      {[268, 291, 314].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={181} r="9" fill="#11305f" stroke={SKY} strokeOpacity="0.55" />
          <Check x={cx - 5} y={176} width={10} height={10} color="#a8e0ff" strokeWidth={2.6} />
        </g>
      ))}
    </g>
  );
}

/** 2: the sales funnel as bars, the closed deals highlighted. */
function FunnelArt({ w, glow }: { w: Words; glow: string }) {
  const rows = [
    { Icon: Users, label: w.leads, value: "1,240", width: 300 },
    { Icon: CalendarDays, label: w.meetings, value: "486", width: 212 },
    { Icon: Handshake, label: w.deals, value: "132", width: 150 },
  ];
  return (
    <g>
      <defs>
        <linearGradient id="uu-art-bar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#245b8f" />
          <stop offset="100%" stopColor="#2f9c9e" />
        </linearGradient>
      </defs>
      {rows.map(({ Icon, label, value, width }, i) => {
        const y = 26 + i * 44;
        return (
          <g key={label}>
            <rect x="28" y={y} width={width} height="32" rx="7" fill="url(#uu-art-bar)" stroke="rgb(255 255 255 / 0.1)" />
            <Icon x={40} y={y + 9} width={14} height={14} color={INK} strokeWidth={1.7} />
            <text x="62" y={y + 20.5} fontSize="11.5" fill="rgb(255 255 255 / 0.82)">
              {label}: <tspan fill="#fff" fontWeight={600}>{value}</tspan>
            </text>
          </g>
        );
      })}
      <rect x="28" y="158" width="80" height="32" rx="7" fill="#2563eb" />
      <ChartColumn x={40} y={167} width={14} height={14} color="#fff" strokeWidth={1.8} />
      <text x="62" y="178.5" fontSize="11.5" fill="#fff" fontWeight={600}>41</text>
      <rect x="116" y="158" width="170" height="32" rx="7" fill="#5eead4" opacity="0.25" filter={glow} />
      <rect x="116" y="158" width="170" height="32" rx="7" fill="#0d2b3b" stroke="#5eead4" strokeWidth="1.3" />
      <Star x={127} y={167} width={14} height={14} color="#fbbf24" fill="#fbbf24" strokeWidth={1.4} />
      <text x="148" y="178.5" fontSize="11.5" fill="rgb(255 255 255 / 0.85)">
        {w.closed}: <tspan fill="#fff" fontWeight={600}>41</tspan> <tspan fill="#5eead4">(+24%)</tspan>
      </text>
    </g>
  );
}

/** 3: a growth curve rising to its peak, the ROI above it. */
function GrowthArt({ w, glow }: { w: Words; glow: string }) {
  const curve = "M40 172 C 110 170, 160 156, 205 128 S 285 74, 328 60";
  return (
    <g>
      <defs>
        <linearGradient id="uu-art-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5eead4" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <TrendingUp x={28} y={24} width={15} height={15} color="#5eead4" strokeWidth={2} />
      <text x="49" y="36" fontSize="12" fill={INK} fontWeight={600}>{w.roi}</text>
      <rect x="228" y="20" width="104" height="24" rx="6" fill={BOX} stroke="rgb(255 255 255 / 0.22)" />
      <text x="280" y="35.5" fontSize="10.5" fill="#fff" fontWeight={500} textAnchor="middle">{w.growth}</text>

      {[82, 106, 130].map((y) => (
        <line key={y} x1="40" y1={y} x2="332" y2={y} stroke="rgb(255 255 255 / 0.1)" strokeDasharray="3 4" />
      ))}
      <line x1="40" y1="154" x2="332" y2="154" stroke="rgb(255 255 255 / 0.3)" strokeDasharray="5 4" />
      <line x1="40" y1="58" x2="40" y2="178" stroke="rgb(255 255 255 / 0.18)" />
      <line x1="40" y1="178" x2="332" y2="178" stroke="rgb(255 255 255 / 0.18)" />

      <path d={`${curve} L328 178 L40 178 Z`} fill="url(#uu-art-area)" />
      <path d={curve} fill="none" stroke="#5eead4" strokeWidth="5" opacity="0.35" filter={glow} />
      <path d={curve} fill="none" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="328" cy="60" r="7" fill="#5eead4" opacity="0.35" />
      <circle cx="328" cy="60" r="3.8" fill="#5eead4" />

      <rect x="226" y="140" width="104" height="34" rx="6" fill="#102038" stroke="rgb(255 255 255 / 0.16)" />
      <TrendingUp x={233} y={146} width={9} height={9} color="#5eead4" strokeWidth={2.2} />
      <text x="246" y="154" fontSize="8" fill="rgb(255 255 255 / 0.8)">{w.revenue}</text>
      <ChartColumn x={233} y={159} width={9} height={9} color="#5eead4" strokeWidth={2.2} />
      <text x="246" y="167" fontSize="8" fill="rgb(255 255 255 / 0.8)">{w.scaled}</text>

      {["Q1", "Q2", "Q3", "Q4"].map((q, i) => (
        <text key={q} x={62 + i * 76} y="196" fontSize="8.5" fill="rgb(255 255 255 / 0.45)" textAnchor="middle">
          {q}
        </text>
      ))}
    </g>
  );
}
