import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LiveChart from "../components/LiveChart";
import MentorChat, { type ChartAction } from "../components/MentorChat";
import ChartOverlay, { type ChartLine } from "../components/ChartOverlay";
import { playTradingLoss, playClick, playLevelComplete } from "../utils/sounds";
import { submitTrade } from "../lib/api";

// ─── Data ─────────────────────────────────────────────────────────────────────
const SYMBOLS = [
  { id: "OANDA:XAUUSD",    label: "XAU/USD", cat: "Metals",  base: 2318.50, pip: 0.10,   dec: 2, sp: 0.15, slPips: 20,  tpPips: 40  },
  { id: "FX:EURUSD",       label: "EUR/USD", cat: "Forex",   base: 1.08520, pip: 0.0001, dec: 5, sp: 0.00012, slPips: 20, tpPips: 40 },
  { id: "FX:GBPUSD",       label: "GBP/USD", cat: "Forex",   base: 1.27180, pip: 0.0001, dec: 5, sp: 0.00014, slPips: 20, tpPips: 40 },
  { id: "FX:USDJPY",       label: "USD/JPY", cat: "Forex",   base: 151.420, pip: 0.01,   dec: 3, sp: 0.015, slPips: 20, tpPips: 40  },
  { id: "COINBASE:BTCUSD", label: "BTC/USD", cat: "Crypto",  base: 62150.0, pip: 1.0,    dec: 0, sp: 15, slPips: 200, tpPips: 400  },
];
const INTERVALS = [
  { id: "5", label: "5m" }, { id: "15", label: "15m" }, { id: "60", label: "1H" },
  { id: "240", label: "4H" }, { id: "D", label: "1D" },
];

// ─── Types ─────────────────────────────────────────────────────────────────────
type Phase = "idle" | "active" | "result";
interface Cfg {
  dir: "BUY" | "SELL"; sym: string; entry: number; sl: number; tp: number;
  pip: number; dec: number; slPips: number; tpPips: number;
}
interface Res { outcome: "WIN" | "LOSS"; exit: number; pips: number; xp: number; streak: number; saved: boolean; }
interface HistRow { dir: "BUY" | "SELL"; sym: string; outcome: "WIN" | "LOSS"; entry: number; exit: number; pips: number; time: string; dec: number; }

