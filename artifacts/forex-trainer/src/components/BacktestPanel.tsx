import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, RotateCcw, TrendingUp, TrendingDown, BarChart2, Target, ShieldCheck, Zap, ChevronDown, ChevronUp, Activity } from "lucide-react";
import { playClick, playLevelComplete, playTradingLoss } from "../utils/sounds";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Strategy {
  id: string;
  name: string;
  desc: string;
  winRateBase: number;
  rr: number;
  tradesPerMonth: number;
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

const STRATEGIES: Strategy[] = [
  { id: "ema_cross",   name: "EMA Crossover",          desc: "EMA 9/21 cross signals trend entries", winRateBase: 0.52, rr: 1.8, tradesPerMonth: 18 },
  { id: "rsi_rev",     name: "RSI Mean Reversion",      desc: "RSI <30 buy, >70 sell with SL/TP",     winRateBase: 0.58, rr: 1.5, tradesPerMonth: 12 },
  { id: "breakout",    name: "Range Breakout",           desc: "Consolidation range break + retest",   winRateBase: 0.48, rr: 2.5, tradesPerMonth: 8  },
  { id: "smc",         name: "SMC Order Blocks",         desc: "Smart money order block entries",       winRateBase: 0.55, rr: 2.0, tradesPerMonth: 10 },
  { id: "sr_bounce",   name: "S&R Bounce",               desc: "Support/resistance zone bounces",      winRateBase: 0.60, rr: 1.4, tradesPerMonth: 15 },
  { id: "macd_div",    name: "MACD Divergence",          desc: "Divergence between price & MACD",      winRateBase: 0.50, rr: 2.2, tradesPerMonth: 7  },
];
const PERIODS = [
  { id: 1,  label: "1 Month"  },
  { id: 3,  label: "3 Months" },
  { id: 6,  label: "6 Months" },
  { id: 12, label: "1 Year"   },
];
const LOT_OPTIONS = [0.01, 0.05, 0.1, 0.5, 1.0];

// ─── Seeded RNG ────────────────────────────────────────────────────────────────
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
}

