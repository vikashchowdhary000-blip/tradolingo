import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, RotateCcw, TrendingUp, TrendingDown, BarChart2,
  Target, ShieldCheck, Zap, ChevronDown, ChevronUp,
  Activity, PenLine, Sliders
} from "lucide-react";
import { playClick, playLevelComplete, playTradingLoss } from "../utils/sounds";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Strategy {
  id: string; name: string; desc: string;
  winRateBase: number; rr: number; tradesPerMonth: number;
}
interface BacktestTrade {
  id: number; dir: "BUY" | "SELL"; entry: number; exit: number;
  pips: number; dollarPnl: number; outcome: "WIN" | "LOSS";
  time: string; reason: string;
}
interface BacktestResult {
  trades: BacktestTrade[];
  winRate: number; totalPips: number; totalDollar: number;
  maxDrawdown: number; profitFactor: number; sharpe: number;
  bestTrade: number; worstTrade: number; avgWin: number; avgLoss: number;
  expectancy: number; equity: number[];
}

// ─── Preset strategies ────────────────────────────────────────────────────────
const STRATEGIES: Strategy[] = [
  { id: "ema_cross",  name: "EMA Crossover",      desc: "EMA 9/21 trend-following cross entries",   winRateBase: 0.52, rr: 1.8, tradesPerMonth: 18 },
  { id: "rsi_rev",    name: "RSI Mean Reversion",  desc: "RSI <30 buy, >70 sell with ATR-based SL",  winRateBase: 0.58, rr: 1.5, tradesPerMonth: 12 },
  { id: "breakout",   name: "Range Breakout",       desc: "Consolidation range break + retest entry", winRateBase: 0.48, rr: 2.5, tradesPerMonth: 8  },
  { id: "smc",        name: "SMC Order Blocks",     desc: "Smart money order block + FVG entries",    winRateBase: 0.55, rr: 2.0, tradesPerMonth: 10 },
  { id: "sr_bounce",  name: "S&R Bounce",           desc: "Key S&R zone bounce with pin bar confirm", winRateBase: 0.60, rr: 1.4, tradesPerMonth: 15 },
  { id: "macd_div",   name: "MACD Divergence",      desc: "Divergence between price and MACD",        winRateBase: 0.50, rr: 2.2, tradesPerMonth: 7  },
  { id: "custom",     name: "Custom Strategy",      desc: "Define your own rules and parameters",     winRateBase: 0.50, rr: 2.0, tradesPerMonth: 10 },
  { id: "million_usd",name: "Million USD Forex",    desc: "Structure break + retest — 3:1 R:R system", winRateBase: 0.55, rr: 3.0, tradesPerMonth: 6  },
  { id: "slc",        name: "SLC Strategy",         desc: "Stop-loss capture: sweep zones & reverse",  winRateBase: 0.62, rr: 2.2, tradesPerMonth: 8  },
  { id: "fib_ret",    name: "Fibonacci Retracement",desc: "61.8% golden ratio pullback entries",       winRateBase: 0.56, rr: 2.5, tradesPerMonth: 10 },
];

const PERIODS = [
  { id: 1, label: "1 Mo" }, { id: 3, label: "3 Mo" },
  { id: 6, label: "6 Mo" }, { id: 12, label: "1 Yr" },
];
const LOT_OPTIONS = [0.01, 0.05, 0.1, 0.5, 1.0];

// ─── Custom strategy entry types ──────────────────────────────────────────────
type EntryType = "trend" | "reversal" | "breakout" | "scalp";
type RiskLevel = "conservative" | "moderate" | "aggressive";

interface CustomStrategyConfig {
  name:         string;
  entryType:    EntryType;
  entryRules:   string;
  riskLevel:    RiskLevel;
  slPips:       number;
  tpPips:       number;
  tradesPerMo:  number;
}

const RISK_PRESETS: Record<RiskLevel, { wr: number; label: string; color: string }> = {
  conservative: { wr: 0.62, label: "Conservative",  color: "text-[#4ade80]" },
  moderate:     { wr: 0.54, label: "Moderate",       color: "text-amber-400"  },
  aggressive:   { wr: 0.46, label: "Aggressive",     color: "text-[#f87171]" },
};

