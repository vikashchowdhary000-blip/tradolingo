import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, CheckCircle2, Lock, BarChart2, Trophy, Mic, Target, MapPin,
  Lightbulb, ClipboardList, Unlock, Zap, GitBranch, Layers, Compass,
  Shield, TrendingUp, Activity, BookOpen, ChevronDown, Award
} from "lucide-react";
import { Button, Fireflies } from "../components/shared";
import { PRO_LEVELS, type ProLevel, type ProQuizQuestion } from "../data/pro-levels";
import type { CandleSpec } from "../data/questions";
import { playCorrect, playWrong, playLevelComplete, playClick } from "../utils/sounds";

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "tradolingo_pro_completed";

// ─── Level icon lookup (replaces emoji icons in data) ─────────────────────────

type IconComponent = React.ComponentType<{ className?: string; strokeWidth?: number }>;

const LEVEL_ICONS: Record<number, IconComponent> = {
  0: Building2,
  1: Activity,
  2: Target,
  3: Shield,
  4: Lightbulb,
  5: TrendingUp,
  6: GitBranch,
  7: Layers,
  8: Award,
  9: Compass,
};

function getLevelIcon(id: number): IconComponent {
  return LEVEL_ICONS[id] ?? BookOpen;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function loadCompleted(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw) as number[]) : new Set();
  } catch { return new Set(); }
}
function saveCompleted(s: Set<number>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(s)));
}

function getPipSize(pair: string): number {
  if (pair === "USDJPY") return 0.01;
  if (pair === "XAUUSD") return 0.1;
  return 0.0001;
}

interface TradeResult {
  outcome:       "TP" | "SL" | "OPEN";
  exitPrice:     number;
  revealCandles: CandleSpec[];
  profitPips:    number;
}

function simulateTrade(
  entry: number,
  dir: "BUY" | "SELL",
  slPips: number,
  tpPips: number,
  pipSize: number,
  correctDir: "BUY" | "SELL"
): TradeResult {
  const isCorrect = dir === correctDir;
  const winChance = isCorrect ? 0.78 : 0.18;
  const won       = Math.random() < winChance;

  const sl = dir === "BUY" ? entry - slPips * pipSize : entry + slPips * pipSize;
  const tp = dir === "BUY" ? entry + tpPips * pipSize : entry - tpPips * pipSize;

  const candles: CandleSpec[] = [];
  let price = entry;
  const trendDir = won ? (dir === "BUY" ? 1 : -1) : (dir === "BUY" ? -1 : 1);

  for (let i = 0; i < 8; i++) {
    const open  = price;
    const bias  = trendDir * pipSize * (2 + Math.random() * 3);
    const noise = (Math.random() - 0.5) * pipSize * 2;
    const close = open + bias + noise;
    const high  = Math.max(open, close) + Math.random() * pipSize * 2;
    const low   = Math.min(open, close) - Math.random() * pipSize * 1.5;
    candles.push({ open, high, low, close });
    price = close;

    if (won) {
      if (dir === "BUY"  && high >= tp)  return { outcome: "TP", exitPrice: tp, revealCandles: candles, profitPips: tpPips };
      if (dir === "SELL" && low  <= tp)  return { outcome: "TP", exitPrice: tp, revealCandles: candles, profitPips: tpPips };
    } else {
      if (dir === "BUY"  && low  <= sl)  return { outcome: "SL", exitPrice: sl, revealCandles: candles, profitPips: -slPips };
      if (dir === "SELL" && high >= sl)  return { outcome: "SL", exitPrice: sl, revealCandles: candles, profitPips: -slPips };
    }
  }
  return { outcome: "OPEN", exitPrice: price, revealCandles: candles, profitPips: 0 };
}

// ─── Pro Chart ────────────────────────────────────────────────────────────────

