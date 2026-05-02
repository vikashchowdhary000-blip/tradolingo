import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fireflies } from "../components/shared";
import LiveChart from "../components/LiveChart";
import { playTradingWin, playTradingLoss, playClick, playLevelComplete } from "../utils/sounds";
import { submitTrade } from "../lib/api";

// ─── Symbol configs ────────────────────────────────────────────────────────────
const SYMBOLS = [
  { id: "OANDA:XAUUSD",    label: "XAU/USD", desc: "Gold",    base: 2318.50, pipSize: 0.10,   dec: 2, slPips: 20,  tpPips: 40 },
  { id: "FX:EURUSD",       label: "EUR/USD", desc: "Euro",    base: 1.0852,  pipSize: 0.0001, dec: 5, slPips: 20,  tpPips: 40 },
  { id: "FX:GBPUSD",       label: "GBP/USD", desc: "Cable",   base: 1.2718,  pipSize: 0.0001, dec: 5, slPips: 20,  tpPips: 40 },
  { id: "FX:USDJPY",       label: "USD/JPY", desc: "Yen",     base: 151.42,  pipSize: 0.01,   dec: 3, slPips: 20,  tpPips: 40 },
  { id: "COINBASE:BTCUSD", label: "BTC/USD", desc: "Bitcoin", base: 62150,   pipSize: 1.0,    dec: 0, slPips: 200, tpPips: 400 },
];

const INTERVALS = [
  { id: "5",   label: "5m" },
  { id: "15",  label: "15m" },
  { id: "60",  label: "1h" },
  { id: "240", label: "4h" },
  { id: "D",   label: "1D" },
];

type TradePhase = "idle" | "active" | "result";

interface TradeConfig {
  direction: "BUY" | "SELL";
  symbolLabel: string;
  entry: number; sl: number; tp: number;
  pipSize: number; dec: number;
  slPips: number; tpPips: number;
}

interface SimResult {
  outcome: "WIN" | "LOSS";
  exitPrice: number; pips: number;
  xp: number; streak: number; loaded: boolean;
}

interface SessionTrade {
  direction: "BUY" | "SELL"; symbol: string;
  outcome: "WIN" | "LOSS"; pips: number; time: string;
}

const fmt   = (n: number, d: number) => n.toFixed(d);
const fmtP  = (p: number) => (p >= 0 ? `+${p.toFixed(1)}` : p.toFixed(1));
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ─── FullscreenChart overlay ───────────────────────────────────────────────────
function FullscreenChart({
  symbol, interval, onClose,
  phase, cfg, currentPrice, livePips, progressPct, chartFlash,
}: {
  symbol: typeof SYMBOLS[0]; interval: typeof INTERVALS[0];
  onClose: () => void;
  phase: TradePhase; cfg: TradeConfig | null;
  currentPrice: number; livePips: number; progressPct: number;
  chartFlash: "BUY" | "SELL" | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#060D06] flex flex-col"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/8 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#4ade80] rounded-full animate-pulse" />
          <span className="font-bold text-sm">{symbol.label}</span>
          <span className="text-white/30 text-xs">{symbol.desc}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-white/30 text-xs">{interval.label}</span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/8 hover:bg-white/15 flex items-center justify-center transition-colors"
          >
            <svg className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Chart filling rest of screen */}
      <div className="relative flex-1 min-h-0">
        <div
          className={`absolute inset-0 transition-all duration-300 ${
            chartFlash === "BUY" ? "ring-2 ring-[#4ade80] shadow-[inset_0_0_40px_rgba(74,222,128,0.15)]"
            : chartFlash === "SELL" ? "ring-2 ring-[#ef4444] shadow-[inset_0_0_40px_rgba(239,68,68,0.15)]"
            : ""
          }`}
        >
          <LiveChart symbol={symbol.id} interval={interval.id} height="100%" className="h-full" />
        </div>

        {/* P&L overlay */}
        {(phase === "active" || phase === "result") && cfg && (
          <PnLOverlay phase={phase} cfg={cfg} currentPrice={currentPrice} livePips={livePips} progressPct={progressPct} />
        )}
      </div>
    </motion.div>
  );
}