const ENTRY_DESCRIPTIONS: Record<EntryType, string> = {
  trend:    "Trend-following setups tend to have lower win rates but higher R:R",
  reversal: "Reversal strategies can achieve higher win rates at tighter R:R",
  breakout: "Breakout strategies are lower frequency with wide targets",
  scalp:    "Scalp setups have high frequency and tight risk — good win rates, low R:R",
};

// ─── Seeded RNG & simulation ──────────────────────────────────────────────────
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
}

function runBacktest(strategy: Strategy, symBase: number, pip: number, months: number, lot: number, customSlPips?: number, customTpPips?: number): BacktestResult {
  const seed  = strategy.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) + Math.floor(symBase) + months;
  const rng   = seededRandom(seed);
  const total = Math.round(strategy.tradesPerMonth * months);
  const PIP_VAL = 10;

  const slPips = customSlPips ?? 20;
  const tpPips = customTpPips ?? Math.round(slPips * strategy.rr);

  const trades: BacktestTrade[] = [];
  let equity = 10_000;
  const equityCurve: number[] = [equity];
  let peak = equity, maxDD = 0;
  let winPips = 0, lossPips = 0, wins = 0, losses = 0;

  const REASONS_BY_TYPE: Record<string, [string, string, string, string]> = {
    ema_cross:  ["EMA 9 crossed above 21", "Bullish EMA cross confirmed", "EMA 9 crossed below 21", "Bearish EMA cross on H1"],
    rsi_rev:    ["RSI hit 28 — oversold", "RSI divergence + bounce", "RSI hit 72 — overbought", "Bearish RSI divergence"],
    breakout:   ["Range high breakout + close", "Bull flag breakout", "Range low breakdown", "Bearish breakout confirmed"],
    smc:        ["Bullish order block tap", "Fair value gap + OB entry", "Bearish order block tap", "Bearish FVG + OB rejection"],
    sr_bounce:  ["Key support zone bounce", "Daily S/R with pin bar", "Resistance zone rejection", "Double top at resistance"],
    macd_div:   ["Bullish MACD divergence", "Hidden bullish divergence", "Bearish MACD divergence", "Bearish hidden divergence"],
    custom:     ["Entry criteria met — long", "Setup confirmed — long", "Entry criteria met — short", "Setup confirmed — short"],
    million_usd:["Market structure break + retest — long", "BOS confirmed — bullish continuation", "Market structure break — short", "CHoCH + BOS breakdown — bearish"],
    slc:        ["SL sweep above resistance — long", "Liquidity grab + reversal BUY", "SL sweep below support — short", "Stop hunt + reversal SELL"],
    fib_ret:    ["61.8% fib + OB confluence — long", "Golden ratio bounce — BUY entry", "61.8% fib + supply zone — short", "Golden ratio rejection — SELL entry"],
  };
  const rsns = (REASONS_BY_TYPE[strategy.id] ?? REASONS_BY_TYPE.custom) as [string, string, string, string];

  for (let i = 0; i < total; i++) {
    const noise = (rng() - 0.5) * 0.14;
    const isWin = rng() < strategy.winRateBase + noise;
    const dir: "BUY" | "SELL" = rng() > 0.5 ? "BUY" : "SELL";
    const entry = symBase + (rng() - 0.5) * pip * 100;
    const pips  = isWin
      ? tpPips + (rng() - 0.5) * 4
      : -(slPips + (rng() - 0.5) * 3);
    const exit  = dir === "BUY" ? entry + pips * pip : entry - pips * pip;
    const dollarPnl = pips * lot * PIP_VAL;

    const day  = Math.floor((i / total) * months * 30) + 1;
    const mon  = Math.floor(day / 30) + 1;

    if (isWin) { winPips += Math.abs(pips); wins++; }
    else       { lossPips += Math.abs(pips); losses++; }

    equity = parseFloat((equity + dollarPnl).toFixed(2));
    if (equity > peak) peak = equity;
    const dd = ((peak - equity) / peak) * 100;
    if (dd > maxDD) maxDD = dd;
    equityCurve.push(equity);

    const reason = isWin ? rsns[Math.floor(rng() * 2)] : rsns[2 + Math.floor(rng() * 2)];
    trades.push({ id: i + 1, dir, entry, exit, pips, dollarPnl, outcome: isWin ? "WIN" : "LOSS", time: `M${Math.min(mon, months)} D${(day % 30) || 30}`, reason });
  }

  const winRate    = total ? Math.round((wins / total) * 100) : 0;
  const totalPips  = parseFloat((winPips - lossPips).toFixed(1));
  const totalDollar= parseFloat((equity - 10_000).toFixed(2));
  const profitFact = lossPips > 0 ? parseFloat((winPips / lossPips).toFixed(2)) : 99;
  const avgWin     = wins   ? parseFloat((winPips  / wins   * lot * PIP_VAL).toFixed(2)) : 0;
  const avgLoss    = losses ? parseFloat((lossPips / losses * lot * PIP_VAL).toFixed(2)) : 0;
  const expectancy = parseFloat(((winRate / 100) * avgWin - (1 - winRate / 100) * avgLoss).toFixed(2));
  const returns = equityCurve.slice(1).map((v, i) => (v - equityCurve[i]) / equityCurve[i]);
  const mean    = returns.reduce((a, b) => a + b, 0) / (returns.length || 1);
  const std     = Math.sqrt(returns.reduce((a, b) => a + (b - mean) ** 2, 0) / (returns.length || 1)) || 1;
  const sharpe  = parseFloat(((mean / std) * Math.sqrt(252)).toFixed(2));
  const best    = Math.max(...trades.map(t => t.dollarPnl));
  const worst   = Math.min(...trades.map(t => t.dollarPnl));

  return { trades, winRate, totalPips, totalDollar, maxDrawdown: parseFloat(maxDD.toFixed(2)), profitFactor: profitFact, sharpe, bestTrade: best, worstTrade: worst, avgWin, avgLoss, expectancy, equity: equityCurve };
}