// ─── Simulate backtest ─────────────────────────────────────────────────────────
function runBacktest(strategy: Strategy, symBase: number, pip: number, months: number, lot: number): BacktestResult {
  const seed  = strategy.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) + Math.floor(symBase);
  const rng   = seededRandom(seed);
  const total = Math.round(strategy.tradesPerMonth * months);
  const PIP_VAL = 10; // $10/pip/lot

  const trades: BacktestTrade[] = [];
  let equity = 10_000;
  const equityCurve: number[] = [equity];
  let peak = equity;
  let maxDD = 0;
  let winPips = 0, lossPips = 0, wins = 0, losses = 0;

  const slPips = 20, tpPips = Math.round(slPips * strategy.rr);
  const reasons = {
    ema_cross: ["EMA 9 crossed above EMA 21", "Bullish crossover confirmed", "EMA 9 crossed below EMA 21", "Bearish crossover on 1H"],
    rsi_rev:   ["RSI reached 28 – oversold", "RSI divergence + bounce", "RSI hit 72 – overbought", "Bearish RSI divergence"],
    breakout:  ["Range high breakout + close", "Bull flag breakout on 4H", "Range low breakdown", "Bearish breakout confirmed"],
    smc:       ["Bullish order block tap", "Fair value gap + OB entry", "Bearish order block tap", "Bearish FVG + OB rejection"],
    sr_bounce: ["Key support zone bounce", "Daily S/R with pin bar", "Resistance zone rejection", "Double top at resistance"],
    macd_div:  ["Bullish MACD divergence", "Hidden bullish divergence", "Bearish MACD divergence", "Bearish hidden divergence"],
  };
  const rsns = reasons[strategy.id as keyof typeof reasons] ?? reasons.ema_cross;

  for (let i = 0; i < total; i++) {
    const noise = (rng() - 0.5) * 0.14;
    const isWin = rng() < strategy.winRateBase + noise;
    const dir: "BUY" | "SELL" = rng() > 0.5 ? "BUY" : "SELL";
    const entryOffset = (rng() - 0.5) * pip * 100;
    const entry = symBase + entryOffset;
    const pips = isWin
      ? tpPips + (rng() - 0.5) * 5
      : -(slPips + (rng() - 0.5) * 3);
    const exit = dir === "BUY" ? entry + pips * pip : entry - pips * pip;
    const dollarPnl = pips * lot * PIP_VAL;
    const day  = Math.floor((i / total) * months * 30) + 1;
    const mon  = Math.floor(day / 30) + 1;
    const time = `M${Math.min(mon, months)} D${(day % 30) || 30}`;

    if (isWin) { winPips += Math.abs(pips); wins++; }
    else       { lossPips += Math.abs(pips); losses++; }

    equity = parseFloat((equity + dollarPnl).toFixed(2));
    if (equity > peak) peak = equity;
    const dd = ((peak - equity) / peak) * 100;
    if (dd > maxDD) maxDD = dd;
    equityCurve.push(equity);

    const reason = isWin ? rsns[Math.floor(rng() * 2)] : rsns[2 + Math.floor(rng() * 2)];
    trades.push({ id: i + 1, dir, entry, exit, pips, dollarPnl, outcome: isWin ? "WIN" : "LOSS", time, reason });
  }

  const winRate    = total ? Math.round((wins / total) * 100) : 0;
  const totalPips  = parseFloat((winPips - lossPips).toFixed(1));
  const totalDollar= parseFloat((equity - 10_000).toFixed(2));
  const profitFact = lossPips > 0 ? parseFloat((winPips / lossPips).toFixed(2)) : 99;
  const avgWin     = wins    ? parseFloat((winPips  / wins   * lot * PIP_VAL).toFixed(2)) : 0;
  const avgLoss    = losses  ? parseFloat((lossPips / losses * lot * PIP_VAL).toFixed(2)) : 0;
  const expectancy = parseFloat(((winRate / 100) * avgWin - (1 - winRate / 100) * avgLoss).toFixed(2));

  const returns = equityCurve.slice(1).map((v, i) => (v - equityCurve[i]) / equityCurve[i]);
  const mean    = returns.reduce((a, b) => a + b, 0) / returns.length;
  const std     = Math.sqrt(returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length) || 1;
  const sharpe  = parseFloat(((mean / std) * Math.sqrt(252)).toFixed(2));

  const bestTrade  = Math.max(...trades.map(t => t.dollarPnl));
  const worstTrade = Math.min(...trades.map(t => t.dollarPnl));

  return { trades, winRate, totalPips, totalDollar, maxDrawdown: parseFloat(maxDD.toFixed(2)), profitFactor: profitFact, sharpe, bestTrade, worstTrade, avgWin, avgLoss, expectancy, equity: equityCurve };
}