// ─── P&L overlay (floating chip on chart) ─────────────────────────────────────
function PnLOverlay({ phase, cfg, currentPrice, livePips, progressPct }: {
  phase: TradePhase; cfg: TradeConfig;
  currentPrice: number; livePips: number; progressPct: number;
}) {
  const isPos = livePips >= 0;
  return (
    <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2 z-20 pointer-events-none">
      {/* Direction + price */}
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl backdrop-blur-sm border ${
        cfg.direction === "BUY"
          ? "bg-[#060D06]/80 border-[#4ade80]/40"
          : "bg-[#060D06]/80 border-[#ef4444]/40"
      }`}>
        <span className={`text-xs font-black ${cfg.direction === "BUY" ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
          {cfg.direction}
        </span>
        <span className="text-white/50 text-xs">·</span>
        <span className="font-mono text-xs text-white/80">{fmt(currentPrice, cfg.dec)}</span>
      </div>

      {/* P&L chip */}
      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-sm border ${
        isPos
          ? "bg-[#4ade80]/15 border-[#4ade80]/50 shadow-[0_0_12px_rgba(74,222,128,0.3)]"
          : "bg-[#ef4444]/15 border-[#ef4444]/50 shadow-[0_0_12px_rgba(239,68,68,0.3)]"
      }`}>
        <span className="text-white/40 text-[10px] uppercase tracking-widest">P&L</span>
        <span className={`font-mono font-black text-sm ${isPos ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
          {fmtP(livePips)}p
        </span>
      </div>

      {/* Mini progress bar */}
      {phase === "active" && (
        <div className="w-28 h-2 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${progressPct > 50 ? "bg-[#4ade80]" : "bg-[#ef4444]"}`}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.12 }}
          />
        </div>
      )}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function ChartPage({ onBack, userId }: { onBack: () => void; userId?: number }) {
  const [activeSymbol,   setActiveSymbol]   = useState(SYMBOLS[0]);
  const [activeInterval, setActiveInterval] = useState(INTERVALS[2]);
  const [phase,          setPhase]          = useState<TradePhase>("idle");
  const [currentPrice,   setCurrentPrice]   = useState(0);
  const [result,         setResult]         = useState<SimResult | null>(null);
  const [session,        setSession]        = useState<SessionTrade[]>([]);
  const [chartFlash,     setChartFlash]     = useState<"BUY" | "SELL" | null>(null);
  const [fullscreen,     setFullscreen]     = useState(false);
  const [showLog,        setShowLog]        = useState(false);

  const configRef   = useRef<TradeConfig | null>(null);
  const resolvedRef = useRef(false);

  const cfg = configRef.current;

  // ── Open trade ───────────────────────────────────────────────────────────────
  const openTrade = useCallback((direction: "BUY" | "SELL") => {
    playClick();
    const sym = activeSymbol;
    const jitter = (Math.random() - 0.5) * sym.pipSize * 10;
    const entry = sym.base + jitter;
    const slDist = sym.slPips * sym.pipSize;
    const tpDist = sym.tpPips * sym.pipSize;
    configRef.current = {
      direction, symbolLabel: sym.label, entry,
      sl: direction === "BUY" ? entry - slDist : entry + slDist,
      tp: direction === "BUY" ? entry + tpDist : entry - tpDist,
      pipSize: sym.pipSize, dec: sym.dec,
      slPips: sym.slPips, tpPips: sym.tpPips,
    };
    resolvedRef.current = false;
    setCurrentPrice(entry);
    setResult(null);
    setChartFlash(direction);
    setTimeout(() => setChartFlash(null), 700);
    setPhase("active");
  }, [activeSymbol]);

  // ── Simulation loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "active") return;
    const c = configRef.current;
    if (!c) return;

    let price = c.entry;
    let tick  = 0;

    const iv = setInterval(() => {
      if (resolvedRef.current) return;
      tick++;

      const bias = c.direction === "BUY" ? 0.02 : -0.02;
      price += (Math.random() - 0.5 + bias) * c.pipSize * 6;

      let outcome: "WIN" | "LOSS" | null = null;
      let exitPrice = price;

      if (c.direction === "BUY") {
        if (price <= c.sl) { outcome = "LOSS"; exitPrice = price = c.sl; }
        else if (price >= c.tp) { outcome = "WIN"; exitPrice = price = c.tp; }
      } else {
        if (price >= c.sl) { outcome = "LOSS"; exitPrice = price = c.sl; }
        else if (price <= c.tp) { outcome = "WIN"; exitPrice = price = c.tp; }
      }

      if (!outcome && tick >= 60) {
        outcome = Math.abs(price - c.tp) <= Math.abs(price - c.sl) ? "WIN" : "LOSS";
        exitPrice = price = outcome === "WIN" ? c.tp : c.sl;
      }

      setCurrentPrice(price);

      if (outcome) {
        resolvedRef.current = true;
        const fo = outcome, fe = exitPrice;
        const rawPips = c.direction === "BUY" ? (fe - c.entry) / c.pipSize : (c.entry - fe) / c.pipSize;

        fo === "WIN" ? playLevelComplete() : playTradingLoss();

        const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
        setSession(s => [{ direction: c.direction, symbol: c.symbolLabel, outcome: fo, pips: rawPips, time: now }, ...s.slice(0, 9)]);
        setResult({ outcome: fo, exitPrice: fe, pips: rawPips, xp: 0, streak: 0, loaded: false });
        setPhase("result");

        if (userId && userId > 0) {
          submitTrade({ userId, symbol: c.symbolLabel, direction: c.direction, entryPrice: c.entry, slPrice: c.sl, tpPrice: c.tp, exitPrice: fe, outcome: fo })
            .then(({ xp, streak }) => setResult(r => r ? { ...r, xp, streak, loaded: true } : r))
            .catch(() => setResult(r => r ? { ...r, loaded: true } : r));
        } else {
          setResult(r => r ? { ...r, xp: fo === "WIN" ? 25 : 0, streak: fo === "WIN" ? 1 : 0, loaded: true } : r);
        }
      }
    }, 150);

    return () => clearInterval(iv);
  }, [phase, userId]);

  // ── Derived values ───────────────────────────────────────────────────────────
  const progressPct = cfg && phase !== "idle"
    ? clamp(cfg.direction === "BUY"
        ? ((currentPrice - cfg.sl) / (cfg.tp - cfg.sl)) * 100
        : ((cfg.sl - currentPrice) / (cfg.sl - cfg.tp)) * 100,
      2, 98)
    : 50;

  const livePips = cfg
    ? cfg.direction === "BUY"
      ? (currentPrice - cfg.entry) / cfg.pipSize
      : (cfg.entry - currentPrice) / cfg.pipSize
    : 0;

  const wins   = session.filter(t => t.outcome === "WIN").length;
  const losses = session.filter(t => t.outcome === "LOSS").length;

  // ── Fullscreen overlay ───────────────────────────────────────────────────────
  return (
    <>
      <AnimatePresence>
        {fullscreen && (
          <FullscreenChart
            symbol={activeSymbol} interval={activeInterval}
            onClose={() => setFullscreen(false)}
            phase={phase} cfg={cfg} currentPrice={currentPrice}
            livePips={livePips} progressPct={progressPct} chartFlash={chartFlash}
          />
        )}
      </AnimatePresence>

      {/* ── Main layout: fixed-height screen split ────────────────────────── */}
      <div className="h-screen flex flex-col bg-[#060D06] text-white overflow-hidden relative">
        <Fireflies />

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2 border-b border-white/5 shrink-0">
          <button onClick={onBack} className="flex items-center gap-1.5 text-white/40 hover:text-white/80 transition-colors text-sm">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4ade80] rounded-full animate-pulse" />
            <span className="text-sm font-bold">Live Chart</span>
          </div>
          <div className="flex items-center gap-2">
            {session.length > 0 && (
              <button onClick={() => setShowLog(v => !v)} className="text-xs text-white/30 hover:text-white/60 transition-colors">
                <span className="text-[#4ade80]/70">{wins}W</span>
                {" "}
                <span className="text-[#ef4444]/70">{losses}L</span>
              </button>
            )}
          </div>
        </div>

        {/* ── Symbol bar ──────────────────────────────────────────────────── */}
        <div className="relative z-10 flex items-center gap-1.5 px-4 py-2 overflow-x-auto border-b border-white/5 shrink-0">
          {SYMBOLS.map(s => (
            <button
              key={s.id}
              disabled={phase === "active"}
              onClick={() => { playClick(); setActiveSymbol(s); }}
              className={`flex-shrink-0 px-3 py-1 rounded-lg text-xs font-bold transition-all disabled:opacity-40 ${
                activeSymbol.id === s.id
                  ? "bg-[#4ade80]/20 border border-[#4ade80]/50 text-[#4ade80]"
                  : "text-white/40 hover:text-white/70 border border-transparent hover:border-white/10"
              }`}
            >
              {s.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-1 shrink-0 pl-2">
            {INTERVALS.map(iv => (
              <button
                key={iv.id}
                onClick={() => { playClick(); setActiveInterval(iv); }}
                className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
                  activeInterval.id === iv.id ? "bg-white/10 text-white/80" : "text-white/25 hover:text-white/50"
                }`}
              >
                {iv.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Chart area — fills remaining space ──────────────────────────── */}
        <div
          className={`relative z-10 flex-1 min-h-0 transition-all duration-300 ${
            chartFlash === "BUY"  ? "ring-2 ring-[#4ade80]/60 shadow-[inset_0_0_40px_rgba(74,222,128,0.1)]"
            : chartFlash === "SELL" ? "ring-2 ring-[#ef4444]/60 shadow-[inset_0_0_40px_rgba(239,68,68,0.1)]"
            : ""
          }`}
        >
          {/* TradingView fills 100% of this flex child */}
          <LiveChart symbol={activeSymbol.id} interval={activeInterval.id} height="100%" className="h-full" />

          {/* Fullscreen button */}
          <button
            onClick={() => setFullscreen(true)}
            className="absolute top-3 left-3 z-20 w-8 h-8 rounded-lg bg-[#060D06]/70 backdrop-blur-sm border border-white/15 hover:bg-[#060D06]/90 hover:border-white/30 flex items-center justify-center transition-all group"
            title="Fullscreen"
          >
            <svg className="w-3.5 h-3.5 text-white/50 group-hover:text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>

          {/* Live P&L overlay (visible when trade is open) */}
          <AnimatePresence>
            {(phase === "active" || phase === "result") && cfg && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                <PnLOverlay phase={phase} cfg={cfg} currentPrice={currentPrice} livePips={livePips} progressPct={progressPct} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Bottom panel — fixed height ──────────────────────────────────── */}
        <div className="relative z-10 shrink-0 border-t border-white/8 bg-[#060D06]/95 backdrop-blur-md">
          <AnimatePresence mode="wait">

            {/* IDLE */}
            {phase === "idle" && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex gap-3 px-4 py-3"
              >
                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openTrade("BUY")}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#4ade80]/12 border border-[#4ade80]/40 hover:bg-[#4ade80]/20 hover:border-[#4ade80]/70 transition-all"
                >
                  <span className="text-lg">📈</span>
                  <div className="text-left">
                    <div className="text-[#4ade80] font-black text-base tracking-widest leading-none">BUY</div>
                    <div className="text-white/30 text-[10px] mt-0.5">SL {activeSymbol.slPips}p · TP {activeSymbol.tpPips}p</div>
                  </div>
                </motion.button>

                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openTrade("SELL")}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#ef4444]/12 border border-[#ef4444]/40 hover:bg-[#ef4444]/20 hover:border-[#ef4444]/70 transition-all"
                >
                  <span className="text-lg">📉</span>
                  <div className="text-left">
                    <div className="text-[#ef4444] font-black text-base tracking-widest leading-none">SELL</div>
                    <div className="text-white/30 text-[10px] mt-0.5">SL {activeSymbol.slPips}p · TP {activeSymbol.tpPips}p</div>
                  </div>
                </motion.button>
              </motion.div>
            )}

            {/* ACTIVE */}
            {phase === "active" && cfg && (
              <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="px-4 pt-3 pb-3"
              >
                {/* header row */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-black px-2 py-0.5 rounded-md tracking-widest ${
                      cfg.direction === "BUY" ? "bg-[#4ade80]/20 text-[#4ade80]" : "bg-[#ef4444]/20 text-[#ef4444]"
                    }`}>{cfg.direction}</span>
                    <span className="text-white/50 text-xs font-bold">{cfg.symbolLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                    <span className="text-white/25 text-xs">Simulating…</span>
                  </div>
                </div>

                {/* price grid */}
                <div className="grid grid-cols-4 gap-1.5 mb-2">
                  {[
                    { label: "ENTRY",  val: fmt(cfg.entry,        cfg.dec), color: "text-white/60" },
                    { label: "STOP",   val: fmt(cfg.sl,           cfg.dec), color: "text-[#ef4444]" },
                    { label: "TARGET", val: fmt(cfg.tp,           cfg.dec), color: "text-[#4ade80]" },
                    { label: "NOW",    val: fmt(currentPrice,     cfg.dec), color: livePips >= 0 ? "text-[#4ade80]" : "text-[#ef4444]" },
                  ].map(c => (
                    <div key={c.label} className="flex flex-col items-center bg-white/4 rounded-lg py-1.5">
                      <span className="text-white/20 text-[9px] uppercase tracking-widest">{c.label}</span>
                      <span className={`font-mono font-bold text-[10px] ${c.color}`}>{c.val}</span>
                    </div>
                  ))}
                </div>

                {/* P&L + bar */}
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-white/25 text-xs w-8">P&L</span>
                  <div className="flex-1 h-2 rounded-full bg-white/6 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${progressPct > 50 ? "bg-[#4ade80]" : "bg-[#ef4444]"}`}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                  <span className={`font-mono font-black text-sm w-20 text-right ${livePips >= 0 ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                    {fmtP(livePips)} pips
                  </span>
                </div>
                <div className="flex justify-between px-8">
                  <span className="text-[9px] text-[#ef4444]/40">SL -{cfg.slPips}p</span>
                  <span className="text-[9px] text-[#4ade80]/40">TP +{cfg.tpPips}p</span>
                </div>
              </motion.div>
            )}

            {/* RESULT */}
            {phase === "result" && result && cfg && (
              <motion.div key="result"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className={`px-4 pt-3 pb-3 border-t-2 ${
                  result.outcome === "WIN" ? "border-[#4ade80]/60" : "border-[#ef4444]/60"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  {/* Left: outcome */}
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{result.outcome === "WIN" ? "🏆" : "💀"}</span>
                    <div>
                      <div className={`font-black text-base leading-none ${result.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                        {result.outcome === "WIN" ? "Take Profit!" : "Stop Loss"}
                      </div>
                      <div className="text-white/30 text-xs">{cfg.direction} {cfg.symbolLabel}</div>
                    </div>
                  </div>

                  {/* Right: pips + XP */}
                  <div className="text-right">
                    <div className={`font-mono font-black text-xl ${result.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                      {fmtP(result.pips)}p
                    </div>
                    {result.loaded ? (
                      <div className="flex items-center gap-2 justify-end mt-0.5">
                        <span className={`text-xs font-bold ${result.outcome === "WIN" ? "text-[#4ade80]/70" : "text-[#ef4444]/70"}`}>
                          {result.outcome === "WIN" ? "+25 XP" : "-10 XP"}
                        </span>
                        {result.streak > 0 && (
                          <span className="text-xs text-orange-400">🔥 {result.streak}</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-white/20 animate-pulse">saving…</span>
                    )}
                  </div>
                </div>

                {/* Entry → Exit + Trade Again */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-white/30 flex-1">
                    <span className="font-mono">{fmt(cfg.entry, cfg.dec)}</span>
                    <span>→</span>
                    <span className={`font-mono font-bold ${result.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                      {fmt(result.exitPrice, cfg.dec)}
                    </span>
                    <span className="text-white/20">· 1:{(cfg.tpPips / cfg.slPips).toFixed(1)} RR</span>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => { playClick(); setPhase("idle"); }}
                    className="px-4 py-2 rounded-xl bg-white/8 border border-white/12 hover:bg-white/14 text-xs font-bold text-white/60 transition-all shrink-0"
                  >
                    Trade Again →
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Session log drawer */}
          <AnimatePresence>
            {showLog && session.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden border-t border-white/5"
              >
                <div className="flex flex-col divide-y divide-white/5 max-h-40 overflow-y-auto">
                  {session.map((t, i) => (
                    <div key={i} className="flex items-center justify-between px-4 py-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                          t.direction === "BUY" ? "bg-[#4ade80]/15 text-[#4ade80]" : "bg-[#ef4444]/15 text-[#ef4444]"
                        }`}>{t.direction}</span>
                        <span className="text-white/40 text-xs">{t.symbol}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-mono font-bold ${t.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                          {fmtP(t.pips)}p
                        </span>
                        <span className="text-white/20 text-xs">{t.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