// ─── Mini equity curve ─────────────────────────────────────────────────────────
function EquityCurve({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const w = 260, h = 52;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 2) - 1}`).join(" ");
  const isUp = data[data.length - 1] >= data[0];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ecGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isUp ? "#4ade80" : "#f87171"} stopOpacity="0.15" />
          <stop offset="100%" stopColor={isUp ? "#4ade80" : "#f87171"} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#ecGrad)" />
      <polyline points={pts} fill="none" stroke={isUp ? "#4ade80" : "#f87171"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Custom strategy builder ──────────────────────────────────────────────────
function CustomStrategyBuilder({
  config, onChange,
}: {
  config: CustomStrategyConfig;
  onChange: (c: CustomStrategyConfig) => void;
}) {
  const set = <K extends keyof CustomStrategyConfig>(k: K, v: CustomStrategyConfig[K]) =>
    onChange({ ...config, [k]: v });

  const riskInfo = RISK_PRESETS[config.riskLevel];
  const rr = config.tpPips / (config.slPips || 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 p-3 rounded-2xl bg-slate-900/50 border border-slate-700/60"
    >
      <div className="flex items-center gap-2">
        <PenLine className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={1.5} />
        <span className="text-xs font-bold text-white">Custom Strategy Builder</span>
      </div>

      {/* Strategy name */}
      <div className="flex flex-col gap-1">
        <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Strategy Name</label>
        <input
          type="text" value={config.name} maxLength={40}
          onChange={e => set("name", e.target.value)}
          placeholder="e.g. My London Breakout"
          className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#4ade80]/50 transition-colors placeholder:text-slate-700"
        />
      </div>

      {/* Entry type */}
      <div className="flex flex-col gap-1">
        <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Entry Style</label>
        <div className="grid grid-cols-4 gap-1">
          {(["trend","reversal","breakout","scalp"] as EntryType[]).map(t => (
            <button key={t} onClick={() => set("entryType", t)}
              className={`py-1.5 rounded-lg text-[9px] font-semibold border capitalize transition-all ${
                config.entryType === t
                  ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.4)] text-[#4ade80]"
                  : "bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300"
              }`}>{t}
            </button>
          ))}
        </div>
        <p className="text-[8px] text-slate-600 leading-tight">{ENTRY_DESCRIPTIONS[config.entryType]}</p>
      </div>

      {/* Entry rules textarea */}
      <div className="flex flex-col gap-1">
        <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Entry Rules (describe your setup)</label>
        <textarea
          value={config.entryRules}
          onChange={e => set("entryRules", e.target.value)}
          rows={3}
          placeholder={"e.g.:\n• Enter on EMA 20/50 crossover on H4\n• RSI must confirm above 50 for BUY\n• Only trade during London/NY session"}
          className="bg-slate-900 border border-slate-700 text-slate-300 text-[10px] leading-relaxed rounded-lg px-2.5 py-2 focus:outline-none focus:border-[#4ade80]/40 transition-colors resize-none placeholder:text-slate-700"
        />
      </div>

      {/* SL / TP / Frequency row */}
      <div className="grid grid-cols-3 gap-2">
        {/* Stop Loss */}
        <div className="flex flex-col gap-1">
          <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Stop Loss</label>
          <div className="flex items-center gap-1">
            <button onClick={() => set("slPips", Math.max(5, config.slPips - 5))}
              className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs flex items-center justify-center hover:bg-slate-800 transition-all">−</button>
            <span className="font-mono text-xs font-bold text-[#f87171] w-8 text-center tabular-nums">{config.slPips}</span>
            <button onClick={() => set("slPips", Math.min(200, config.slPips + 5))}
              className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs flex items-center justify-center hover:bg-slate-800 transition-all">+</button>
          </div>
          <span className="text-[7px] text-slate-700">pips SL</span>
        </div>

        {/* Take Profit */}
        <div className="flex flex-col gap-1">
          <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Take Profit</label>
          <div className="flex items-center gap-1">
            <button onClick={() => set("tpPips", Math.max(5, config.tpPips - 5))}
              className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs flex items-center justify-center hover:bg-slate-800 transition-all">−</button>
            <span className="font-mono text-xs font-bold text-[#4ade80] w-8 text-center tabular-nums">{config.tpPips}</span>
            <button onClick={() => set("tpPips", Math.min(500, config.tpPips + 5))}
              className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs flex items-center justify-center hover:bg-slate-800 transition-all">+</button>
          </div>
          <span className="text-[7px] text-slate-700">R:R {rr.toFixed(1)}x</span>
        </div>

        {/* Trades per month */}
        <div className="flex flex-col gap-1">
          <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Signals/Mo</label>
          <div className="flex items-center gap-1">
            <button onClick={() => set("tradesPerMo", Math.max(1, config.tradesPerMo - 1))}
              className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs flex items-center justify-center hover:bg-slate-800 transition-all">−</button>
            <span className="font-mono text-xs font-bold text-slate-300 w-8 text-center tabular-nums">{config.tradesPerMo}</span>
            <button onClick={() => set("tradesPerMo", Math.min(60, config.tradesPerMo + 1))}
              className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-xs flex items-center justify-center hover:bg-slate-800 transition-all">+</button>
          </div>
          <span className="text-[7px] text-slate-700">per month</span>
        </div>
      </div>

      {/* Risk Level */}
      <div className="flex flex-col gap-1">
        <label className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Risk / Expectation Level</label>
        <div className="grid grid-cols-3 gap-1.5">
          {(["conservative","moderate","aggressive"] as RiskLevel[]).map(r => {
            const info = RISK_PRESETS[r];
            return (
              <button key={r} onClick={() => set("riskLevel", r)}
                className={`py-2 rounded-xl border flex flex-col items-center gap-0.5 transition-all ${
                  config.riskLevel === r
                    ? "bg-slate-800 border-slate-600"
                    : "bg-slate-900 border-slate-800 hover:border-slate-700"
                }`}>
                <span className={`text-[9px] font-bold ${info.color}`}>{info.label}</span>
                <span className="text-[7px] text-slate-600">~{Math.round(info.wr * 100)}% WR</span>
              </button>
            );
          })}
        </div>
        <p className="text-[8px] text-slate-600 leading-tight">
          This calibrates the simulation's expected win rate based on your strategy's edge quality
        </p>
      </div>
    </motion.div>
  );
}

// ─── Main BacktestPanel ───────────────────────────────────────────────────────
interface Props { symLabel: string; symBase: number; symPip: number; }

export default function BacktestPanel({ symLabel, symBase, symPip }: Props) {
  const [stratId,    setStratId]    = useState(STRATEGIES[0].id);
  const [periodMo,   setPeriodMo]   = useState(3);
  const [lot,        setLot]        = useState(0.1);
  const [result,     setResult]     = useState<BacktestResult | null>(null);
  const [running,    setRunning]    = useState(false);
  const [showLog,    setShowLog]    = useState(false);
  const [logPage,    setLogPage]    = useState(0);
  const [customCfg,  setCustomCfg]  = useState<CustomStrategyConfig>({
    name: "", entryType: "trend", entryRules: "",
    riskLevel: "moderate", slPips: 20, tpPips: 40, tradesPerMo: 10,
  });

  const PAGE_SIZE = 15;
  const isCustom  = stratId === "custom";
  const strat = useMemo((): Strategy => {
    const found = STRATEGIES.find(s => s.id === stratId)!;
    if (!isCustom) return found;
    const riskWR = RISK_PRESETS[customCfg.riskLevel].wr;
    const typeRR: Record<EntryType, number> = { trend: 2.0, reversal: 1.4, breakout: 2.5, scalp: 1.2 };
    return {
      id: "custom",
      name: customCfg.name || "Custom Strategy",
      desc: customCfg.entryRules.slice(0, 80) || "User-defined strategy",
      winRateBase: riskWR,
      rr: typeRR[customCfg.entryType],
      tradesPerMonth: customCfg.tradesPerMo,
    };
  }, [stratId, isCustom, customCfg]);

  const run = useCallback(() => {
    playClick();
    setRunning(true);
    setResult(null);
    setTimeout(() => {
      const slPips = isCustom ? customCfg.slPips : undefined;
      const tpPips = isCustom ? customCfg.tpPips : undefined;
      const r = runBacktest(strat, symBase, symPip, periodMo, lot, slPips, tpPips);
      setResult(r);
      setRunning(false);
      setShowLog(false);
      setLogPage(0);
      r.totalDollar >= 0 ? playLevelComplete() : playTradingLoss();
    }, 900);
  }, [strat, symBase, symPip, periodMo, lot, isCustom, customCfg]);

  const logPages = result ? Math.ceil(result.trades.length / PAGE_SIZE) : 0;
  const logSlice = result ? result.trades.slice(logPage * PAGE_SIZE, (logPage + 1) * PAGE_SIZE) : [];

  const ratingColor = (wr: number) => wr >= 60 ? "text-[#4ade80]" : wr >= 50 ? "text-amber-400" : "text-[#f87171]";
  const ratingLabel = (wr: number) => wr >= 60 ? "Strong" : wr >= 50 ? "Moderate" : "Weak";

  return (
    <div className="h-full flex flex-col bg-[#040c1a] overflow-hidden">

      {/* Config row */}
      <div className="flex items-start gap-3 px-3 pt-2.5 pb-2 border-b border-slate-800 shrink-0 flex-wrap">

        {/* Strategy picker */}
        <div className="flex flex-col gap-1 min-w-[160px]">
          <span className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Strategy</span>
          <div className="relative">
            <select value={stratId} onChange={e => { playClick(); setStratId(e.target.value); setResult(null); }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 pr-6 appearance-none focus:outline-none focus:border-[#4ade80]/40 transition-colors cursor-pointer">
              {STRATEGIES.map(s => (
                <option key={s.id} value={s.id}>
                  {s.id === "custom" ? "✦ Custom Strategy" : s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600 pointer-events-none" strokeWidth={2} />
          </div>
          {!isCustom && <p className="text-[8px] text-slate-600 leading-tight max-w-[160px]">{strat.desc}</p>}
        </div>

        {/* Period */}
        <div className="flex flex-col gap-1">
          <span className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Period</span>
          <div className="flex gap-1">
            {PERIODS.map(p => (
              <button key={p.id} onClick={() => { playClick(); setPeriodMo(p.id); setResult(null); }}
                className={`px-2 py-1.5 rounded-lg text-[9px] font-semibold border transition-all ${periodMo === p.id ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.35)] text-[#4ade80]" : "bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300"}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lot */}
        <div className="flex flex-col gap-1">
          <span className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Lot Size</span>
          <div className="flex gap-1">
            {LOT_OPTIONS.map(l => (
              <button key={l} onClick={() => { playClick(); setLot(l); setResult(null); }}
                className={`px-2 py-1.5 rounded-lg text-[9px] font-semibold border transition-all ${lot === l ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.35)] text-[#4ade80]" : "bg-slate-900 border-slate-700 text-slate-500 hover:text-slate-300"}`}>
                {l}
              </button>
            ))}
          </div>
          <p className="text-[8px] text-slate-700">~{Math.round(strat.tradesPerMonth * periodMo)} trades · {symLabel}</p>
        </div>

        {/* Run button */}
        <div className="flex flex-col justify-end gap-1 ml-auto">
          <button onClick={run} disabled={running}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[rgba(74,222,128,0.18)] to-[rgba(34,211,238,0.1)] border border-[rgba(74,222,128,0.4)] text-[#4ade80] font-bold text-sm hover:from-[rgba(74,222,128,0.25)] hover:border-[rgba(74,222,128,0.6)] transition-all disabled:opacity-40 shadow-[0_0_20px_rgba(74,222,128,0.1)]">
            {running
              ? <span className="w-4 h-4 border-2 border-[#4ade80]/30 border-t-[#4ade80] rounded-full animate-spin" />
              : <Play className="w-4 h-4" strokeWidth={2} />}
            {running ? "Running…" : "Run Backtest"}
          </button>
          {result && (
            <button onClick={() => { playClick(); setResult(null); }}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-400 text-[8px] justify-center transition-colors">
              <RotateCcw className="w-2.5 h-2.5" strokeWidth={2} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">

          {/* Custom strategy builder panel */}
          {!running && !result && isCustom && (
            <motion.div key="custom-builder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="p-3">
              <CustomStrategyBuilder config={customCfg} onChange={c => { setCustomCfg(c); setResult(null); }} />
            </motion.div>
          )}

          {/* Empty state for preset */}
          {!running && !result && !isCustom && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center py-8">
              <div className="w-12 h-12 rounded-2xl bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.12)] flex items-center justify-center">
                <Activity className="w-6 h-6 text-slate-600" strokeWidth={1.5} />
              </div>
              <div>
                <div className="text-slate-400 text-sm font-semibold">Backtest Engine Ready</div>
                <div className="text-slate-600 text-xs mt-1 leading-relaxed">
                  Select a preset strategy or choose <span className="text-[#4ade80]">Custom Strategy</span> to define your own rules
                </div>
              </div>
            </motion.div>
          )}

          {/* Running */}
          {running && (
            <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-3 py-8">
              <div className="w-8 h-8 border-2 border-[rgba(74,222,128,0.2)] border-t-[#4ade80] rounded-full animate-spin" />
              <div className="text-slate-400 text-sm font-semibold">Simulating {strat.name}…</div>
              <div className="text-slate-600 text-xs">{Math.round(strat.tradesPerMonth * periodMo)} trades on {symLabel} over {periodMo}mo</div>
            </motion.div>
          )}

          {/* Results */}
          {!running && result && (
            <motion.div key="results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-3 p-3">

              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-white font-bold text-sm">{strat.name}</div>
                  <div className="text-slate-600 text-[9px] mt-0.5">{symLabel} · {periodMo}mo · {result.trades.length} trades · {lot} lot</div>
                  {isCustom && customCfg.entryRules && (
                    <div className="text-slate-700 text-[8px] mt-1 max-w-xs line-clamp-2 leading-relaxed">{customCfg.entryRules}</div>
                  )}
                </div>
                <div className="text-right">
                  <div className={`font-mono font-black text-xl tabular-nums ${result.totalDollar >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                    {result.totalDollar >= 0 ? "+" : ""}${result.totalDollar.toFixed(2)}
                  </div>
                  <div className={`text-[9px] font-medium ${result.totalDollar >= 0 ? "text-[#4ade80]/50" : "text-[#f87171]/50"}`}>Net P&L on $10,000</div>
                </div>
              </div>

              {/* Equity curve */}
              <div className="rounded-xl bg-slate-900/40 border border-slate-800 p-3">
                <div className="text-[8px] font-semibold uppercase tracking-widest text-slate-600 mb-2">Equity Curve</div>
                <EquityCurve data={result.equity} />
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: "Win Rate",      val: `${result.winRate}%`,                                  color: ratingColor(result.winRate), sub: ratingLabel(result.winRate),    Icon: Target    },
                  { label: "Total Pips",    val: `${result.totalPips >= 0 ? "+" : ""}${result.totalPips}`, color: result.totalPips >= 0 ? "text-[#4ade80]" : "text-[#f87171]", sub: "pips",         Icon: TrendingUp },
                  { label: "Max Drawdown",  val: `${result.maxDrawdown.toFixed(1)}%`,                   color: result.maxDrawdown > 20 ? "text-[#f87171]" : result.maxDrawdown > 10 ? "text-amber-400" : "text-[#4ade80]", sub: "drawdown", Icon: TrendingDown },
                  { label: "Profit Factor", val: result.profitFactor >= 99 ? "∞" : result.profitFactor.toFixed(2), color: result.profitFactor >= 1.5 ? "text-[#4ade80]" : result.profitFactor >= 1 ? "text-amber-400" : "text-[#f87171]", sub: "factor", Icon: BarChart2 },
                  { label: "Sharpe",        val: result.sharpe.toFixed(2),                              color: result.sharpe >= 1 ? "text-[#4ade80]" : result.sharpe >= 0 ? "text-amber-400" : "text-[#f87171]", sub: "annualized", Icon: Activity },
                  { label: "Expectancy",    val: `$${result.expectancy.toFixed(2)}`,                    color: result.expectancy >= 0 ? "text-[#4ade80]" : "text-[#f87171]",    sub: "per trade",    Icon: Zap       },
                  { label: "Avg Win",       val: `$${result.avgWin.toFixed(2)}`,                        color: "text-[#4ade80]",                                                  sub: "per winner",   Icon: TrendingUp },
                  { label: "Avg Loss",      val: `$${result.avgLoss.toFixed(2)}`,                       color: "text-[#f87171]",                                                  sub: "per loser",    Icon: ShieldCheck },
                ].map(s => (
                  <div key={s.label} className="bg-slate-900/50 border border-slate-800 rounded-xl p-2 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1">
                      <s.Icon className="w-2.5 h-2.5 text-slate-600" strokeWidth={1.5} />
                      <span className="text-[7px] text-slate-600 uppercase tracking-widest">{s.label}</span>
                    </div>
                    <div className={`font-mono font-black text-sm tabular-nums ${s.color}`}>{s.val}</div>
                    <div className="text-[7px] text-slate-700">{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* Win/Loss bar */}
              <div className="rounded-xl bg-slate-900/40 border border-slate-800 p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[8px] font-semibold uppercase tracking-widest text-slate-600">Win / Loss Ratio</span>
                  <div className="flex items-center gap-3 text-[8px]">
                    <span className="text-[#4ade80] font-bold">{result.trades.filter(t => t.outcome === "WIN").length}W</span>
                    <span className="text-[#f87171] font-bold">{result.trades.filter(t => t.outcome === "LOSS").length}L</span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex">
                  <motion.div className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full"
                    initial={{ width: 0 }} animate={{ width: `${result.winRate}%` }} transition={{ duration: 0.7, ease: "easeOut" }} />
                </div>
              </div>

              {/* Feedback / insights */}
              <div className="rounded-xl bg-[#0D1F0D]/60 border border-[rgba(74,222,128,0.15)] p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <Sliders className="w-3 h-3 text-[#4ade80]" strokeWidth={1.5} />
                  <span className="text-[8px] font-semibold uppercase tracking-widest text-[#4ade80]">Strategy Feedback</span>
                </div>
                <p className="text-slate-300 text-[10px] leading-relaxed">
                  {result.profitFactor >= 1.5 && result.winRate >= 50
                    ? `Strong edge detected. A profit factor of ${result.profitFactor.toFixed(2)} with ${result.winRate}% win rate is viable for live trading — provided drawdown (${result.maxDrawdown.toFixed(1)}%) is within your tolerance.`
                    : result.profitFactor >= 1 && result.winRate >= 45
                    ? `Marginal edge. The strategy is theoretically profitable but requires discipline and strict risk management. Focus on improving R:R or entry accuracy.`
                    : `The strategy shows a negative expectancy over this period. Consider refining entry criteria, tightening stop losses, or increasing your take-profit targets before risking real capital.`
                  }
                  {result.maxDrawdown > 20 && " Warning: Maximum drawdown exceeds 20% — position sizing should be reduced."}
                </p>
              </div>

              {/* Trade log toggle */}
              <button onClick={() => { playClick(); setShowLog(v => !v); }}
                className="flex items-center justify-between w-full px-3 py-2 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all">
                <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-widest">
                  Trade Log ({result.trades.length} trades)
                </span>
                {showLog ? <ChevronUp className="w-3 h-3 text-slate-600" strokeWidth={2} /> : <ChevronDown className="w-3 h-3 text-slate-600" strokeWidth={2} />}
              </button>

              <AnimatePresence>
                {showLog && (
                  <motion.div key="log" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="rounded-xl border border-slate-800 overflow-hidden">
                      <div className="grid grid-cols-[44px_30px_52px_52px_46px_54px_1fr] gap-0 px-2.5 py-1.5 bg-slate-900/80 border-b border-slate-800">
                        {["TIME","DIR","ENTRY","EXIT","PIPS","P&L","SIGNAL"].map(h => (
                          <span key={h} className="text-[7px] font-bold uppercase tracking-widest text-slate-700">{h}</span>
                        ))}
                      </div>
                      {logSlice.map(t => (
                        <div key={t.id}
                          className="grid grid-cols-[44px_30px_52px_52px_46px_54px_1fr] gap-0 px-2.5 py-1.5 border-b border-slate-900/50 text-[10px]">
                          <span className="text-slate-600 font-mono">{t.time}</span>
                          <span className={`font-black ${t.dir === "BUY" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.dir[0]}</span>
                          <span className="text-slate-500 font-mono tabular-nums">{t.entry.toFixed(2)}</span>
                          <span className={`font-mono tabular-nums ${t.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.exit.toFixed(2)}</span>
                          <span className={`font-mono font-bold tabular-nums ${t.pips >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.pips >= 0 ? "+" : ""}{t.pips.toFixed(1)}p</span>
                          <span className={`font-mono font-bold tabular-nums ${t.dollarPnl >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.dollarPnl >= 0 ? "+" : ""}${t.dollarPnl.toFixed(2)}</span>
                          <span className="text-slate-600 truncate">{t.reason}</span>
                        </div>
                      ))}
                    </div>
                    {logPages > 1 && (
                      <div className="flex items-center justify-center gap-2 mt-2">
                        <button onClick={() => setLogPage(p => Math.max(0, p - 1))} disabled={logPage === 0}
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-600 hover:text-slate-300 text-xs disabled:opacity-30 transition-all">←</button>
                        <span className="text-[9px] text-slate-600 tabular-nums">{logPage + 1} / {logPages}</span>
                        <button onClick={() => setLogPage(p => Math.min(logPages - 1, p + 1))} disabled={logPage === logPages - 1}
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-600 hover:text-slate-300 text-xs disabled:opacity-30 transition-all">→</button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