// ─── Helpers ──────────────────────────────────────────────────────────────────
const f   = (n: number, d: number) => n.toFixed(d);
const fp  = (p: number) => (p >= 0 ? `+${p.toFixed(1)}` : p.toFixed(1));
const cl  = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ─── SVG icons ────────────────────────────────────────────────────────────────
const IconChart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 20V10m5 10V4m5 16v-6" />
  </svg>
);
const IconHistory = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IconBack = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);
const IconClose = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const IconExpand = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
  </svg>
);
const IconMentor = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3a6 6 0 0 1 6 6c0 2.22-1.2 4.16-3 5.195V16a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1v-1.805A6.002 6.002 0 0 1 12 3z" />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────
export default function ChartPage({ onBack, userId }: { onBack: () => void; userId?: number }) {
  const [sym,      setSym]      = useState(SYMBOLS[0]);
  const [tf,       setTf]       = useState(INTERVALS[2]);
  const [phase,    setPhase]    = useState<Phase>("idle");
  const [price,    setPrice]    = useState(SYMBOLS[0].base);
  const [res,      setRes]      = useState<Res | null>(null);
  const [hist,     setHist]     = useState<HistRow[]>([]);
  const [flash,    setFlash]    = useState<"BUY"|"SELL"|null>(null);
  const [showHist,    setShowHist]    = useState(true);
  const [fsChart,     setFsChart]     = useState(false);
  const [rightPanel,  setRightPanel]  = useState<"order" | "mentor">("order");
  const [chartLines,  setChartLines]  = useState<ChartLine[]>([]);
  const [chartStudies, setChartStudies] = useState<string[]>([]);

  const cfgRef      = useRef<Cfg | null>(null);
  const resolvedRef = useRef(false);
  const cfg         = cfgRef.current;

  // Live quote jitter when idle
  const [bid, setBid] = useState(sym.base);
  useEffect(() => {
    setBid(sym.base);
    if (phase !== "idle") return;
    const iv = setInterval(() => {
      setBid(b => b + (Math.random() - 0.5) * sym.pip * 3);
    }, 700);
    return () => clearInterval(iv);
  }, [sym, phase]);
  const ask = bid + sym.sp;

  // ── Open trade ──────────────────────────────────────────────────────────────
  const openTrade = useCallback((dir: "BUY" | "SELL") => {
    playClick();
    const entry = dir === "BUY" ? ask : bid;
    const slD   = sym.slPips * sym.pip;
    const tpD   = sym.tpPips * sym.pip;
    cfgRef.current = {
      dir, sym: sym.label, entry,
      sl: dir === "BUY" ? entry - slD : entry + slD,
      tp: dir === "BUY" ? entry + tpD : entry - tpD,
      pip: sym.pip, dec: sym.dec, slPips: sym.slPips, tpPips: sym.tpPips,
    };
    resolvedRef.current = false;
    setPrice(entry);
    setRes(null);
    setFlash(dir);
    setTimeout(() => setFlash(null), 600);
    setPhase("active");
  }, [sym, bid, ask]);

  // ── Simulation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "active") return;
    const c = cfgRef.current;
    if (!c) return;
    let p = c.entry, tick = 0;
    const iv = setInterval(() => {
      if (resolvedRef.current) return;
      tick++;
      const bias = c.dir === "BUY" ? 0.02 : -0.02;
      p += (Math.random() - 0.5 + bias) * c.pip * 6;
      let outcome: "WIN" | "LOSS" | null = null, ep = p;
      if (c.dir === "BUY") {
        if (p <= c.sl) { outcome = "LOSS"; ep = p = c.sl; }
        else if (p >= c.tp) { outcome = "WIN"; ep = p = c.tp; }
      } else {
        if (p >= c.sl) { outcome = "LOSS"; ep = p = c.sl; }
        else if (p <= c.tp) { outcome = "WIN"; ep = p = c.tp; }
      }
      if (!outcome && tick >= 60) {
        outcome = Math.abs(p - c.tp) <= Math.abs(p - c.sl) ? "WIN" : "LOSS";
        ep = p = outcome === "WIN" ? c.tp : c.sl;
      }
      setPrice(p);
      if (outcome) {
        resolvedRef.current = true;
        const pips = c.dir === "BUY" ? (ep - c.entry) / c.pip : (c.entry - ep) / c.pip;
        outcome === "WIN" ? playLevelComplete() : playTradingLoss();
        const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
        setHist(h => [{ dir: c.dir, sym: c.sym, outcome, entry: c.entry, exit: ep, pips, time: now, dec: c.dec }, ...h.slice(0, 19)]);
        setRes({ outcome, exit: ep, pips, xp: 0, streak: 0, saved: false });
        setPhase("result");
        if (userId && userId > 0) {
          submitTrade({ userId, symbol: c.sym, direction: c.dir, entryPrice: c.entry, slPrice: c.sl, tpPrice: c.tp, exitPrice: ep, outcome })
            .then(({ xp, streak }) => setRes(r => r ? { ...r, xp, streak, saved: true } : r))
            .catch(() => setRes(r => r ? { ...r, saved: true } : r));
        } else {
          setRes(r => r ? { ...r, xp: outcome === "WIN" ? 25 : 0, streak: outcome === "WIN" ? 1 : 0, saved: true } : r);
        }
      }
    }, 150);
    return () => clearInterval(iv);
  }, [phase, userId]);

  // Derived
  const livePips   = cfg ? (cfg.dir === "BUY" ? (price - cfg.entry) / cfg.pip : (cfg.entry - price) / cfg.pip) : 0;
  const progPct    = cfg && phase !== "idle"
    ? cl(cfg.dir === "BUY" ? ((price - cfg.sl) / (cfg.tp - cfg.sl)) * 100 : ((cfg.sl - price) / (cfg.sl - cfg.tp)) * 100, 2, 98)
    : 50;
  const livePrice  = phase === "active" && cfg ? price : bid;
  const isPos      = livePips >= 0;

  // Visible range for chart overlay (±5× SL distance from current price)
  const visRange = useMemo(() => {
    const margin = sym.slPips * sym.pip * 5;
    return { low: livePrice - margin, high: livePrice + margin };
  }, [livePrice, sym]);

  // Handle Mentor chart actions
  const handleAction = useCallback((actions: ChartAction[]) => {
    for (const action of actions) {
      if (action.type === "DRAW_LINE" && action.price != null) {
        const newLine: ChartLine = {
          id:    `line-${Date.now()}-${Math.random()}`,
          price: action.price,
          label: action.label ?? "Level",
          color: action.color ?? "white",
        };
        setChartLines(prev => [...prev, newLine]);
      } else if (action.type === "ADD_INDICATOR" && action.name) {
        const name = action.name.toUpperCase();
        setChartStudies(prev => prev.includes(name) ? prev : [...prev, name]);
      }
    }
  }, []);

  // ── Fullscreen chart overlay ────────────────────────────────────────────────
  return (
    <>
      <AnimatePresence>
        {fsChart && (
          <motion.div
            key="fs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#020617] flex flex-col"
          >
            <div className="flex items-center justify-between px-4 h-10 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-white font-bold text-sm">{sym.label}</span>
                <span className="text-slate-500 text-xs">{sym.cat}</span>
              </div>
              <div className="flex items-center gap-3">
                {INTERVALS.map(t => (
                  <button key={t.id} onClick={() => setTf(t)}
                    className={`text-xs font-semibold transition-colors ${tf.id === t.id ? "text-white" : "text-slate-600 hover:text-slate-400"}`}>
                    {t.label}
                  </button>
                ))}
                <button onClick={() => setFsChart(false)} className="ml-2 text-slate-500 hover:text-white transition-colors"><IconClose /></button>
              </div>
            </div>
            <div className="flex-1 min-h-0 relative">
              <LiveChart symbol={sym.id} interval={tf.id} height="100%" className="h-full" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Terminal shell ──────────────────────────────────────────────────── */}
      <div className="h-screen flex flex-col bg-[#020617] text-slate-200 overflow-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

        {/* ════ TOP BAR ══════════════════════════════════════════════════════ */}
        <div className="flex items-center gap-0 h-11 border-b border-slate-800 shrink-0 bg-[#020617]">
          {/* Back */}
          <button onClick={onBack} className="w-11 h-full flex items-center justify-center text-slate-600 hover:text-slate-300 hover:bg-slate-800/60 transition-all border-r border-slate-800">
            <IconBack />
          </button>

          {/* Symbol + quote */}
          <div className="flex items-center gap-3 px-4 border-r border-slate-800 h-full">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-white text-sm tracking-wide">{sym.label}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="flex flex-col items-start leading-none">
                <span className="text-slate-500 text-[9px] uppercase tracking-widest">BID</span>
                <span className="font-mono text-slate-200">{f(phase === "active" || phase === "result" ? livePrice : bid, sym.dec)}</span>
              </div>
              <div className="w-px h-5 bg-slate-800" />
              <div className="flex flex-col items-start leading-none">
                <span className="text-slate-500 text-[9px] uppercase tracking-widest">ASK</span>
                <span className="font-mono text-slate-200">{f(ask, sym.dec)}</span>
              </div>
              <div className="w-px h-5 bg-slate-800" />
              <div className="flex flex-col items-start leading-none">
                <span className="text-slate-500 text-[9px] uppercase tracking-widest">SPREAD</span>
                <span className="font-mono text-slate-400">{(sym.sp / sym.pip).toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* Timeframe */}
          <div className="flex items-center h-full border-r border-slate-800">
            {INTERVALS.map(t => (
              <button key={t.id} onClick={() => setTf(t)}
                className={`px-2.5 h-full text-xs font-semibold transition-colors ${
                  tf.id === t.id ? "text-white bg-slate-800" : "text-slate-600 hover:text-slate-400 hover:bg-slate-900"
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Symbol switcher */}
          <div className="flex items-center gap-0 h-full border-r border-slate-800 overflow-x-auto">
            {SYMBOLS.map(s => (
              <button key={s.id}
                disabled={phase === "active"}
                onClick={() => { playClick(); setSym(s); }}
                className={`px-2.5 h-full text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-30 ${
                  sym.id === s.id ? "text-emerald-400 bg-emerald-950/40 border-b-2 border-emerald-500" : "text-slate-600 hover:text-slate-400 hover:bg-slate-900"
                }`}>
                {s.label}
              </button>
            ))}
          </div>

          {/* Status */}
          <div className="ml-auto flex items-center gap-2 px-4">
            {phase === "active" && cfg && (
              <div className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded border ${
                cfg.dir === "BUY" ? "text-emerald-400 border-emerald-800 bg-emerald-950/40" : "text-red-400 border-red-800 bg-red-950/40"
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {cfg.dir} OPEN
              </div>
            )}
            <span className="text-slate-600 text-xs">●</span>
            <span className="text-emerald-500 text-xs font-semibold">LIVE</span>
          </div>
        </div>

        {/* ════ MAIN AREA ════════════════════════════════════════════════════ */}
        <div className="flex flex-1 min-h-0">

          {/* ── Left sidebar ─────────────────────────────────────────────── */}
          <div className="w-11 border-r border-slate-800 flex flex-col items-center py-2 gap-1 bg-[#020617] shrink-0">
            <button
              onClick={() => setRightPanel("order")}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${rightPanel === "order" ? "text-emerald-400 bg-emerald-950/40" : "text-slate-600 hover:text-slate-400 hover:bg-slate-900"}`}
            >
              <IconChart />
            </button>
            <button
              onClick={() => { playClick(); setRightPanel(p => p === "mentor" ? "order" : "mentor"); }}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors relative ${rightPanel === "mentor" ? "text-violet-400 bg-violet-950/40" : "text-slate-600 hover:text-slate-400 hover:bg-slate-900"}`}
              title="Mentor — AI Trading Coach"
            >
              <IconMentor />
              {rightPanel !== "mentor" && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
              )}
            </button>
            <button
              onClick={() => setShowHist(v => !v)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${showHist ? "text-slate-300 bg-slate-800" : "text-slate-600 hover:text-slate-400 hover:bg-slate-900"}`}
            >
              <IconHistory />
            </button>
            <div className="flex-1" />
            <button onClick={onBack} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:text-slate-400 hover:bg-slate-900 transition-colors">
              <IconBack />
            </button>
          </div>

          {/* ── Chart ────────────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 relative bg-[#020617]">
            <div className={`absolute inset-0 transition-shadow duration-300 ${
              flash === "BUY"  ? "shadow-[inset_0_0_40px_rgba(34,197,94,0.12)]"
              : flash === "SELL" ? "shadow-[inset_0_0_40px_rgba(239,68,68,0.12)]"
              : ""
            }`}>
              <LiveChart symbol={sym.id} interval={tf.id} height="100%" className="h-full" studies={chartStudies} />
            </div>

            {/* ── Chart overlay — Mentor price lines ───────────────────── */}
            <ChartOverlay
              lines={chartLines}
              visRange={visRange}
              dec={sym.dec}
              onRemove={id => setChartLines(prev => prev.filter(l => l.id !== id))}
            />

            {/* ── Indicator badges ─────────────────────────────────────── */}
            {chartStudies.length > 0 && (
              <div className="absolute top-2 right-2 z-20 flex flex-wrap gap-1 justify-end">
                {chartStudies.map(s => (
                  <div key={s} className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 border border-slate-700 text-[9px] text-slate-400">
                    <span>{s}</span>
                    <button
                      onClick={() => setChartStudies(prev => prev.filter(x => x !== s))}
                      className="text-slate-600 hover:text-slate-300 transition-colors"
                    >×</button>
                  </div>
                ))}
              </div>
            )}

            {/* Expand button */}
            <button
              onClick={() => setFsChart(true)}
              className="absolute top-2 left-2 z-20 w-7 h-7 rounded-md bg-[#020617]/80 border border-slate-800 hover:border-slate-600 hover:bg-slate-900 flex items-center justify-center text-slate-600 hover:text-slate-300 transition-all"
            >
              <IconExpand />
            </button>

            {/* P&L badge on chart (active/result) */}
            <AnimatePresence>
              {(phase === "active" || phase === "result") && cfg && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="absolute bottom-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none"
                >
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#020617]/90 border border-slate-800 backdrop-blur-sm">
                    <span className={`text-xs font-black ${cfg.dir === "BUY" ? "text-emerald-400" : "text-red-400"}`}>{cfg.dir}</span>
                    <span className="text-slate-600 text-xs">·</span>
                    <span className="font-mono text-xs text-slate-300">{f(price, cfg.dec)}</span>
                    <span className="w-px h-3.5 bg-slate-800" />
                    <span className={`font-mono font-bold text-xs ${isPos ? "text-emerald-400" : "text-red-400"}`}>{fp(livePips)}p</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right panel ──────────────────────────────────────────────── */}
          <div className="w-[200px] shrink-0 border-l border-slate-800 flex flex-col bg-[#040c1a] overflow-hidden relative">

            {/* ── Mentor overlay ───────────────────────────────────────── */}
            <AnimatePresence>
              {rightPanel === "mentor" && (
                <motion.div
                  key="mentor-panel"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-0 z-10 flex flex-col bg-[#040c1a]"
                >
                  <MentorChat
                    onAction={handleAction}
                    context={{
                      symbol: sym.label,
                      currentPrice: livePrice,
                      xp: res?.xp,
                      streak: res?.streak,
                      activeTrade: phase === "active" && cfg ? {
                        dir: cfg.dir, entry: cfg.entry, sl: cfg.sl, tp: cfg.tp,
                        livePips, dec: cfg.dec,
                      } : undefined,
                      recentTrades: hist.slice(0, 10).map(h => ({
                        dir: h.dir, sym: h.sym, outcome: h.outcome, pips: h.pips,
                      })),
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Order panel header ───────────────────────────────────── */}
            <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Order Panel</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest ${
                phase === "active" ? "bg-emerald-950 text-emerald-500 border border-emerald-900"
                : phase === "result" && res ? (res.outcome === "WIN" ? "bg-emerald-950 text-emerald-500 border border-emerald-900" : "bg-red-950 text-red-500 border border-red-900")
                : "bg-slate-900 text-slate-600 border border-slate-800"
              }`}>
                {phase === "idle" ? "READY" : phase === "active" ? "OPEN" : res?.outcome ?? ""}
              </span>
            </div>

            <AnimatePresence mode="wait">

              {/* ── IDLE ────────────────────────────────────────────────── */}
              {phase === "idle" && (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col flex-1">

                  {/* Live quote */}
                  <div className="px-3 py-3 border-b border-slate-800 shrink-0">
                    <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-2">{sym.label} · {sym.cat}</div>
                    <div className="flex items-end justify-between mb-1">
                      <div>
                        <div className="text-[9px] text-slate-600 uppercase tracking-widest">BID</div>
                        <div className="font-mono text-emerald-400 font-bold text-base">{f(bid, sym.dec)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] text-slate-600 uppercase tracking-widest">ASK</div>
                        <div className="font-mono text-red-400 font-bold text-base">{f(ask, sym.dec)}</div>
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-700 text-center">Spread: {(sym.sp / sym.pip).toFixed(1)} pts</div>
                  </div>

                  {/* BUY / SELL */}
                  <div className="flex flex-col gap-2 px-3 py-3 shrink-0">
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => openTrade("BUY")}
                      className="flex items-center justify-between px-3 py-3 rounded-lg bg-emerald-950/60 border border-emerald-800/60 hover:bg-emerald-900/60 hover:border-emerald-600 transition-all group"
                    >
                      <div className="text-left">
                        <div className="text-emerald-400 font-black text-sm tracking-widest">BUY</div>
                        <div className="text-emerald-700 text-[9px] uppercase tracking-wide">Long position</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-emerald-300 text-xs">{f(ask, sym.dec)}</div>
                        <div className="text-emerald-700 text-[9px]">▲ ASK</div>
                      </div>
                    </motion.button>

                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => openTrade("SELL")}
                      className="flex items-center justify-between px-3 py-3 rounded-lg bg-red-950/60 border border-red-800/60 hover:bg-red-900/60 hover:border-red-600 transition-all group"
                    >
                      <div className="text-left">
                        <div className="text-red-400 font-black text-sm tracking-widest">SELL</div>
                        <div className="text-red-700 text-[9px] uppercase tracking-wide">Short position</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-red-300 text-xs">{f(bid, sym.dec)}</div>
                        <div className="text-red-700 text-[9px]">▼ BID</div>
                      </div>
                    </motion.button>
                  </div>

                  {/* Risk info */}
                  <div className="mx-3 rounded-lg bg-slate-900/60 border border-slate-800 p-2.5 shrink-0">
                    <div className="text-[9px] text-slate-600 uppercase tracking-widest mb-1.5">Auto Risk</div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-600">Stop Loss</span>
                      <span className="font-mono text-red-500">{sym.slPips} pips</span>
                    </div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-600">Take Profit</span>
                      <span className="font-mono text-emerald-500">{sym.tpPips} pips</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-600">Risk/Reward</span>
                      <span className="font-mono text-slate-300">1:{(sym.tpPips / sym.slPips).toFixed(1)}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ── ACTIVE ──────────────────────────────────────────────── */}
              {phase === "active" && cfg && (
                <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col flex-1 px-3 py-3 gap-3">

                  {/* Direction badge */}
                  <div className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                    cfg.dir === "BUY" ? "bg-emerald-950/40 border-emerald-800/50" : "bg-red-950/40 border-red-800/50"
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${cfg.dir === "BUY" ? "bg-emerald-500" : "bg-red-500"}`} />
                      <span className={`font-black text-xs tracking-widest ${cfg.dir === "BUY" ? "text-emerald-400" : "text-red-400"}`}>{cfg.dir}</span>
                    </div>
                    <span className="text-slate-600 text-[9px]">{cfg.sym}</span>
                  </div>

                  {/* Price levels */}
                  {[
                    { label: "Entry",  val: f(cfg.entry, cfg.dec),  color: "text-slate-300" },
                    { label: "Stop",   val: f(cfg.sl,    cfg.dec),  color: "text-red-400" },
                    { label: "Target", val: f(cfg.tp,    cfg.dec),  color: "text-emerald-400" },
                    { label: "Now",    val: f(price,     cfg.dec),  color: isPos ? "text-emerald-400" : "text-red-400" },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between border-b border-slate-800/60 pb-1.5">
                      <span className="text-slate-600 text-xs">{row.label}</span>
                      <span className={`font-mono text-xs font-semibold ${row.color}`}>{row.val}</span>
                    </div>
                  ))}

                  {/* P&L */}
                  <div className="mt-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-600 text-xs">P&L</span>
                      <span className={`font-mono font-black text-base ${isPos ? "text-emerald-400" : "text-red-400"}`}>
                        {fp(livePips)}<span className="text-xs font-semibold ml-1">pips</span>
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                      <motion.div
                        className={`h-full rounded-full ${progPct > 50 ? "bg-emerald-500" : "bg-red-500"}`}
                        animate={{ width: `${progPct}%` }}
                        transition={{ duration: 0.1 }}
                      />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-[9px] text-red-700">SL -{cfg.slPips}p</span>
                      <span className="text-[9px] text-emerald-700">TP +{cfg.tpPips}p</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 mt-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-slate-600 text-xs">Simulating market…</span>
                  </div>
                </motion.div>
              )}

              {/* ── RESULT ──────────────────────────────────────────────── */}
              {phase === "result" && res && cfg && (
                <motion.div key="result"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col flex-1 px-3 py-3 gap-3"
                >
                  {/* Outcome banner */}
                  <div className={`flex items-center gap-3 px-3 py-3 rounded-lg border ${
                    res.outcome === "WIN"
                      ? "bg-emerald-950/50 border-emerald-700/60 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
                      : "bg-red-950/50 border-red-700/60 shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                  }`}>
                    <span className="text-2xl">{res.outcome === "WIN" ? "🏆" : "💀"}</span>
                    <div>
                      <div className={`font-black text-sm ${res.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>
                        {res.outcome === "WIN" ? "PROFIT" : "LOSS"}
                      </div>
                      <div className="text-slate-600 text-[9px]">{cfg.dir} · {cfg.sym}</div>
                    </div>
                  </div>

                  {/* Stats */}
                  {[
                    { label: "Entry",  val: f(cfg.entry, cfg.dec), color: "text-slate-400" },
                    { label: "Exit",   val: f(res.exit,  cfg.dec), color: res.outcome === "WIN" ? "text-emerald-400" : "text-red-400" },
                    { label: "P&L",    val: `${fp(res.pips)} pips`, color: res.outcome === "WIN" ? "text-emerald-400" : "text-red-400" },
                    { label: "R:R",    val: `1:${(cfg.tpPips / cfg.slPips).toFixed(1)}`, color: "text-slate-400" },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between border-b border-slate-800/60 pb-1.5">
                      <span className="text-slate-600 text-xs">{row.label}</span>
                      <span className={`font-mono text-xs font-semibold ${row.color}`}>{row.val}</span>
                    </div>
                  ))}

                  {/* XP */}
                  {res.saved ? (
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-black px-2 py-1 rounded-md ${
                        res.outcome === "WIN" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-red-950 text-red-400 border border-red-800"
                      }`}>
                        {res.outcome === "WIN" ? "+25 XP" : "-10 XP"}
                      </span>
                      {res.streak > 0 && <span className="text-orange-400 text-sm font-bold">🔥 {res.streak}</span>}
                    </div>
                  ) : (
                    <span className="text-slate-700 text-xs animate-pulse">Saving…</span>
                  )}

                  {/* Buttons */}
                  <div className="flex flex-col gap-2 mt-auto">
                    <button onClick={() => { playClick(); openTrade("BUY"); }}
                      className="py-2 rounded-lg bg-emerald-950/60 border border-emerald-800/60 hover:bg-emerald-900/60 text-emerald-400 text-xs font-bold tracking-widest transition-all">
                      BUY Again
                    </button>
                    <button onClick={() => { playClick(); openTrade("SELL"); }}
                      className="py-2 rounded-lg bg-red-950/60 border border-red-800/60 hover:bg-red-900/60 text-red-400 text-xs font-bold tracking-widest transition-all">
                      SELL Again
                    </button>
                    <button onClick={() => { playClick(); setPhase("idle"); }}
                      className="py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-500 text-xs transition-all">
                      Reset
                    </button>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>

        {/* ════ BOTTOM HISTORY ═══════════════════════════════════════════════ */}
        <AnimatePresence>
          {showHist && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: hist.length === 0 ? 44 : 160 }}
              exit={{ height: 0 }}
              className="border-t border-slate-800 shrink-0 bg-[#020617] overflow-hidden"
            >
              {/* History header */}
              <div className="flex items-center justify-between px-4 h-11 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <IconHistory />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Trade History</span>
                  {hist.length > 0 && (
                    <span className="text-[9px] text-slate-700">
                      <span className="text-emerald-700">{hist.filter(h => h.outcome === "WIN").length}W</span>
                      {" / "}
                      <span className="text-red-700">{hist.filter(h => h.outcome === "LOSS").length}L</span>
                    </span>
                  )}
                </div>
                <button onClick={() => setShowHist(false)} className="text-slate-700 hover:text-slate-500 transition-colors"><IconClose /></button>
              </div>

              {hist.length === 0 ? null : (
                <div className="overflow-y-auto" style={{ height: 116 }}>
                  {/* Table header */}
                  <div className="grid grid-cols-[60px_60px_36px_1fr_1fr_52px_48px] gap-0 px-3 py-1.5 border-b border-slate-900 sticky top-0 bg-[#020617]">
                    {["TIME","PAIR","DIR","ENTRY","EXIT","PIPS","RESULT"].map(h => (
                      <span key={h} className="text-[9px] font-bold uppercase tracking-widest text-slate-700">{h}</span>
                    ))}
                  </div>
                  {hist.map((row, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="grid grid-cols-[60px_60px_36px_1fr_1fr_52px_48px] gap-0 px-3 py-1.5 border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors"
                    >
                      <span className="text-slate-700 text-[10px] font-mono">{row.time}</span>
                      <span className="text-slate-400 text-[10px] font-semibold">{row.sym}</span>
                      <span className={`text-[10px] font-black ${row.dir === "BUY" ? "text-emerald-500" : "text-red-500"}`}>{row.dir}</span>
                      <span className="text-slate-600 text-[10px] font-mono">{f(row.entry, row.dec)}</span>
                      <span className={`text-[10px] font-mono font-semibold ${row.outcome === "WIN" ? "text-emerald-500" : "text-red-500"}`}>{f(row.exit, row.dec)}</span>
                      <span className={`text-[10px] font-mono font-bold ${row.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>{fp(row.pips)}p</span>
                      <span className={`text-[9px] font-black uppercase tracking-wide ${row.outcome === "WIN" ? "text-emerald-500" : "text-red-500"}`}>{row.outcome}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </>
  );
}
