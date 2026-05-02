import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LiveChart from "../components/LiveChart";
import MentorChat, { type ChartAction } from "../components/MentorChat";
import ChartOverlay, { type ChartLine } from "../components/ChartOverlay";
import { playTradingLoss, playClick, playLevelComplete } from "../utils/sounds";
import { submitTrade } from "../lib/api";

// ─── Data ─────────────────────────────────────────────────────────────────────
const SYMBOLS = [
  { id: "OANDA:XAUUSD",    label: "XAU/USD", cat: "Metals",  base: 2318.50, pip: 0.10,   dec: 2, sp: 0.15,    slPips: 20,  tpPips: 40  },
  { id: "FX:EURUSD",       label: "EUR/USD", cat: "Forex",   base: 1.08520, pip: 0.0001, dec: 5, sp: 0.00012, slPips: 20,  tpPips: 40  },
  { id: "FX:GBPUSD",       label: "GBP/USD", cat: "Forex",   base: 1.27180, pip: 0.0001, dec: 5, sp: 0.00014, slPips: 20,  tpPips: 40  },
  { id: "FX:USDJPY",       label: "USD/JPY", cat: "Forex",   base: 151.420, pip: 0.01,   dec: 3, sp: 0.015,   slPips: 20,  tpPips: 40  },
  { id: "COINBASE:BTCUSD", label: "BTC/USD", cat: "Crypto",  base: 62150.0, pip: 1.0,    dec: 0, sp: 15,      slPips: 200, tpPips: 400 },
];
const INTERVALS = [
  { id: "5",   label: "5m"  },
  { id: "15",  label: "15m" },
  { id: "60",  label: "1H"  },
  { id: "240", label: "4H"  },
  { id: "D",   label: "1D"  },
];