function ProChart({ candles, revealCandles, entryPrice, slPrice, tpPrice }: {
  candles:        CandleSpec[];
  revealCandles?: CandleSpec[];
  entryPrice?:    number;
  slPrice?:       number;
  tpPrice?:       number;
}) {
  const all = [...candles, ...(revealCandles ?? [])];
  const prices = all.flatMap(c => [c.high, c.low]);
  if (slPrice !== undefined) prices.push(slPrice);
  if (tpPrice !== undefined) prices.push(tpPrice);

  const minP  = Math.min(...prices) - Math.abs(prices[0]) * 0.002;
  const maxP  = Math.max(...prices) + Math.abs(prices[0]) * 0.002;
  const range = maxP - minP || 1;
  const W = 560; const H = 260;
  const pL = 8; const pR = 62; const pT = 12; const pB = 28;
  const cW = W - pL - pR; const cH = H - pT - pB;
  const slots = 25;
  const sw = cW / slots;

  const toX = (i: number) => pL + i * sw + sw / 2;
  const toY = (p: number) => pT + ((maxP - p) / range) * cH;

  const digits = Math.max(...prices) > 100 ? 1 : Math.max(...prices) > 10 ? 2 : 4;
  const fmt = (p: number) => p.toFixed(digits);

  const gridPrices = [0, 0.25, 0.5, 0.75, 1].map(f => minP + f * range);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl overflow-hidden">
      <defs>
        <linearGradient id="chartBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#06080f" />
          <stop offset="100%" stopColor="#040609" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#chartBg)" />
      {gridPrices.map(p => (
        <g key={p}>
          <line x1={pL} y1={toY(p)} x2={W - pR} y2={toY(p)} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          <text x={W - pR + 4} y={toY(p) + 3.5} fill="rgba(255,255,255,0.2)" fontSize="7.5" fontFamily="monospace">{fmt(p)}</text>
        </g>
      ))}
      {slPrice !== undefined && (
        <>
          <line x1={pL} y1={toY(slPrice)} x2={W - pR} y2={toY(slPrice)} stroke="#EF4444" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.85" />
          <text x={W - pR + 4} y={toY(slPrice) + 3.5} fill="#EF4444" fontSize="7.5" fontFamily="monospace" fontWeight="bold">SL</text>
        </>
      )}
      {tpPrice !== undefined && (
        <>
          <line x1={pL} y1={toY(tpPrice)} x2={W - pR} y2={toY(tpPrice)} stroke="#22C55E" strokeWidth="1.2" strokeDasharray="5 3" opacity="0.85" />
          <text x={W - pR + 4} y={toY(tpPrice) + 3.5} fill="#22C55E" fontSize="7.5" fontFamily="monospace" fontWeight="bold">TP</text>
        </>
      )}
      {entryPrice !== undefined && (
        <>
          <line x1={pL} y1={toY(entryPrice)} x2={W - pR} y2={toY(entryPrice)} stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="7 3" opacity="0.9" />
          <text x={W - pR + 4} y={toY(entryPrice) + 3.5} fill="#3B82F6" fontSize="7.5" fontFamily="monospace" fontWeight="bold">Entry</text>
        </>
      )}
      {candles.map((c, i) => {
        const bull = c.close >= c.open;
        const col  = bull ? "#22C55E" : "#EF4444";
        const bT   = toY(Math.max(c.open, c.close));
        const bB   = toY(Math.min(c.open, c.close));
        const bH   = Math.max(bB - bT, 1.5);
        const bW   = sw * 0.58;
        const cx   = toX(i);
        return (
          <g key={i}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={col} strokeWidth="1.2" />
            <rect x={cx - bW / 2} y={bT} width={bW} height={bH} fill={col} rx="0.5" />
          </g>
        );
      })}
      {revealCandles?.map((c, i) => {
        const idx  = candles.length + i;
        const bull = c.close >= c.open;
        const col  = bull ? "#22C55E" : "#EF4444";
        const bT   = toY(Math.max(c.open, c.close));
        const bB   = toY(Math.min(c.open, c.close));
        const bH   = Math.max(bB - bT, 1.5);
        const bW   = sw * 0.58;
        const cx   = toX(idx);
        return (
          <motion.g key={`r${i}`} initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ delay: i * 0.1 }}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={col} strokeWidth="1.2" />
            <rect x={cx - bW / 2} y={bT} width={bW} height={bH} fill={col} rx="0.5" />
          </motion.g>
        );
      })}
      <line x1={toX(candles.length - 1)} y1={pT} x2={toX(candles.length - 1)} y2={H - pB} stroke="rgba(59,130,246,0.2)" strokeWidth="1" strokeDasharray="3 3" />
    </svg>
  );
}

// ─── Pro Level Map ────────────────────────────────────────────────────────────

