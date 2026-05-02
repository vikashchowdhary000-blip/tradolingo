import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, AlertTriangle, AlertCircle, Info, ChevronDown, ChevronUp, Filter } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Impact   = "high" | "medium" | "low";
type Currency = "USD" | "EUR" | "GBP" | "JPY" | "CAD" | "AUD" | "NZD" | "CHF" | "XAU";

interface CalEvent {
  id:           string;
  time:         Date;
  currency:     Currency;
  name:         string;
  impact:       Impact;
  forecast:     string;
  previous:     string;
  actual?:      string;
  description:  string;
  affectedPairs: string[];
}

// ─── Generate calendar events around current date (May 2026) ─────────────────
function makeDate(year: number, month: number, day: number, hour = 12, min = 30): Date {
  const d = new Date(Date.UTC(year, month - 1, day, hour, min, 0));
  return d;
}

const EVENTS: CalEvent[] = [
  {
    id: "fomc-may", time: makeDate(2026, 5, 7, 18, 0), currency: "USD",
    name: "FOMC Rate Decision", impact: "high", forecast: "5.25–5.50%", previous: "5.25–5.50%",
    description: "Federal Open Market Committee interest rate decision. Markets pricing 8% chance of cut. Key driver for USD and gold.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/JPY","XAU/USD","BTC/USD"],
  },
  {
    id: "boe-may", time: makeDate(2026, 5, 8, 12, 0), currency: "GBP",
    name: "BOE Rate Decision", impact: "high", forecast: "5.00%", previous: "5.25%",
    description: "Bank of England Monetary Policy Committee decision. Majority of analysts expect first 25bp cut since 2020.",
    affectedPairs: ["GBP/USD","EUR/GBP","GBP/JPY"],
  },
  {
    id: "us-cpi-apr", time: makeDate(2026, 5, 13, 12, 30), currency: "USD",
    name: "US CPI (YoY)", impact: "high", forecast: "3.3%", previous: "3.5%",
    description: "Consumer Price Index year-over-year. The most watched inflation gauge for the Fed. A miss either direction moves all USD pairs sharply.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/JPY","XAU/USD","BTC/USD"],
  },
  {
    id: "us-cpi-core-apr", time: makeDate(2026, 5, 13, 12, 30), currency: "USD",
    name: "US Core CPI (YoY)", impact: "high", forecast: "3.6%", previous: "3.8%",
    description: "Core CPI strips out food and energy. Fed's preferred measure for underlying inflation trends.",
    affectedPairs: ["EUR/USD","USD/JPY","XAU/USD"],
  },
  {
    id: "ecb-may", time: makeDate(2026, 5, 22, 12, 15), currency: "EUR",
    name: "ECB Rate Decision", impact: "high", forecast: "4.25%", previous: "4.50%",
    description: "European Central Bank policy announcement. Markets fully pricing a 25bp cut after April's dovish signals.",
    affectedPairs: ["EUR/USD","EUR/GBP","EUR/JPY"],
  },
  {
    id: "uk-cpi-apr", time: makeDate(2026, 5, 14, 6, 0), currency: "GBP",
    name: "UK CPI (YoY)", impact: "high", forecast: "3.1%", previous: "3.2%",
    description: "UK inflation data. A downside surprise accelerates BOE rate cut timeline, weighing on sterling.",
    affectedPairs: ["GBP/USD","EUR/GBP","GBP/JPY"],
  },
  {
    id: "us-retail-apr", time: makeDate(2026, 5, 15, 12, 30), currency: "USD",
    name: "US Retail Sales (MoM)", impact: "medium", forecast: "0.3%", previous: "0.7%",
    description: "Monthly retail sales reflect consumer spending health. Strong print supports USD, weak print raises recession fears.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/CAD"],
  },
  {
    id: "boj-may", time: makeDate(2026, 5, 19, 3, 0), currency: "JPY",
    name: "BOJ Rate Decision", impact: "high", forecast: "0.10%", previous: "0.10%",
    description: "Bank of Japan policy meeting. Any hint of rate hike acceleration would drive sharp JPY appreciation and unwind of carry trades.",
    affectedPairs: ["USD/JPY","EUR/JPY","GBP/JPY"],
  },
  {
    id: "us-pmi-may", time: makeDate(2026, 5, 22, 13, 45), currency: "USD",
    name: "S&P Global Manufacturing PMI", impact: "medium", forecast: "50.4", previous: "50.0",
    description: "Flash PMI for the US manufacturing sector. Readings above 50 signal expansion.",
    affectedPairs: ["EUR/USD","USD/JPY","USD/CAD"],
  },
  {
    id: "us-gdp-q1", time: makeDate(2026, 5, 29, 12, 30), currency: "USD",
    name: "US GDP (QoQ, Advance)", impact: "high", forecast: "1.8%", previous: "3.4%",
    description: "Advance estimate of Q1 2026 GDP growth. Sharp deceleration expected after Q4's strong print — a miss could spark recession fears.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/JPY","XAU/USD"],
  },
  {
    id: "us-pce-apr", time: makeDate(2026, 5, 30, 12, 30), currency: "USD",
    name: "US PCE Price Index (YoY)", impact: "high", forecast: "2.7%", previous: "2.8%",
    description: "Fed's preferred inflation gauge. Softer print is most bullish scenario for gold and risk assets, bearish USD.",
    affectedPairs: ["EUR/USD","XAU/USD","BTC/USD","USD/JPY"],
  },
  {
    id: "us-nfp-may", time: makeDate(2026, 6, 6, 12, 30), currency: "USD",
    name: "Non-Farm Payrolls (May)", impact: "high", forecast: "175K", previous: "186K",
    description: "Monthly jobs report — the single most market-moving US data release. Volatility spikes in all USD pairs at release.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/JPY","XAU/USD","BTC/USD"],
  },
  {
    id: "ca-jobs-may", time: makeDate(2026, 6, 6, 12, 30), currency: "CAD",
    name: "Canada Employment Change", impact: "high", forecast: "22.5K", previous: "90.4K",
    description: "Released simultaneously with NFP. Surprise in either direction causes sharp moves in USD/CAD.",
    affectedPairs: ["USD/CAD"],
  },
  {
    id: "rba-jun", time: makeDate(2026, 6, 3, 3, 30), currency: "AUD",
    name: "RBA Rate Decision", impact: "high", forecast: "4.10%", previous: "4.35%",
    description: "Reserve Bank of Australia rate announcement. First cut since 2020 is widely expected at this meeting.",
    affectedPairs: ["AUD/USD","AUD/JPY"],
  },
  {
    id: "ecb-jun", time: makeDate(2026, 6, 5, 12, 15), currency: "EUR",
    name: "ECB Rate Decision (Jun)", impact: "high", forecast: "4.00%", previous: "4.25%",
    description: "Second consecutive ECB cut expected. Guidance on the pace of further easing will be key for EUR.",
    affectedPairs: ["EUR/USD","EUR/GBP","EUR/JPY"],
  },
  {
    id: "us-cpi-may", time: makeDate(2026, 6, 11, 12, 30), currency: "USD",
    name: "US CPI (May, YoY)", impact: "high", forecast: "3.1%", previous: "3.3%",
    description: "May inflation data — key for FOMC June meeting decision. A print below 3.0% could bring forward rate cut expectations significantly.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/JPY","XAU/USD","BTC/USD"],
  },
  {
    id: "fomc-jun", time: makeDate(2026, 6, 18, 18, 0), currency: "USD",
    name: "FOMC Rate Decision + Projections", impact: "high", forecast: "5.00–5.25%", previous: "5.25–5.50%",
    description: "June FOMC also includes updated dot plot and economic projections. Markets pricing ~60% chance of first cut here.",
    affectedPairs: ["EUR/USD","GBP/USD","USD/JPY","XAU/USD","BTC/USD"],
  },
  {
    id: "uk-rate-jun", time: makeDate(2026, 6, 19, 11, 0), currency: "GBP",
    name: "BOE Rate Decision (Jun)", impact: "high", forecast: "4.75%", previous: "5.00%",
    description: "Second consecutive BOE cut expected following May's easing. GBP/USD and EUR/GBP volatility elevated.",
    affectedPairs: ["GBP/USD","EUR/GBP","GBP/JPY"],
  },
  {
    id: "us-ism-mfg", time: makeDate(2026, 5, 5, 14, 0), currency: "USD",
    name: "ISM Manufacturing PMI", impact: "medium", forecast: "50.2", previous: "49.2",
    description: "Institute for Supply Management manufacturing index. Above 50 signals expansion, below signals contraction.",
    affectedPairs: ["EUR/USD","USD/JPY","USD/CAD"],
  },
  {
    id: "us-ism-svcs", time: makeDate(2026, 5, 7, 14, 0), currency: "USD",
    name: "ISM Services PMI", impact: "medium", forecast: "52.5", previous: "51.4",
    description: "Services sector PMI — US economy is 70% services-driven so this carries significant weight.",
    affectedPairs: ["EUR/USD","USD/JPY"],
  },
  {
    id: "jp-cpi-apr", time: makeDate(2026, 5, 23, 23, 30), currency: "JPY",
    name: "Japan National CPI (YoY)", impact: "medium", forecast: "2.3%", previous: "2.7%",
    description: "Core inflation in Japan. BOJ is watching for sustained 2% inflation as a condition for further rate hikes.",
    affectedPairs: ["USD/JPY","EUR/JPY","GBP/JPY"],
  },
  {
    id: "de-ifo", time: makeDate(2026, 5, 26, 8, 0), currency: "EUR",
    name: "German IFO Business Climate", impact: "medium", forecast: "89.8", previous: "89.4",
    description: "Leading indicator of the German economy — the eurozone's largest. Divergence from US data moves EUR/USD.",
    affectedPairs: ["EUR/USD","EUR/GBP"],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatCountdown(ms: number): { text: string; urgent: boolean } {
  if (ms <= 0) return { text: "Released", urgent: false };
  const secs  = Math.floor(ms / 1000);
  const mins  = Math.floor(secs / 60);
  const hours = Math.floor(mins / 60);
  const days  = Math.floor(hours / 24);
  if (days > 0)  return { text: `${days}d ${hours % 24}h`,    urgent: false };
  if (hours > 0) return { text: `${hours}h ${mins % 60}m`,    urgent: hours < 4 };
  return           { text: `${mins}m ${secs % 60}s`,           urgent: true  };
}

function formatEventTime(d: Date): string {
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" });
}

const IMPACT_CONFIG: Record<Impact, { label: string; dot: string; bg: string; Icon: React.ComponentType<{className?:string;strokeWidth?:number}> }> = {
  high:   { label: "HIGH",   dot: "bg-[#f87171]", bg: "bg-[rgba(248,113,113,0.08)] border-[rgba(248,113,113,0.25)]", Icon: AlertTriangle },
  medium: { label: "MED",    dot: "bg-amber-400",  bg: "bg-[rgba(251,191,36,0.06)] border-[rgba(251,191,36,0.2)]",   Icon: AlertCircle   },
  low:    { label: "LOW",    dot: "bg-slate-600",  bg: "bg-slate-900/30 border-slate-700/30",                         Icon: Info          },
};

const CCY_COLOR: Record<Currency, string> = {
  USD: "text-[#4ade80] bg-[rgba(74,222,128,0.1)] border-[rgba(74,222,128,0.3)]",
  EUR: "text-blue-400 bg-blue-950/40 border-blue-800/40",
  GBP: "text-violet-400 bg-violet-950/40 border-violet-800/40",
  JPY: "text-red-400 bg-red-950/40 border-red-800/40",
  CAD: "text-amber-400 bg-amber-950/40 border-amber-800/40",
  AUD: "text-cyan-400 bg-cyan-950/40 border-cyan-800/40",
  NZD: "text-teal-400 bg-teal-950/40 border-teal-800/40",
  CHF: "text-slate-300 bg-slate-800/40 border-slate-700/40",
  XAU: "text-yellow-400 bg-yellow-950/40 border-yellow-800/40",
};

type FilterType = "All" | "High" | "USD" | "EUR" | "GBP" | "JPY";
const FILTERS: FilterType[] = ["All", "High", "USD", "EUR", "GBP", "JPY"];

export default function EconomicCalendar({ activePair }: { activePair?: string }) {
  const [now,        setNow]        = useState(new Date());
  const [expanded,   setExpanded]   = useState<string | null>(null);
  const [filter,     setFilter]     = useState<FilterType>("All");

  useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const filtered = EVENTS.filter(e => {
    if (filter === "High") return e.impact === "high";
    if (filter !== "All")  return e.currency === filter;
    return true;
  }).sort((a, b) => a.time.getTime() - b.time.getTime());

  const upcoming = filtered.filter(e => e.time.getTime() > now.getTime() - 3600_000);
  const past     = filtered.filter(e => e.time.getTime() <= now.getTime() - 3600_000);
  const display  = [...upcoming, ...past.slice(0, 3)];

  const nextHighImpact = EVENTS
    .filter(e => e.impact === "high" && e.time > now)
    .sort((a, b) => a.time.getTime() - b.time.getTime())[0];

  return (
    <div className="h-full flex flex-col bg-[#040c1a]">

      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1.5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.5} />
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">Economic Calendar</span>
          <span className="text-[7px] px-1.5 py-0.5 rounded border bg-[rgba(74,222,128,0.08)] border-[rgba(74,222,128,0.25)] text-[#4ade80] font-semibold">UTC</span>
        </div>
        {nextHighImpact && (() => {
          const { text, urgent } = formatCountdown(nextHighImpact.time.getTime() - now.getTime());
          return (
            <div className={`flex items-center gap-1.5 text-[9px] font-semibold px-2 py-0.5 rounded-lg border ${urgent ? "bg-[rgba(248,113,113,0.08)] border-[rgba(248,113,113,0.3)] text-[#f87171]" : "bg-slate-900 border-slate-700 text-slate-400"}`}>
              <AlertTriangle className="w-2.5 h-2.5" strokeWidth={2} />
              <span className="hidden sm:inline">{nextHighImpact.name.split(" ").slice(0, 2).join(" ")}</span>
              <span className="font-mono tabular-nums">{text}</span>
            </div>
          );
        })()}
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-slate-800 shrink-0 overflow-x-auto">
        <Filter className="w-3 h-3 text-slate-600 shrink-0" strokeWidth={1.5} />
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-2 py-0.5 rounded-lg text-[9px] font-semibold border transition-all whitespace-nowrap shrink-0 ${
              filter === f
                ? "bg-[rgba(74,222,128,0.10)] border-[rgba(74,222,128,0.35)] text-[#4ade80]"
                : "bg-transparent border-transparent text-slate-600 hover:text-slate-400"
            }`}>{f}
          </button>
        ))}
      </div>

      {/* Event list */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {display.length === 0 && (
          <div className="flex items-center justify-center h-full text-slate-600 text-xs">No events match this filter.</div>
        )}
        {display.map(event => {
          const msLeft  = event.time.getTime() - now.getTime();
          const isPast  = msLeft < -3600_000;
          const { text: countText, urgent } = formatCountdown(msLeft);
          const impact  = IMPACT_CONFIG[event.impact];
          const isOpen  = expanded === event.id;

          return (
            <motion.div key={event.id} layout
              className={`border-b border-slate-800/30 transition-colors ${isPast ? "opacity-40" : ""}`}>

              {/* Row */}
              <div
                className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-slate-900/20 transition-colors ${isOpen ? "bg-slate-900/20" : ""}`}
                onClick={() => setExpanded(isOpen ? null : event.id)}
              >
                {/* Impact dot */}
                <div className="shrink-0 flex flex-col items-center gap-0.5">
                  <div className={`w-2 h-2 rounded-full ${impact.dot} ${event.impact === "high" && !isPast ? "shadow-[0_0_6px_currentColor]" : ""}`} />
                </div>

                {/* Time */}
                <div className="shrink-0 w-[68px]">
                  <div className="text-[9px] font-mono text-slate-500 leading-tight">
                    {event.time.toLocaleString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                  </div>
                  <div className="text-[9px] font-mono text-slate-400">
                    {event.time.toLocaleString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC
                  </div>
                </div>

                {/* Currency badge */}
                <span className={`shrink-0 text-[8px] font-bold px-1.5 py-0.5 rounded border tabular-nums ${CCY_COLOR[event.currency]}`}>
                  {event.currency}
                </span>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-semibold text-slate-200 truncate">{event.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[8px] font-bold px-1 py-0 rounded ${event.impact === "high" ? "text-[#f87171]" : event.impact === "medium" ? "text-amber-400" : "text-slate-600"}`}>
                      {impact.label}
                    </span>
                    {event.forecast && <span className="text-[8px] text-slate-600">FCT: <span className="text-slate-400">{event.forecast}</span></span>}
                    {event.previous && <span className="text-[8px] text-slate-600">PRV: <span className="text-slate-500">{event.previous}</span></span>}
                  </div>
                </div>

                {/* Countdown */}
                <div className="shrink-0 text-right">
                  {isPast ? (
                    <span className="text-[8px] text-slate-700 font-mono">Released</span>
                  ) : (
                    <span className={`text-[9px] font-mono font-bold tabular-nums ${urgent ? "text-[#f87171]" : "text-slate-400"}`}>
                      {countText}
                    </span>
                  )}
                </div>

                <div className="shrink-0 text-slate-600">
                  {isOpen ? <ChevronUp className="w-3 h-3" strokeWidth={2} /> : <ChevronDown className="w-3 h-3" strokeWidth={2} />}
                </div>
              </div>

              {/* Expanded detail */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className={`mx-3 mb-2 p-3 rounded-xl border ${impact.bg}`}>
                      <p className="text-[10px] text-slate-300 leading-relaxed mb-2">{event.description}</p>
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[8px] text-slate-600 mr-1">Affects:</span>
                        {event.affectedPairs.map(p => (
                          <span key={p} className={`text-[8px] font-semibold px-1.5 py-0.5 rounded border ${
                            activePair && p.replace("/","") === activePair.replace("/","")
                              ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.4)] text-[#4ade80]"
                              : "bg-slate-900 border-slate-700 text-slate-500"
                          }`}>{p}</span>
                        ))}
                      </div>
                      <div className="mt-2 text-[8px] text-slate-600">
                        {formatEventTime(event.time)} · {event.impact.toUpperCase()} IMPACT
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