// ─── Types ─────────────────────────────────────────────────────────────────────
type Phase    = "idle" | "active" | "result";
type BottomTab = "trade" | "portfolio" | "mentor";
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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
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
  const [tab,      setTab]      = useState<BottomTab>("trade");
  const [fsChart,  setFsChart]  = useState(false);
  const [chartLines,   setChartLines]   = useState<ChartLine[]>([]);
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

  // ── Open trade ─────────────────────────────────────────────────────────────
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
    setTab("trade");
  }, [sym, bid, ask]);

  // ── Simulation loop ────────────────────────────────────────────────────────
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
        setHist(h => [{ dir: c.dir, sym: c.sym, outcome, entry: c.entry, exit: ep, pips, time: now, dec: c.dec }, ...h.slice(0, 49)]);
        setRes({ outcome, exit: ep, pips, xp: 0, streak: 0, saved: false });
        setPhase("result");
        if (userId && userId > 0) {
          submitTrade({ userId, symbol: c.sym, direction: c.dir, entryPrice: c.entry, slPrice: c.sl, tpPrice: c.tp, exitPrice: ep, outcome })
            .then(({ xp, streak }) => setRes(r => r ? { ...r, xp, streak, saved: true } : r))
            .catch(() => setRes(r => r ? { ...r, xp: outcome === "WIN" ? 25 : 0, streak: outcome === "WIN" ? 1 : 0, saved: true } : r));
        } else {
          setRes(r => r ? { ...r, xp: outcome === "WIN" ? 25 : 0, streak: outcome === "WIN" ? 1 : 0, saved: true } : r);
        }
      }
    }, 150);
    return () => clearInterval(iv);
  }, [phase, userId]);

  // ── Derived ────────────────────────────────────────────────────────────────
  const livePips = cfg ? (cfg.dir === "BUY" ? (price - cfg.entry) / cfg.pip : (cfg.entry - price) / cfg.pip) : 0;
  const progPct  = cfg && phase !== "idle"
    ? cl(cfg.dir === "BUY" ? ((price - cfg.sl) / (cfg.tp - cfg.sl)) * 100 : ((cfg.sl - price) / (cfg.sl - cfg.tp)) * 100, 2, 98)
    : 50;
  const livePrice = phase === "active" && cfg ? price : bid;
  const isPos     = livePips >= 0;

  // Portfolio stats
  const stats = useMemo(() => {
    const wins   = hist.filter(h => h.outcome === "WIN").length;
    const losses = hist.filter(h => h.outcome === "LOSS").length;
    const total  = wins + losses;
    const totalPips = hist.reduce((s, h) => s + h.pips, 0);
    const winRate   = total ? Math.round((wins / total) * 100) : 0;
    let streak = 0;
    for (const h of hist) { if (h.outcome === "WIN") streak++; else break; }
    return { wins, losses, total, totalPips, winRate, streak };
  }, [hist]);

  // Visible range for chart overlay
  const visRange = useMemo(() => {
    const margin = sym.slPips * sym.pip * 5;
    return { low: livePrice - margin, high: livePrice + margin };
  }, [livePrice, sym]);

  // Mentor chart action handler
  const handleAction = useCallback((actions: ChartAction[]) => {
    for (const action of actions) {
      if (action.type === "DRAW_LINE" && action.price != null) {
        setChartLines(prev => [...prev, {
          id: `line-${Date.now()}-${Math.random()}`,
          price: action.price!,
          label: action.label ?? "Level",
          color: action.color ?? "white",
        }]);
      } else if (action.type === "ADD_INDICATOR" && action.name) {
        const name = action.name.toUpperCase();
        setChartStudies(prev => prev.includes(name) ? prev : [...prev, name]);
      }
    }
  }, []);

  // ── Fullscreen chart ───────────────────────────────────────────────────────
  return (
    <>
      <AnimatePresence>
        {fsChart && (
          <motion.div key="fs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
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
                <button onClick={() => setFsChart(false)} className="ml-2 text-slate-500 hover:text-white"><IconClose /></button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <LiveChart symbol={sym.id} interval={tf.id} height="100%" className="h-full" studies={chartStudies} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Terminal ──────────────────────────────────────────────────────────── */}
      <div className="h-screen flex flex-col bg-[#020617] text-slate-200 overflow-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

        {/* ══ TOP BAR ══════════════════════════════════════════════════════════ */}
        <div className="flex items-center h-11 border-b border-slate-800 shrink-0 bg-[#020617]">
          <button onClick={onBack} className="w-11 h-full flex items-center justify-center text-slate-600 hover:text-slate-300 hover:bg-slate-800/60 border-r border-slate-800 transition-all shrink-0">
            <IconBack />
          </button>

          {/* Live quote */}
          <div className="flex items-center gap-3 px-4 border-r border-slate-800 h-full shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-white text-sm tracking-wide">{sym.label}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="flex flex-col leading-none">
                <span className="text-slate-600 text-[8px] uppercase tracking-widest">BID</span>
                <span className="font-mono text-slate-200">{f(livePrice, sym.dec)}</span>
              </div>
              <div className="w-px h-5 bg-slate-800" />
              <div className="flex flex-col leading-none">
                <span className="text-slate-600 text-[8px] uppercase tracking-widest">ASK</span>
                <span className="font-mono text-slate-200">{f(ask, sym.dec)}</span>
              </div>
              <div className="w-px h-5 bg-slate-800" />
              <div className="flex flex-col leading-none">
                <span className="text-slate-600 text-[8px] uppercase tracking-widest">SPD</span>
                <span className="font-mono text-slate-500">{(sym.sp / sym.pip).toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* Timeframes */}
          <div className="flex items-center h-full border-r border-slate-800 shrink-0">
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
          <div className="flex items-center h-full overflow-x-auto min-w-0">
            {SYMBOLS.map(s => (
              <button key={s.id} disabled={phase === "active"} onClick={() => { playClick(); setSym(s); }}
                className={`px-2.5 h-full text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-30 ${
                  sym.id === s.id ? "text-emerald-400 bg-emerald-950/40 border-b-2 border-emerald-500" : "text-slate-600 hover:text-slate-400 hover:bg-slate-900"
                }`}>
                {s.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2 px-4 shrink-0">
            {phase === "active" && cfg && (
              <div className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded border ${
                cfg.dir === "BUY" ? "text-emerald-400 border-emerald-800 bg-emerald-950/40" : "text-red-400 border-red-800 bg-red-950/40"
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {cfg.dir} OPEN
              </div>
            )}
            <span className="text-emerald-500 text-xs font-semibold">LIVE</span>
          </div>
        </div>

        {/* ══ CHART (flex-1, full width) ════════════════════════════════════════ */}
        <div className="flex-1 min-h-0 relative bg-[#020617]">

          {/* Flash glow */}
          <div className={`absolute inset-0 pointer-events-none z-0 transition-shadow duration-300 ${
            flash === "BUY"  ? "shadow-[inset_0_0_60px_rgba(34,197,94,0.15)]"
            : flash === "SELL" ? "shadow-[inset_0_0_60px_rgba(239,68,68,0.15)]"
            : ""
          }`} />

          {/* TradingView chart */}
          <LiveChart symbol={sym.id} interval={tf.id} height="100%" className="h-full" studies={chartStudies} />

          {/* Mentor price lines overlay */}
          <ChartOverlay
            lines={chartLines}
            visRange={visRange}
            dec={sym.dec}
            onRemove={id => setChartLines(prev => prev.filter(l => l.id !== id))}
          />

          {/* Active indicator badges */}
          {chartStudies.length > 0 && (
            <div className="absolute top-2 right-2 z-20 flex flex-wrap gap-1 justify-end">
              {chartStudies.map(s => (
                <div key={s} className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 border border-slate-700 text-[9px] text-slate-400">
                  <span>{s}</span>
                  <button onClick={() => setChartStudies(prev => prev.filter(x => x !== s))}
                    className="text-slate-600 hover:text-slate-300 transition-colors">×</button>
                </div>
              ))}
            </div>
          )}

          {/* Expand button */}
          <button onClick={() => setFsChart(true)}
            className="absolute top-2 left-2 z-20 w-7 h-7 rounded-md bg-[#020617]/80 border border-slate-800 hover:border-slate-600 hover:bg-slate-900 flex items-center justify-center text-slate-600 hover:text-slate-300 transition-all">
            <IconExpand />
          </button>

          {/* ── BUY / SELL overlay ──────────────────────────────────────────── */}
          <AnimatePresence mode="wait">

            {/* Idle — show BUY/SELL buttons */}
            {phase === "idle" && (
              <motion.div key="idle-btns"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-3"
              >
                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openTrade("BUY")}
                  className="flex items-center gap-3 px-5 py-3 rounded-xl bg-emerald-950/90 border border-emerald-700/70 hover:bg-emerald-900/90 hover:border-emerald-500 shadow-[0_4px_24px_rgba(16,185,129,0.18)] backdrop-blur-sm transition-all"
                >
                  <div className="text-left">
                    <div className="text-emerald-400 font-black text-base tracking-widest leading-none">BUY</div>
                    <div className="text-emerald-700 text-[9px] uppercase tracking-wide mt-0.5">Long · Ask</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-emerald-300 text-sm font-bold">{f(ask, sym.dec)}</div>
                    <div className="text-emerald-800 text-[9px]">SL -{sym.slPips}p · TP +{sym.tpPips}p</div>
                  </div>
                </motion.button>

                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openTrade("SELL")}
                  className="flex items-center gap-3 px-5 py-3 rounded-xl bg-red-950/90 border border-red-700/70 hover:bg-red-900/90 hover:border-red-500 shadow-[0_4px_24px_rgba(239,68,68,0.18)] backdrop-blur-sm transition-all"
                >
                  <div className="text-left">
                    <div className="text-red-400 font-black text-base tracking-widest leading-none">SELL</div>
                    <div className="text-red-700 text-[9px] uppercase tracking-wide mt-0.5">Short · Bid</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-red-300 text-sm font-bold">{f(bid, sym.dec)}</div>
                    <div className="text-red-800 text-[9px]">SL -{sym.slPips}p · TP +{sym.tpPips}p</div>
                  </div>
                </motion.button>
              </motion.div>
            )}

            {/* Active — live P&L badge */}
            {phase === "active" && cfg && (
              <motion.div key="active-pnl"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#020617]/95 border border-slate-700 backdrop-blur-sm shadow-xl"
              >
                <span className={`font-black text-sm tracking-widest ${cfg.dir === "BUY" ? "text-emerald-400" : "text-red-400"}`}>{cfg.dir}</span>
                <span className="text-slate-700">·</span>
                <span className="font-mono text-slate-300 text-sm">{f(price, cfg.dec)}</span>
                <span className="w-px h-5 bg-slate-800" />
                <span className={`font-mono font-black text-base ${isPos ? "text-emerald-400" : "text-red-400"}`}>{fp(livePips)}<span className="text-xs font-medium ml-0.5">p</span></span>
                <div className="w-20 h-1.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <motion.div className={`h-full rounded-full ${progPct > 50 ? "bg-emerald-500" : "bg-red-500"}`}
                    animate={{ width: `${progPct}%` }} transition={{ duration: 0.1 }} />
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-pulse" />
                  <span className="text-slate-600 text-[9px]">live</span>
                </div>
              </motion.div>
            )}

            {/* Result — WIN/LOSS banner */}
            {phase === "result" && res && cfg && (
              <motion.div key="result-banner"
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 px-6 py-3 rounded-xl backdrop-blur-sm shadow-2xl border"
                style={{
                  background: res.outcome === "WIN" ? "rgba(6,20,10,0.95)" : "rgba(20,6,6,0.95)",
                  borderColor: res.outcome === "WIN" ? "rgba(16,185,129,0.5)" : "rgba(239,68,68,0.4)",
                  boxShadow: res.outcome === "WIN"
                    ? "0 0 40px rgba(16,185,129,0.2), 0 8px 32px rgba(0,0,0,0.5)"
                    : "0 0 40px rgba(239,68,68,0.2), 0 8px 32px rgba(0,0,0,0.5)",
                }}
              >
                <span className="text-2xl">{res.outcome === "WIN" ? "🏆" : "💀"}</span>
                <div>
                  <div className={`font-black text-base tracking-widest ${res.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>
                    {res.outcome === "WIN" ? "PROFIT" : "LOSS"}
                  </div>
                  <div className="text-slate-600 text-[9px]">{cfg.dir} · {cfg.sym}</div>
                </div>
                <div className="w-px h-8 bg-slate-800" />
                <div className="text-center">
                  <div className={`font-mono font-black text-xl ${res.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>
                    {fp(res.pips)}<span className="text-sm font-semibold ml-1">p</span>
                  </div>
                  {res.saved && (
                    <div className={`text-[10px] font-bold ${res.outcome === "WIN" ? "text-emerald-600" : "text-red-700"}`}>
                      {res.outcome === "WIN" ? `+${res.xp} XP` : `-10 XP`}
                    </div>
                  )}
                </div>
                <div className="w-px h-8 bg-slate-800" />
                <div className="flex gap-2">
                  <button onClick={() => { playClick(); openTrade("BUY"); }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/60 hover:border-emerald-600 text-emerald-400 text-xs font-black tracking-widest transition-all">
                    BUY
                  </button>
                  <button onClick={() => { playClick(); openTrade("SELL"); }}
                    className="px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-800/60 hover:border-red-600 text-red-400 text-xs font-black tracking-widest transition-all">
                    SELL
                  </button>
                  <button onClick={() => { playClick(); setPhase("idle"); }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-500 text-xs transition-all">
                    Reset
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* ══ BOTTOM PANEL ══════════════════════════════════════════════════════ */}
        <div className="h-[200px] shrink-0 border-t border-slate-800 flex flex-col bg-[#040c1a]">

          {/* Tab bar */}
          <div className="flex items-center border-b border-slate-800 shrink-0 h-9">
            {([
              { id: "trade",     label: "Trade",     dot: phase === "active" ? "emerald" : phase === "result" ? (res?.outcome === "WIN" ? "emerald" : "red") : null },
              { id: "portfolio", label: "Portfolio", dot: hist.length > 0 ? "slate" : null },
              { id: "mentor",    label: "🧠 Mentor",  dot: "violet" },
            ] as const).map(t => (
              <button key={t.id}
                onClick={() => { playClick(); setTab(t.id); }}
                className={`relative px-4 h-full text-xs font-semibold transition-all border-r border-slate-800 flex items-center gap-1.5 ${
                  tab === t.id
                    ? "text-white bg-slate-800/60 border-t-2 border-t-emerald-500"
                    : "text-slate-600 hover:text-slate-400 hover:bg-slate-900/50"
                }`}
              >
                {t.label}
                {t.dot && (
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    t.dot === "emerald" ? "bg-emerald-500 animate-pulse" :
                    t.dot === "red"     ? "bg-red-500" :
                    t.dot === "violet"  ? "bg-violet-500 animate-pulse" :
                    "bg-slate-600"
                  }`} />
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <AnimatePresence mode="wait">

              {/* ── TRADE TAB ──────────────────────────────────────────────── */}
              {tab === "trade" && (
                <motion.div key="tab-trade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full overflow-y-auto px-4 py-3"
                >
                  {phase === "idle" && (
                    <div className="flex gap-6 h-full items-start">
                      {/* Risk info */}
                      <div className="flex flex-col gap-1.5 min-w-[120px]">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-600 mb-1">Auto Risk · {sym.label}</span>
                        {[
                          { label: "Stop Loss",   val: `${sym.slPips} pips`, color: "text-red-500"    },
                          { label: "Take Profit", val: `${sym.tpPips} pips`, color: "text-emerald-500" },
                          { label: "Risk/Reward", val: `1:${(sym.tpPips / sym.slPips).toFixed(1)}`,    color: "text-slate-300" },
                        ].map(r => (
                          <div key={r.label} className="flex items-center justify-between gap-4 text-xs border-b border-slate-800/50 pb-1">
                            <span className="text-slate-600">{r.label}</span>
                            <span className={`font-mono font-semibold ${r.color}`}>{r.val}</span>
                          </div>
                        ))}
                      </div>
                      <div className="text-slate-700 text-xs mt-6">Click BUY or SELL on the chart above to open a position.</div>
                    </div>
                  )}

                  {phase === "active" && cfg && (
                    <div className="flex gap-6 h-full items-start flex-wrap">
                      <div className="flex flex-col gap-1.5 min-w-[140px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full animate-pulse ${cfg.dir === "BUY" ? "bg-emerald-500" : "bg-red-500"}`} />
                          <span className={`text-xs font-black tracking-widest ${cfg.dir === "BUY" ? "text-emerald-400" : "text-red-400"}`}>{cfg.dir} OPEN</span>
                          <span className="text-slate-600 text-[9px]">{cfg.sym}</span>
                        </div>
                        {[
                          { label: "Entry",  val: f(cfg.entry, cfg.dec), color: "text-slate-300" },
                          { label: "Stop",   val: f(cfg.sl, cfg.dec),    color: "text-red-400"   },
                          { label: "Target", val: f(cfg.tp, cfg.dec),    color: "text-emerald-400" },
                          { label: "Price",  val: f(price, cfg.dec),     color: isPos ? "text-emerald-400" : "text-red-400" },
                        ].map(r => (
                          <div key={r.label} className="flex items-center justify-between gap-4 text-xs border-b border-slate-800/50 pb-1">
                            <span className="text-slate-600">{r.label}</span>
                            <span className={`font-mono font-semibold ${r.color}`}>{r.val}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col gap-2 min-w-[140px]">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600 text-xs">P&L</span>
                          <span className={`font-mono font-black text-lg ${isPos ? "text-emerald-400" : "text-red-400"}`}>
                            {fp(livePips)}<span className="text-xs font-semibold ml-0.5">p</span>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                          <motion.div className={`h-full rounded-full ${progPct > 50 ? "bg-emerald-500" : "bg-red-500"}`}
                            animate={{ width: `${progPct}%` }} transition={{ duration: 0.1 }} />
                        </div>
                        <div className="flex justify-between text-[9px]">
                          <span className="text-red-800">SL -{cfg.slPips}p</span>
                          <span className="text-emerald-800">TP +{cfg.tpPips}p</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {phase === "result" && res && cfg && (
                    <div className="flex gap-4 h-full items-start flex-wrap">
                      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border self-start ${
                        res.outcome === "WIN"
                          ? "bg-emerald-950/40 border-emerald-800/50"
                          : "bg-red-950/40 border-red-800/50"
                      }`}>
                        <span className="text-2xl">{res.outcome === "WIN" ? "🏆" : "💀"}</span>
                        <div>
                          <div className={`font-black text-sm tracking-widest ${res.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>
                            {res.outcome === "WIN" ? "PROFIT" : "LOSS"}
                          </div>
                          <div className={`font-mono font-bold text-base ${res.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>
                            {fp(res.pips)}p
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 min-w-[130px]">
                        {[
                          { label: "Entry", val: f(cfg.entry, cfg.dec), color: "text-slate-400" },
                          { label: "Exit",  val: f(res.exit, cfg.dec),  color: res.outcome === "WIN" ? "text-emerald-400" : "text-red-400" },
                          { label: "R:R",   val: `1:${(cfg.tpPips / cfg.slPips).toFixed(1)}`, color: "text-slate-400" },
                        ].map(r => (
                          <div key={r.label} className="flex items-center justify-between gap-4 text-xs border-b border-slate-800/50 pb-1">
                            <span className="text-slate-600">{r.label}</span>
                            <span className={`font-mono font-semibold ${r.color}`}>{r.val}</span>
                          </div>
                        ))}
                        {res.saved && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-sm font-black px-2 py-0.5 rounded border ${
                              res.outcome === "WIN" ? "bg-emerald-950 text-emerald-400 border-emerald-800" : "bg-red-950 text-red-400 border-red-800"
                            }`}>{res.outcome === "WIN" ? `+${res.xp} XP` : "-10 XP"}</span>
                            {res.streak > 0 && <span className="text-orange-400 text-sm font-bold">🔥 {res.streak}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── PORTFOLIO TAB ───────────────────────────────────────────── */}
              {tab === "portfolio" && (
                <motion.div key="tab-portfolio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full flex flex-col"
                >
                  {/* Stats row */}
                  <div className="flex items-center gap-0 border-b border-slate-800 shrink-0">
                    {[
                      { label: "Trades",   val: stats.total.toString(),               color: "text-slate-300" },
                      { label: "Win Rate", val: `${stats.winRate}%`,                  color: stats.winRate >= 50 ? "text-emerald-400" : "text-red-400" },
                      { label: "Wins",     val: stats.wins.toString(),                color: "text-emerald-500" },
                      { label: "Losses",   val: stats.losses.toString(),              color: "text-red-500"    },
                      { label: "Total P&L",val: `${fp(stats.totalPips)}p`,            color: stats.totalPips >= 0 ? "text-emerald-400" : "text-red-400" },
                      { label: "Streak",   val: stats.streak > 0 ? `🔥 ${stats.streak}` : "—", color: "text-orange-400" },
                    ].map(s => (
                      <div key={s.label} className="flex flex-col items-center px-3 py-1.5 border-r border-slate-800 last:border-r-0">
                        <span className={`font-mono font-bold text-sm ${s.color}`}>{s.val}</span>
                        <span className="text-[8px] text-slate-700 uppercase tracking-widest mt-0.5">{s.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Trade history table */}
                  {hist.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-slate-700 text-xs">No trades yet — open a position to start tracking.</div>
                  ) : (
                    <div className="flex-1 overflow-y-auto">
                      <div className="grid grid-cols-[52px_58px_34px_1fr_1fr_48px_44px] gap-0 px-3 py-1 sticky top-0 bg-[#040c1a] border-b border-slate-800">
                        {["TIME","PAIR","DIR","ENTRY","EXIT","PIPS","RESULT"].map(h => (
                          <span key={h} className="text-[8px] font-bold uppercase tracking-widest text-slate-700">{h}</span>
                        ))}
                      </div>
                      {hist.map((row, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                          className="grid grid-cols-[52px_58px_34px_1fr_1fr_48px_44px] gap-0 px-3 py-1.5 border-b border-slate-900/50 hover:bg-slate-900/30 transition-colors"
                        >
                          <span className="text-slate-700 text-[10px] font-mono">{row.time}</span>
                          <span className="text-slate-400 text-[10px] font-semibold">{row.sym}</span>
                          <span className={`text-[10px] font-black ${row.dir === "BUY" ? "text-emerald-500" : "text-red-500"}`}>{row.dir}</span>
                          <span className="text-slate-600 text-[10px] font-mono">{f(row.entry, row.dec)}</span>
                          <span className={`text-[10px] font-mono font-semibold ${row.outcome === "WIN" ? "text-emerald-500" : "text-red-500"}`}>{f(row.exit, row.dec)}</span>
                          <span className={`text-[10px] font-mono font-bold ${row.outcome === "WIN" ? "text-emerald-400" : "text-red-400"}`}>{fp(row.pips)}p</span>
                          <span className={`text-[9px] font-black uppercase ${row.outcome === "WIN" ? "text-emerald-500" : "text-red-500"}`}>{row.outcome}</span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── MENTOR TAB ─────────────────────────────────────────────── */}
              {tab === "mentor" && (
                <motion.div key="tab-mentor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full"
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
          </div>
        </div>

      </div>
    </>
  );
}