function ProLevelList({ onSelect, onBack, completed }: {
  onSelect:  (id: number) => void;
  onBack:    () => void;
  completed: Set<number>;
}) {
  const nodePositions = [
    { x: "50%", y: 80  },
    { x: "25%", y: 190 },
    { x: "75%", y: 300 },
    { x: "25%", y: 410 },
    { x: "75%", y: 520 },
    { x: "50%", y: 630 },
    { x: "25%", y: 740 },
    { x: "75%", y: 850 },
    { x: "25%", y: 960 },
    { x: "50%", y: 1070 },
  ];
  const mapHeight = 1160;
  const totalLevels = Math.min(PRO_LEVELS.length, nodePositions.length);

  const isUnlocked = (id: number) => id === 0 || completed.has(id - 1);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#06080f] to-[#0a0f1a] relative overflow-x-hidden">
      <Fireflies />

      <div className="relative z-10 max-w-md mx-auto w-full px-4 py-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-black text-white">Pro Mode</h1>
            <p className="text-white/35 text-xs">Institutional trader curriculum</p>
          </div>
          <div className="text-right">
            <div className="text-blue-400 font-black flex items-center gap-1 justify-end">
              <Zap className="w-3.5 h-3.5" strokeWidth={2} />
              {Array.from(completed).reduce((sum, id) => sum + (PRO_LEVELS[id]?.xpReward ?? 0), 0)} XP
            </div>
            <div className="text-white/30 text-xs">{completed.size}/{totalLevels} levels</div>
          </div>
        </div>

        {/* Info banner */}
        <div className="flex gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/15">
          <Building2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>
            <p className="text-xs font-bold text-blue-300">Institutional Trader Curriculum</p>
            <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{totalLevels} levels. Liquidity → Structure → Smart Money → Risk → Psychology → Fibonacci → Confluence → Mastery. Earn XP at every step.</p>
          </div>
        </div>

        {/* Map */}
        <div className="relative w-full max-w-[300px] mx-auto" style={{ height: mapHeight }}>
          {/* Paths */}
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" viewBox={`0 0 300 ${mapHeight}`}>
            {nodePositions.slice(0, totalLevels - 1).map((node, i) => {
              const next  = nodePositions[i + 1];
              const x0    = node.x === "50%" ? 150 : node.x === "25%" ? 75 : 225;
              const x1    = next.x === "50%"  ? 150 : next.x === "25%"  ? 75 : 225;
              const y0    = node.y + 32;
              const y1    = next.y - 32;
              const midY  = (y0 + y1) / 2;
              const done  = completed.has(i);
              return (
                <path key={i}
                  d={`M ${x0},${y0} C ${x0},${midY} ${x1},${midY} ${x1},${y1}`}
                  fill="none"
                  stroke={done ? "#3b82f6" : "#1a2a4a"}
                  strokeWidth="3"
                  strokeDasharray={done ? "none" : "7 7"}
                  opacity={done ? 0.7 : 0.5}
                />
              );
            })}
          </svg>

          {/* Start label */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-8 text-center">
            <div className="flex items-center justify-center w-8 h-8 mx-auto rounded-lg bg-blue-500/15 border border-blue-500/30">
              <BarChart2 className="w-4 h-4 text-blue-400" strokeWidth={1.5} />
            </div>
            <div className="text-[10px] font-black text-blue-400 uppercase mt-1 tracking-widest">Begin</div>
          </div>

          {/* Nodes */}
          {nodePositions.slice(0, totalLevels).map((pos, i) => {
            const level    = PRO_LEVELS[i];
            if (!level) return null;
            const unlocked = isUnlocked(level.id);
            const done     = completed.has(level.id);
            const LevelIcon = getLevelIcon(level.id);

            return (
              <div
                key={level.id}
                style={{ left: pos.x, top: pos.y }}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center ${unlocked ? "cursor-pointer group" : "cursor-not-allowed"}`}
                onClick={() => { if (unlocked) onSelect(level.id); else playClick(); }}
              >
                <motion.div whileTap={unlocked ? { scale: 0.9 } : {}}
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 border-2 ${
                    done
                      ? "bg-blue-900/50 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                      : unlocked
                        ? "bg-[#0d1525] border-blue-500/40 group-hover:border-blue-400/80 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                        : "bg-[#080c14] border-white/8 opacity-40"
                  }`}>
                  {done ? (
                    <CheckCircle2 className="w-7 h-7 text-blue-400" strokeWidth={2} />
                  ) : unlocked ? (
                    <LevelIcon className="w-6 h-6 text-blue-300" strokeWidth={1.5} />
                  ) : (
                    <Lock className="w-5 h-5 text-white/20" strokeWidth={1.5} />
                  )}
                </motion.div>

                <div className="absolute top-16 mt-2 w-36 text-center pointer-events-none">
                  <div className={`text-xs font-bold ${done ? "text-blue-400" : unlocked ? "text-white" : "text-white/25"}`}>
                    {level.title}
                  </div>
                  <div className={`text-[10px] leading-snug mt-0.5 ${done ? "text-blue-400/60" : unlocked ? "text-white/40" : "text-white/20"}`}>
                    {level.subtitle.split("—")[0].trim()}
                  </div>
                  {done ? (
                    <div className="text-[9px] text-blue-400/50 mt-0.5 flex items-center justify-center gap-0.5">
                      <CheckCircle2 className="w-2.5 h-2.5" strokeWidth={2} />
                      +{level.xpReward} XP earned
                    </div>
                  ) : unlocked ? (
                    <div className="text-[9px] text-blue-400/40 mt-0.5 flex items-center justify-center gap-0.5">
                      <Zap className="w-2.5 h-2.5" strokeWidth={2} />
                      {level.xpReward} XP
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}

          {/* Finish label */}
          <div className="absolute left-1/2 -translate-x-1/2" style={{ top: mapHeight + 16 }}>
            <div className="flex items-center justify-center w-10 h-10 mx-auto rounded-xl bg-amber-500/10 border border-amber-500/20">
              <Trophy className="w-5 h-5 text-amber-400" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Pro Lesson ───────────────────────────────────────────────────────────────

function ProLesson({ level, onBack, onStartScenario }: {
  level:           ProLevel;
  onBack:          () => void;
  onStartScenario: () => void;
}) {
  const [active, setActive] = useState<number | null>(0);
  const LessonIcon = getLevelIcon(level.id);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#06080f] to-[#0a0f1a] relative pb-28">
      <Fireflies />
      <div className="relative z-10 max-w-lg mx-auto w-full px-4 py-6 flex flex-col gap-5">

        {/* Top bar */}
        <div className="flex items-center gap-3">
          <button onClick={() => { playClick(); onBack(); }} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="text-xs font-bold text-blue-400 uppercase tracking-widest">Pro · Level {level.id}</div>
        </div>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="text-center py-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 border border-blue-500/30 flex items-center justify-center mx-auto mb-3">
            <LessonIcon className="w-8 h-8 text-blue-300" strokeWidth={1.5} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest mb-2">
            <Zap className="w-3 h-3" strokeWidth={2} /> {level.xpReward} XP
          </div>
          <h1 className="text-2xl font-black text-white leading-tight">{level.title}</h1>
          <p className="text-white/40 text-sm mt-1">{level.subtitle}</p>
        </motion.div>

        {/* Coach Quote */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="relative rounded-2xl bg-gradient-to-br from-blue-950/60 to-[#0a0f1a] border border-blue-500/25 p-4 overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-blue-600 rounded-l-2xl" />
          <div className="pl-3">
            <div className="flex items-center gap-2 mb-2">
              <Mic className="w-3.5 h-3.5 text-blue-400 shrink-0" strokeWidth={1.5} />
              <span className="text-[9px] font-black uppercase tracking-widest text-blue-400">Coach Says</span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed italic">"{level.coachQuote}"</p>
            <p className="text-blue-400/50 text-[10px] font-bold mt-2">— {level.coachAuthor}</p>
          </div>
        </motion.div>

        {/* Will learn */}
        <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-blue-400 shrink-0" strokeWidth={1.5} />
            <h2 className="font-black text-white text-sm">What you'll learn</h2>
          </div>
          {level.willLearn.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="flex items-start gap-2 mb-2">
              <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-white/70 text-sm leading-snug">{item}</span>
            </motion.div>
          ))}
        </div>

        {/* Sections */}
        <div className="flex flex-col gap-3">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-white/25">Lesson Content</h2>
          {level.lessonSections.map((sec, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              onClick={() => { playClick(); setActive(prev => prev === i ? null : i); }}
              className={`rounded-2xl border cursor-pointer transition-all overflow-hidden ${active === i ? "bg-[#0d1525] border-blue-500/40 shadow-[0_0_16px_rgba(59,130,246,0.1)]" : "bg-[#0a0f1a] border-white/6 hover:border-blue-500/20"}`}>
              <div className="flex items-center gap-3 p-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active === i ? "bg-blue-500/15" : "bg-white/4"}`}>
                  <BookOpen className={`w-4 h-4 ${active === i ? "text-blue-400" : "text-white/30"}`} strokeWidth={1.5} />
                </div>
                <h3 className={`flex-1 font-black text-sm ${active === i ? "text-white" : "text-white/60"}`}>{sec.title}</h3>
                <ChevronDown className={`w-4 h-4 text-white/25 transition-transform duration-300 ${active === i ? "rotate-180" : ""}`} strokeWidth={2} />
              </div>
              <AnimatePresence initial={false}>
                {active === i && (
                  <motion.div key="c" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                    <div className="px-4 pb-4 flex flex-col gap-3">
                      <div className="h-px bg-blue-500/10" />
                      <p className="text-white/65 text-sm leading-relaxed">{sec.body}</p>
                      {sec.highlight && (
                        <div className="flex gap-2 p-3 rounded-xl bg-blue-500/8 border border-blue-500/20">
                          <Lightbulb className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                          <p className="text-blue-300 font-bold text-sm leading-snug">{sec.highlight}</p>
                        </div>
                      )}
                      {sec.example && (
                        <div className="flex gap-2 p-3 rounded-xl bg-white/[0.02] border border-white/8">
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                          <div>
                            <span className="text-amber-400 text-[9px] font-black uppercase tracking-widest">Example</span>
                            <p className="text-white/45 text-xs leading-snug mt-0.5">{sec.example}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Key rules */}
        <div className="bg-[#0d1525] border border-blue-500/15 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-blue-400 shrink-0" strokeWidth={1.5} />
            <h2 className="font-black text-white text-sm">Key Rules</h2>
          </div>
          {level.keyRules.map((rule, i) => (
            <div key={i} className="flex items-start gap-3 mb-2.5">
              <div className="w-5 h-5 rounded-full bg-blue-500/15 flex items-center justify-center text-xs font-black text-blue-400 shrink-0 mt-0.5">{i + 1}</div>
              <span className="text-white/60 text-sm leading-snug">{rule}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-[#06080f] via-[#06080f]/95 to-transparent">
        <div className="max-w-lg mx-auto">
          <button
            onClick={() => { playClick(); onStartScenario(); }}
            className="w-full py-4 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-black text-lg transition-all shadow-[0_0_30px_rgba(59,130,246,0.35)] active:scale-[0.98]"
          >
            Start Scenario →
          </button>
          <p className="text-center text-white/20 text-xs mt-2">Read the chart · Make your trade · Take the quiz</p>
        </div>
      </div>
    </div>
  );
}

// ─── Pro Trade (Scenario + Chart + Execution) ────────────────────────────────

function ProTrade({ level, onResult, onBack }: {
  level:    ProLevel;
  onResult: (result: TradeResult, dir: "BUY" | "SELL", sl: number, tp: number) => void;
  onBack:   () => void;
}) {
  const [direction, setDirection] = useState<"BUY" | "SELL" | null>(null);
  const [slPips,    setSlPips]    = useState(String(level.recommendedSL));
  const [tpPips,    setTpPips]    = useState(String(level.recommendedTP));

  const pip       = getPipSize(level.pair);
  const entry     = level.historyCandles[level.historyCandles.length - 1].close;
  const slVal     = direction === "BUY" ? entry - parseFloat(slPips || "0") * pip : entry + parseFloat(slPips || "0") * pip;
  const tpVal     = direction === "BUY" ? entry + parseFloat(tpPips || "0") * pip : entry - parseFloat(tpPips || "0") * pip;
  const rrRatio   = parseFloat(tpPips) / parseFloat(slPips);

  const digits = entry > 100 ? 1 : entry > 10 ? 2 : 4;

  const handleExecute = () => {
    if (!direction || !slPips || !tpPips) return;
    const result = simulateTrade(entry, direction, parseFloat(slPips), parseFloat(tpPips), pip, level.correctDir);
    onResult(result, direction, parseFloat(slPips), parseFloat(tpPips));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06080f] to-[#0a0f1a] flex flex-col max-w-2xl mx-auto px-4 py-6 gap-5">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => { playClick(); onBack(); }} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <p className="text-blue-400 text-xs font-bold uppercase tracking-widest">Level {level.id} · {level.pairLabel} · {level.timeframe}</p>
          <h2 className="text-white font-black">{level.storyTitle}</h2>
        </div>
      </div>

      {/* Story Briefing */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-[#0d1525] border border-blue-500/20 rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <ClipboardList className="w-4 h-4 text-blue-400 shrink-0" strokeWidth={1.5} />
          <h3 className="font-black text-blue-300 text-sm uppercase tracking-wide">Market Briefing</h3>
        </div>
        <p className="text-white/70 text-sm leading-relaxed">{level.storyContext}</p>
        <div className="mt-3 p-2.5 rounded-xl bg-blue-500/8 border border-blue-500/15">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Setup Signal: </span>
          <span className="text-xs text-blue-200">{level.setupSignal}</span>
        </div>
      </motion.div>

      {/* Chart */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="bg-[#040609] border border-white/6 rounded-2xl p-3 overflow-hidden">
        <div className="flex items-center justify-between mb-2 px-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">{level.pairLabel}</span>
            <span className="text-[10px] text-white/20">{level.timeframe}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-70" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-400" />
            </span>
            <span className="text-[10px] text-blue-400 font-bold">LIVE</span>
          </div>
        </div>
        <ProChart
          candles={level.historyCandles}
          entryPrice={direction ? entry : undefined}
          slPrice={direction ? slVal : undefined}
          tpPrice={direction ? tpVal : undefined}
        />
        <div className="flex items-center gap-4 px-2 pt-2 text-xs">
          <div><span className="text-white/25">Price </span><span className="font-mono text-white">{entry.toFixed(digits)}</span></div>
          <div><span className="text-white/25">Pair </span><span className="text-white">{level.pairLabel}</span></div>
          {direction && <div><span className="text-white/25">R:R </span>
            <span className={rrRatio >= 2 ? "text-green-400 font-bold" : rrRatio < 1 ? "text-red-400" : "text-white"}>
              1:{isNaN(rrRatio) ? "—" : rrRatio.toFixed(1)}
            </span>
          </div>}
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex flex-col gap-4">
        {/* Direction */}
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setDirection("BUY")}
            className={`py-5 rounded-2xl font-black text-xl border-2 transition-all active:scale-[0.97] ${direction === "BUY" ? "bg-green-500/20 border-green-500 text-green-400 shadow-lg shadow-green-500/20" : "bg-white/4 border-white/10 text-white/45 hover:border-green-500/30 hover:text-green-400/70"}`}>
            ▲ BUY
          </button>
          <button onClick={() => setDirection("SELL")}
            className={`py-5 rounded-2xl font-black text-xl border-2 transition-all active:scale-[0.97] ${direction === "SELL" ? "bg-red-500/20 border-red-500 text-red-400 shadow-lg shadow-red-500/20" : "bg-white/4 border-white/10 text-white/45 hover:border-red-500/30 hover:text-red-400/70"}`}>
            ▼ SELL
          </button>
        </div>

        {/* SL / TP */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-red-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2 h-2 bg-red-500 rounded-full" /> Stop Loss (pips)
            </label>
            <input type="number" value={slPips} onChange={e => setSlPips(e.target.value)} min={1}
              className="bg-red-500/5 border border-red-500/20 focus:border-red-500/50 rounded-xl px-4 py-3 text-white font-mono focus:outline-none transition-all text-sm" />
            {slPips && direction && (
              <p className="text-red-400/50 text-xs font-mono">{slVal.toFixed(digits)}</p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-green-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-500 rounded-full" /> Take Profit (pips)
            </label>
            <input type="number" value={tpPips} onChange={e => setTpPips(e.target.value)} min={1}
              className="bg-green-500/5 border border-green-500/20 focus:border-green-500/50 rounded-xl px-4 py-3 text-white font-mono focus:outline-none transition-all text-sm" />
            {tpPips && direction && (
              <p className="text-green-400/50 text-xs font-mono">{tpVal.toFixed(digits)}</p>
            )}
          </div>
        </div>

        {/* R:R badge */}
        {slPips && tpPips && parseFloat(slPips) > 0 && direction && (
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white/3 border border-white/8 rounded-xl">
            <span className="text-white/40 text-xs">Risk : Reward</span>
            <span className="text-white font-bold">1:{rrRatio.toFixed(1)}</span>
            <span className={`ml-auto text-xs font-bold ${rrRatio >= 2 ? "text-green-400" : rrRatio >= 1 ? "text-amber-400" : "text-red-400"}`}>
              {rrRatio >= 2 ? "Good R:R" : rrRatio >= 1 ? "Acceptable" : "Poor R:R"}
            </span>
          </div>
        )}

        <button
          onClick={handleExecute}
          disabled={!direction || !slPips || !tpPips || parseFloat(slPips) <= 0 || parseFloat(tpPips) <= 0}
          className="w-full py-4 rounded-2xl bg-blue-500 hover:bg-blue-400 disabled:opacity-30 disabled:pointer-events-none text-white font-black text-lg transition-all shadow-[0_0_20px_rgba(59,130,246,0.25)] active:scale-[0.98]"
        >
          Execute Trade →
        </button>
      </motion.div>
    </div>
  );
}

// ─── Pro Result + Quiz ────────────────────────────────────────────────────────

interface QuizState { qi: number; answers: number[]; done: boolean; correct: number; }

function ProResult({ level, result, direction, slPips, tpPips, onComplete, onBack }: {
  level:     ProLevel;
  result:    TradeResult;
  direction: "BUY" | "SELL";
  slPips:    number;
  tpPips:    number;
  onComplete:(passed: boolean) => void;
  onBack:    () => void;
}) {
  const [quizState, setQuizState] = useState<QuizState>({ qi: 0, answers: [], done: false, correct: 0 });
  const [feedback,  setFeedback]  = useState<{ chosen: number; correct: boolean } | null>(null);
  const [showQuiz,  setShowQuiz]  = useState(false);

  const entry  = level.historyCandles[level.historyCandles.length - 1].close;
  const pip    = getPipSize(level.pair);
  const digits = entry > 100 ? 1 : entry > 10 ? 2 : 4;
  const slVal  = direction === "BUY" ? entry - slPips * pip : entry + slPips * pip;
  const tpVal  = direction === "BUY" ? entry + tpPips * pip : entry - tpPips * pip;
  const isWin  = result.outcome === "TP";

  const q = level.quiz[quizState.qi];

  const handleAnswer = (i: number) => {
    if (feedback) return;
    const correct = i === q.correctIndex;
    setFeedback({ chosen: i, correct });
    if (correct) playCorrect(); else playWrong();
  };

  const handleNextQ = () => {
    const newCorrect = quizState.correct + (feedback?.correct ? 1 : 0);
    const nextQi     = quizState.qi + 1;
    if (nextQi >= level.quiz.length) {
      setQuizState(s => ({ ...s, done: true, correct: newCorrect }));
    } else {
      setQuizState(s => ({ ...s, qi: nextQi, answers: [...s.answers, feedback!.chosen], correct: newCorrect }));
      setFeedback(null);
    }
  };

  useEffect(() => {
    if (quizState.done) {
      const passed = quizState.correct >= Math.ceil(level.quiz.length * 0.6);
      if (passed) playLevelComplete();
    }
  }, [quizState.done, quizState.correct, level.quiz.length]);

  const optClass = (i: number) => {
    if (!feedback) return "bg-white/4 border-white/8 text-white/70 hover:border-blue-400/40 hover:bg-blue-500/5";
    if (i === q.correctIndex) return "bg-green-500/15 border-green-500 text-green-300";
    if (i === feedback.chosen && !feedback.correct) return "bg-red-500/15 border-red-500 text-red-300";
    return "bg-white/2 border-white/4 text-white/25";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06080f] to-[#0a0f1a] flex flex-col max-w-2xl mx-auto px-4 py-6 gap-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => { playClick(); onBack(); }} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-xs font-bold text-blue-400 uppercase tracking-widest">Level {level.id} · Trade Result</div>
      </div>

      {/* Chart reveal */}
      <div className="bg-[#040609] border border-white/6 rounded-2xl p-3">
        <ProChart
          candles={level.historyCandles}
          revealCandles={result.revealCandles}
          entryPrice={entry}
          slPrice={slVal}
          tpPrice={tpVal}
        />
      </div>

      {/* Outcome card */}
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
        className={`rounded-2xl border-2 p-5 text-center ${isWin ? "bg-green-500/8 border-green-500/30" : result.outcome === "SL" ? "bg-red-500/8 border-red-500/30" : "bg-white/3 border-white/10"}`}>
        <div className={`w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center ${isWin ? "bg-green-500/15" : result.outcome === "SL" ? "bg-red-500/15" : "bg-white/5"}`}>
          {isWin
            ? <Target className="w-7 h-7 text-green-400" strokeWidth={1.5} />
            : result.outcome === "SL"
            ? <Shield className="w-7 h-7 text-red-400" strokeWidth={1.5} />
            : <Activity className="w-7 h-7 text-white/40" strokeWidth={1.5} />}
        </div>
        <h3 className={`text-2xl font-black mb-1 ${isWin ? "text-green-400" : result.outcome === "SL" ? "text-red-400" : "text-white"}`}>
          {isWin ? "Take Profit Hit!" : result.outcome === "SL" ? "Stop Loss Hit" : "Still Open"}
        </h3>
        <p className="text-white/45 text-sm mb-1">
          You went {direction} · Exit: {result.exitPrice.toFixed(digits)}
        </p>
        <p className={`text-sm font-bold ${isWin ? "text-green-400" : "text-red-400"}`}>
          {isWin ? `+${tpPips} pips profit` : result.outcome === "SL" ? `-${slPips} pips` : "No result"}
        </p>
        <div className="mt-4 p-3 bg-white/5 rounded-xl text-left">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/25 mb-1.5">Analysis</p>
          <p className="text-white/60 text-sm leading-relaxed">
            {isWin ? level.analysisWin : level.analysisLoss}
          </p>
        </div>
        {direction !== level.correctDir && (
          <div className="mt-3 p-3 bg-amber-500/8 border border-amber-500/20 rounded-xl text-left">
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold mb-1">
              <Lightbulb className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              The correct direction was <strong>{level.correctDir}</strong>
            </div>
            <p className="text-white/40 text-xs">Review the lesson and scenario briefing to understand why.</p>
          </div>
        )}
      </motion.div>

      {/* Coach Quote */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="relative rounded-2xl bg-gradient-to-br from-blue-950/40 to-[#0a0f1a] border border-blue-500/20 p-4 overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-400 to-blue-600 rounded-l-2xl" />
        <div className="pl-3">
          <div className="flex items-center gap-2 mb-2">
            <Mic className="w-3.5 h-3.5 text-blue-400 shrink-0" strokeWidth={1.5} />
            <span className="text-[9px] font-black uppercase tracking-widest text-blue-400">Coach Insight</span>
          </div>
          <p className="text-white/70 text-sm leading-relaxed italic">"{level.coachQuote}"</p>
          <p className="text-blue-400/40 text-[10px] font-bold mt-1.5">— {level.coachAuthor}</p>
        </div>
      </motion.div>

      {/* Quiz section */}
      <AnimatePresence mode="wait">
        {!showQuiz && !quizState.done && (
          <motion.div key="start-quiz" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <button onClick={() => { playClick(); setShowQuiz(true); }}
              className="w-full py-4 rounded-2xl bg-[#0d1525] border border-blue-500/30 hover:border-blue-500/60 text-white font-black text-base transition-all hover:bg-blue-500/8 flex items-center justify-center gap-2">
              <ClipboardList className="w-4 h-4" strokeWidth={1.5} />
              Take the Knowledge Quiz →
            </button>
          </motion.div>
        )}

        {showQuiz && !quizState.done && (
          <motion.div key={`q${quizState.qi}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Knowledge Check</p>
                <p className="text-white/25 text-xs">{quizState.qi + 1}/{level.quiz.length}</p>
              </div>
              <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                <motion.div className="h-full bg-blue-500 rounded-full" animate={{ width: `${((quizState.qi) / level.quiz.length) * 100}%` }} />
              </div>
            </div>

            <h3 className="text-base font-black text-white leading-snug">{q.prompt}</h3>

            <div className="flex flex-col gap-2.5">
              {q.options.map((opt, i) => (
                <button key={i} onClick={() => handleAnswer(i)} disabled={!!feedback}
                  className={`w-full rounded-xl px-4 py-3.5 text-left text-sm font-semibold border transition-all flex items-center gap-3 ${optClass(i)}`}>
                  <span className="w-6 h-6 shrink-0 rounded-full border-2 border-current flex items-center justify-center text-xs font-black opacity-50">{i + 1}</span>
                  <span>{opt}</span>
                  {feedback && i === q.correctIndex && (
                    <svg className="w-4 h-4 ml-auto text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  )}
                  {feedback && i === feedback.chosen && !feedback.correct && (
                    <svg className="w-4 h-4 ml-auto text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence>
              {feedback && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-xl border ${feedback.correct ? "bg-green-500/8 border-green-500/25" : "bg-red-500/8 border-red-500/25"}`}>
                  <p className={`font-black text-sm mb-1 ${feedback.correct ? "text-green-400" : "text-red-400"}`}>
                    {feedback.correct ? "Correct!" : "Not quite"}
                  </p>
                  <p className="text-white/60 text-sm leading-relaxed">{q.explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {feedback && (
              <button onClick={handleNextQ}
                className={`w-full py-3.5 rounded-2xl font-black text-base transition-all active:scale-[0.98] ${feedback.correct ? "bg-green-500 text-white hover:bg-green-400" : "bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30"}`}>
                {quizState.qi + 1 >= level.quiz.length ? "See Results →" : "Next Question →"}
              </button>
            )}
          </motion.div>
        )}

        {quizState.done && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col gap-4">
            <div className="bg-[#0d1525] border border-blue-500/20 rounded-2xl p-5 text-center">
              <div className={`w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center ${quizState.correct >= Math.ceil(level.quiz.length * 0.6) ? "bg-amber-500/15" : "bg-blue-500/10"}`}>
                {quizState.correct === level.quiz.length
                  ? <Trophy className="w-7 h-7 text-amber-400" strokeWidth={1.5} />
                  : quizState.correct >= Math.ceil(level.quiz.length * 0.6)
                  ? <CheckCircle2 className="w-7 h-7 text-green-400" strokeWidth={1.5} />
                  : <BookOpen className="w-7 h-7 text-blue-400" strokeWidth={1.5} />}
              </div>
              <h3 className="text-xl font-black text-white mb-1">
                {quizState.correct >= Math.ceil(level.quiz.length * 0.6) ? "Level Complete!" : "Keep Studying!"}
              </h3>
              <p className="text-white/40 text-sm">{quizState.correct}/{level.quiz.length} quiz questions correct</p>
              {quizState.correct >= Math.ceil(level.quiz.length * 0.6) && (
                <div className="mt-3 flex flex-col gap-1.5 items-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/15 border border-blue-500/30">
                    <Zap className="w-3.5 h-3.5 text-blue-400" strokeWidth={2} />
                    <span className="text-blue-400 text-sm font-black">+{level.xpReward} XP Earned!</span>
                  </div>
                  {level.id + 1 < PRO_LEVELS.length && (
                    <div className="inline-flex items-center gap-1.5 text-blue-400/60 text-xs mt-1">
                      <Unlock className="w-3 h-3" strokeWidth={2} />
                      {PRO_LEVELS[level.id + 1]?.title} unlocked
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={() => onComplete(quizState.correct >= Math.ceil(level.quiz.length * 0.6))}
              className="w-full py-4 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-black text-lg transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] active:scale-[0.98]"
            >
              Back to Map
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Pro Root ─────────────────────────────────────────────────────────────────

type ProSubScreen = "level-list" | "lesson" | "trade" | "result";

export default function Pro({ onBack }: { onBack: () => void }) {
  const [subScreen,  setSubScreen]  = useState<ProSubScreen>("level-list");
  const [selLevel,   setSelLevel]   = useState(0);
  const [result,     setResult]     = useState<TradeResult | null>(null);
  const [tradeDir,   setTradeDir]   = useState<"BUY" | "SELL">("BUY");
  const [tradeSL,    setTradeSL]    = useState(0);
  const [tradeTP,    setTradeTP]    = useState(0);
  const [completed,  setCompleted]  = useState<Set<number>>(loadCompleted);

  const level = PRO_LEVELS[selLevel];

  const select = useCallback((id: number) => {
    setSelLevel(id);
    setResult(null);
    setSubScreen("lesson");
  }, []);

  const handleResult = (r: TradeResult, dir: "BUY" | "SELL", sl: number, tp: number) => {
    setResult(r);
    setTradeDir(dir);
    setTradeSL(sl);
    setTradeTP(tp);
    setSubScreen("result");
  };

  const handleComplete = (passed: boolean) => {
    if (passed) {
      setCompleted(prev => {
        const next = new Set(prev);
        next.add(selLevel);
        saveCompleted(next);
        return next;
      });
    }
    setSubScreen("level-list");
  };

  return (
    <AnimatePresence mode="wait">
      {subScreen === "level-list" && (
        <motion.div key="ll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ProLevelList onSelect={select} onBack={onBack} completed={completed} />
        </motion.div>
      )}
      {subScreen === "lesson" && level && (
        <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ProLesson level={level} onBack={() => setSubScreen("level-list")} onStartScenario={() => setSubScreen("trade")} />
        </motion.div>
      )}
      {subScreen === "trade" && level && (
        <motion.div key="trade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ProTrade level={level} onResult={handleResult} onBack={() => setSubScreen("lesson")} />
        </motion.div>
      )}
      {subScreen === "result" && level && result && (
        <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ProResult level={level} result={result} direction={tradeDir} slPips={tradeSL} tpPips={tradeTP} onComplete={handleComplete} onBack={() => setSubScreen("trade")} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
