"use client";

import { Container, Heading } from "@/components/system/primitives";
import { useCopy, useWords } from "@/i18n/client";

/*
  Über uns, Mission. 2026-12-26 (the client's mockup "Turn AI into real business results"): the heading and the mission
  sentence centred, then the three goals as three glowing glass cards side by side, each with a small screen on top
  (1 form, AI, CRM and a finished process; 2 leads, meetings and deals as bars; 3 the ROI growth curve), the goal's
  title, a short blue stroke and its tag. Static: no line drawn with the scroll, no flip, no cycling light (the client
  dislikes effects when a section is reached). Phones: the cards stack. The growth line with flipping cards it replaces
  is in git history.
*/

const WORDS = {
  de: {
    form: "Formular",
    input: "Eingang",
    ai: "KI",
    automation: "Automation",
    crm: "CRM",
    database: "Datenbank",
    done: "Prozess abgeschlossen",
    leads: "Leads",
    meetings: "Termine",
    deals: "Abschlüsse",
    leadsN: "1.240",
    roi: "+320% ROI",
    growth: "Wachstum: +142%",
  },
  en: {
    form: "Form",
    input: "Input",
    ai: "AI",
    automation: "Automation",
    crm: "CRM",
    database: "Database",
    done: "Process completed",
    leads: "Leads",
    meetings: "Meetings",
    deals: "Deals",
    leadsN: "1,240",
    roi: "+320% ROI",
    growth: "Growth: +142%",
  },
};

type Words = (typeof WORDS)["de"];

export function UberMission() {
  const { UU_MISSION } = useCopy().uberUns;
  const w = useWords(WORDS);

  return (
    <section id="mission" className="relative py-16 md:py-24">
      <Container>
        <div className="mx-auto max-w-[920px] text-center">
          <Heading title={UU_MISSION.title} accent={UU_MISSION.accent} className="mx-auto" />
          <p className="mx-auto mt-7 max-w-[720px] text-[18px] leading-[1.5] tracking-[-0.01em] text-pretty text-white/85 md:mt-8 md:text-[21px]">{UU_MISSION.lead}</p>
        </div>

        <h3 className="mx-auto mt-16 max-w-[720px] text-center text-[22px] leading-[1.2] font-medium tracking-[-0.02em] text-balance text-white/90 md:mt-20 md:text-[28px]">
          {UU_MISSION.goalsIntro}
        </h3>

        <ol role="list" className="mt-10 grid gap-6 md:mt-12 md:grid-cols-3 md:gap-5 lg:gap-7">
          {UU_MISSION.goals.map((goal, i) => (
            <li key={goal.title} className="uu-glow-card">
              <div className="uu-glow-screen">{i === 0 ? <FlowArt w={w} /> : i === 1 ? <FunnelArt w={w} /> : <GrowthArt w={w} />}</div>
              <div className="mt-auto px-2 pt-7 text-center">
                <h4 className="text-[21px] leading-[1.2] font-semibold tracking-[-0.015em] text-balance text-white lg:text-[24px]">{goal.title}</h4>
                <span aria-hidden className="mx-auto mt-4 block h-[3px] w-9 rounded-full bg-sky shadow-[0_0_12px_rgb(105_191_248/0.8)]" />
                <p className="mt-4 text-[15px] text-white/70 md:text-[16px]">{goal.tag}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function Box({ title, sub, hot = false }: { title: string; sub: string; hot?: boolean }) {
  return (
    <div className={hot ? "uu-glow-box uu-glow-box-hot" : "uu-glow-box"}>
      <span className={hot ? "block text-[18px] leading-none font-bold text-white md:text-[20px]" : "block text-[14px] leading-none font-semibold text-white md:text-[15px]"}>{title}</span>
      <span className="mt-1.5 block truncate text-[10.5px] text-white/70 md:text-[11px]">{sub}</span>
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="shrink-0 text-[15px] text-white/70">
      →
    </span>
  );
}

function FlowArt({ w }: { w: Words }) {
  return (
    <div aria-hidden className="flex flex-1 flex-col justify-center gap-5">
      <div className="flex items-center gap-1.5">
        <Box title={w.form} sub={w.input} />
        <Arrow />
        <Box title={w.ai} sub={w.automation} hot />
        <Arrow />
        <Box title={w.crm} sub={w.database} />
      </div>
      <div className="uu-glow-row flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <span className="block text-[12px] text-white/85">{w.done}</span>
          <span className="uu-glow-bar mt-2 block" style={{ width: "100%" }} />
        </div>
        <span className="rounded-lg border border-sky/40 bg-[#0b2a5c] px-2 py-1 text-[12px] font-semibold text-white">100%</span>
      </div>
    </div>
  );
}

function FunnelArt({ w }: { w: Words }) {
  const rows = [
    { label: w.leads, value: w.leadsN, fill: "88%" },
    { label: w.meetings, value: "486", fill: "64%" },
    { label: w.deals, value: "132", fill: "42%" },
  ];
  return (
    <div aria-hidden className="flex flex-1 flex-col justify-center gap-3">
      {rows.map((r) => (
        <div key={r.label} className="uu-glow-row">
          <div className="flex items-baseline justify-between">
            <span className="text-[12.5px] text-white/85">{r.label}</span>
            <span className="text-[15px] font-semibold text-white">{r.value}</span>
          </div>
          <span className="uu-glow-bar mt-1.5 block" style={{ width: r.fill }} />
        </div>
      ))}
    </div>
  );
}

function GrowthArt({ w }: { w: Words }) {
  return (
    <div aria-hidden className="flex flex-1 flex-col">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[19px] font-bold tracking-[-0.01em] text-white md:text-[21px]">{w.roi}</span>
        <span className="rounded-lg border border-white/25 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white">{w.growth}</span>
      </div>
      <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="mt-3 block h-[96px] w-full md:h-[104px]">
        <defs>
          <linearGradient id="uu-glow-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3aa8ff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#3aa8ff" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[75, 150, 225].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="120" stroke="rgb(255 255 255 / 0.12)" strokeDasharray="3 4" />
        ))}
        <line x1="0" y1="119" x2="300" y2="119" stroke="rgb(255 255 255 / 0.2)" />
        <path d="M0 102 C 70 98, 130 80, 190 54 S 270 14, 300 12 L300 120 L0 120 Z" fill="url(#uu-glow-area)" />
        <path d="M0 102 C 70 98, 130 80, 190 54 S 270 14, 300 12" fill="none" stroke="#7fd3ff" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 grid grid-cols-4 text-center text-[11px] text-white/75">
        <span>Q1</span>
        <span>Q2</span>
        <span>Q3</span>
        <span>Q4</span>
      </div>
    </div>
  );
}