// ─── Mini equity curve ─────────────────────────────────────────────────────────
function EquityCurve({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const w = 240, h = 48;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
  const isUp = data[data.length - 1] >= data[0];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={isUp ? "#4ade80" : "#f87171"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={isUp ? "rgba(74,222,128,0.06)" : "rgba(248,113,113,0.06)"} />
    </svg>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
interface Props {
  symLabel: string;
  symBase: number;
  symPip: number;
}

export default function BacktestPanel({ symLabel, symBase, symPip }: Props) {
  const [stratId,   setStratId]   = useState(STRATEGIES[0].id);
  const [periodMo,  setPeriodMo]  = useState(3);
  const [lot,       setLot]       = useState(0.1);
  const [result,    setResult]    = useState<BacktestResult | null>(null);
  const [running,   setRunning]   = useState(false);
  const [showLog,   setShowLog]   = useState(false);
  const [logPage,   setLogPage]   = useState(0);
  const PAGE_SIZE = 15;

  const strat = useMemo(() => STRATEGIES.find(s => s.id === stratId)!, [stratId]);

  const run = useCallback(() => {
    playClick();
    setRunning(true);
    setResult(null);
    setTimeout(() => {
      const r = runBacktest(strat, symBase, symPip, periodMo, lot);
      setResult(r);
      setRunning(false);
      setShowLog(false);
      setLogPage(0);
      r.totalDollar >= 0 ? playLevelComplete() : playTradingLoss();
    }, 900);
  }, [strat, symBase, symPip, periodMo, lot]);

  const logPages = result ? Math.ceil(result.trades.length / PAGE_SIZE) : 0;
  const logSlice = result ? result.trades.slice(logPage * PAGE_SIZE, (logPage + 1) * PAGE_SIZE) : [];

  const ratingColor = (wr: number) => wr >= 60 ? "text-[#4ade80]" : wr >= 50 ? "text-amber-400" : "text-[#f87171]";
  const ratingLabel = (wr: number) => wr >= 60 ? "Strong" : wr >= 50 ? "Moderate" : "Weak";

  return (
    <div className="h-full flex flex-col bg-[#040c1a] overflow-hidden">

      {/* Config row */}
      <div className="flex items-start gap-3 px-3 pt-2.5 pb-2 border-b border-slate-800 shrink-0 flex-wrap">

        {/* Strategy */}
        <div className="flex flex-col gap-1 min-w-[160px]">
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">Strategy</span>
          <div className="relative">
            <select value={stratId} onChange={e => { playClick(); setStratId(e.target.value); setResult(null); }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg px-2.5 py-1.5 pr-6 appearance-none focus:outline-none focus:border-[#4ade80]/40 transition-colors cursor-pointer">
              {STRATEGIES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600 pointer-events-none" strokeWidth={2} />
          </div>
          <p className="text-[8px] text-slate-600 leading-tight max-w-[160px]">{strat.desc}</p>
        </div>

        {/* Period */}
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">Period</span>
          <div className="flex gap-1">
            {PERIODS.map(p => (
              <button key={p.id} onClick={() => { playClick(); setPeriodMo(p.id); setResult(null); }}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${periodMo === p.id ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.35)] text-[#4ade80]" : "bg-slate-900 border-slate-800 text-slate-600 hover:text-slate-400"}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lot */}
        <div className="flex flex-col gap-1">
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">Lot Size</span>
          <div className="flex gap-1">
            {LOT_OPTIONS.map(l => (
              <button key={l} onClick={() => { playClick(); setLot(l); setResult(null); }}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all ${lot === l ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.35)] text-[#4ade80]" : "bg-slate-900 border-slate-800 text-slate-600 hover:text-slate-400"}`}>
                {l}
              </button>
            ))}
          </div>
          <p className="text-[8px] text-slate-700">~{Math.round(strat.tradesPerMonth * periodMo)} signals on {symLabel}</p>
        </div>

        {/* Run */}
        <div className="flex flex-col justify-end gap-1 ml-auto">
          <button onClick={run} disabled={running}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[rgba(74,222,128,0.18)] to-[rgba(34,211,238,0.12)] border border-[rgba(74,222,128,0.4)] text-[#4ade80] font-bold text-sm hover:from-[rgba(74,222,128,0.25)] hover:to-[rgba(34,211,238,0.18)] transition-all disabled:opacity-40 shadow-[0_0_20px_rgba(74,222,128,0.12)]">
            {running
              ? <span className="w-4 h-4 border-2 border-[#4ade80]/30 border-t-[#4ade80] rounded-full animate-spin" />
              : <Play className="w-4 h-4" strokeWidth={2} />}
            {running ? "Running..." : "Run Backtest"}
          </button>
          {result && (
            <button onClick={() => { playClick(); setResult(null); }}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-400 text-[9px] justify-center transition-colors">
              <RotateCcw className="w-2.5 h-2.5" strokeWidth={2} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Results area */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">

          {/* Running spinner */}
          {running && (
            <motion.div key="running" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-3">
              <div className="w-8 h-8 border-2 border-[rgba(74,222,128,0.2)] border-t-[#4ade80] rounded-full animate-spin" />
              <div className="text-slate-400 text-sm font-semibold">Simulating {strat.name}…</div>
              <div className="text-slate-600 text-xs">{Math.round(strat.tradesPerMonth * periodMo)} trades on {symLabel}</div>
            </motion.div>
          )}

          {/* Empty state */}
          {!running && !result && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[rgba(74,222,128,0.06)] border border-[rgba(74,222,128,0.15)] flex items-center justify-center">
                <Activity className="w-6 h-6 text-slate-600" strokeWidth={1.5} />
              </div>
              <div>
                <div className="text-slate-400 text-sm font-semibold">Backtest Engine Ready</div>
                <div className="text-slate-600 text-xs mt-1">Select a strategy and click Run to simulate historical performance</div>
              </div>
            </motion.div>
          )}

          {/* Results */}
          {!running && result && (
            <motion.div key="results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-3 p-3">

              {/* Summary header */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-bold text-sm">{strat.name} — {symLabel}</div>
                  <div className="text-slate-600 text-[9px] mt-0.5">
                    {periodMo}mo · {result.trades.length} trades · {lot} lot
                  </div>
                </div>
                <div className={`text-right`}>
                  <div className={`font-mono font-black text-xl tabular-nums ${result.totalDollar >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                    {result.totalDollar >= 0 ? "+" : ""}${result.totalDollar.toFixed(2)}
                  </div>
                  <div className={`text-[9px] font-semibold ${result.totalDollar >= 0 ? "text-[#4ade80]/50" : "text-[#f87171]/50"}`}>
                    Net P&L on $10,000
                  </div>
                </div>
              </div>

              {/* Equity curve */}
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3">
                <div className="text-[9px] font-semibold uppercase tracking-widest text-slate-600 mb-2">Equity Curve</div>
                <EquityCurve data={result.equity} />
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Win Rate", val: `${result.winRate}%`, color: ratingColor(result.winRate), sub: ratingLabel(result.winRate), Icon: Target },
                  { label: "Total Pips", val: `${result.totalPips >= 0 ? "+" : ""}${result.totalPips}`, color: result.totalPips >= 0 ? "text-[#4ade80]" : "text-[#f87171]", sub: "pips", Icon: TrendingUp },
                  { label: "Max DD", val: `${result.maxDrawdown.toFixed(1)}%`, color: result.maxDrawdown > 20 ? "text-[#f87171]" : result.maxDrawdown > 10 ? "text-amber-400" : "text-[#4ade80]", sub: "drawdown", Icon: TrendingDown },
                  { label: "Profit Factor", val: result.profitFactor >= 99 ? "∞" : result.profitFactor.toFixed(2), color: result.profitFactor >= 1.5 ? "text-[#4ade80]" : result.profitFactor >= 1 ? "text-amber-400" : "text-[#f87171]", sub: "factor", Icon: BarChart2 },
                  { label: "Sharpe Ratio", val: result.sharpe.toFixed(2), color: result.sharpe >= 1 ? "text-[#4ade80]" : result.sharpe >= 0 ? "text-amber-400" : "text-[#f87171]", sub: "annualized", Icon: Activity },
                  { label: "Expectancy", val: `$${result.expectancy.toFixed(2)}`, color: result.expectancy >= 0 ? "text-[#4ade80]" : "text-[#f87171]", sub: "per trade", Icon: Zap },
                  { label: "Avg Win", val: `$${result.avgWin.toFixed(2)}`, color: "text-[#4ade80]", sub: "avg profit", Icon: TrendingUp },
                  { label: "Avg Loss", val: `$${result.avgLoss.toFixed(2)}`, color: "text-[#f87171]", sub: "avg loss", Icon: ShieldCheck },
                ].map(s => (
                  <div key={s.label} className="bg-slate-900/60 border border-slate-800 rounded-xl p-2.5 flex flex-col gap-1">
                    <div className="flex items-center gap-1">
                      <s.Icon className="w-3 h-3 text-slate-600" strokeWidth={1.5} />
                      <span className="text-[8px] text-slate-600 uppercase tracking-widest">{s.label}</span>
                    </div>
                    <div className={`font-mono font-black text-sm tabular-nums ${s.color}`}>{s.val}</div>
                    <div className="text-[8px] text-slate-700">{s.sub}</div>
                  </div>
                ))}
              </div>

              {/* Win/Loss bar */}
              <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-600">Win vs Loss Distribution</span>
                  <div className="flex items-center gap-3 text-[9px]">
                    <span className="text-[#4ade80] font-bold">{result.trades.filter(t => t.outcome === "WIN").length}W</span>
                    <span className="text-[#f87171] font-bold">{result.trades.filter(t => t.outcome === "LOSS").length}L</span>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden flex">
                  <motion.div className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full"
                    initial={{ width: 0 }} animate={{ width: `${result.winRate}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
                </div>
              </div>

              {/* Trade log toggle */}
              <button onClick={() => { playClick(); setShowLog(v => !v); }}
                className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                  Trade Log ({result.trades.length} trades)
                </span>
                {showLog ? <ChevronUp className="w-3.5 h-3.5 text-slate-600" strokeWidth={2} /> : <ChevronDown className="w-3.5 h-3.5 text-slate-600" strokeWidth={2} />}
              </button>

              <AnimatePresence>
                {showLog && (
                  <motion.div key="log" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="rounded-xl border border-slate-800 overflow-hidden">
                      <div className="grid grid-cols-[48px_32px_52px_52px_48px_56px_1fr] gap-0 px-2.5 py-1.5 bg-slate-900/80 border-b border-slate-800">
                        {["TIME","DIR","ENTRY","EXIT","PIPS","P&L","SIGNAL"].map(h => (
                          <span key={h} className="text-[8px] font-bold uppercase tracking-widest text-slate-700">{h}</span>
                        ))}
                      </div>
                      {logSlice.map(t => (
                        <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className={`grid grid-cols-[48px_32px_52px_52px_48px_56px_1fr] gap-0 px-2.5 py-1.5 border-b border-slate-900/50 text-[10px] ${t.outcome === "WIN" ? "hover:bg-[rgba(74,222,128,0.03)]" : "hover:bg-[rgba(248,113,113,0.03)]"}`}>
                          <span className="text-slate-600 font-mono">{t.time}</span>
                          <span className={`font-black ${t.dir === "BUY" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.dir}</span>
                          <span className="text-slate-500 font-mono">{t.entry.toFixed(2)}</span>
                          <span className={`font-mono ${t.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.exit.toFixed(2)}</span>
                          <span className={`font-mono font-bold ${t.pips >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.pips >= 0 ? "+" : ""}{t.pips.toFixed(1)}p</span>
                          <span className={`font-mono font-bold ${t.dollarPnl >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>{t.dollarPnl >= 0 ? "+" : ""}${t.dollarPnl.toFixed(2)}</span>
                          <span className="text-slate-600 truncate">{t.reason}</span>
                        </motion.div>
                      ))}
                    </div>
                    {logPages > 1 && (
                      <div className="flex items-center justify-center gap-2 mt-2">
                        <button onClick={() => setLogPage(p => Math.max(0, p - 1))} disabled={logPage === 0}
                          className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-600 hover:text-slate-300 text-xs disabled:opacity-30 transition-all">←</button>
                        <span className="text-[10px] text-slate-600">{logPage + 1} / {logPages}</span>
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
