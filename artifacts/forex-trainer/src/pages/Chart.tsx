import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fireflies } from "../components/shared";
import LiveChart from "../components/LiveChart";
import { playTradingWin, playTradingLoss, playClick, playLevelComplete } from "../utils/sounds";
import { submitTrade } from "../lib/api";

// ─── Symbol configs ────────────────────────────────────────────────────────────
const SYMBOLS = [
  { id: "OANDA:XAUUSD",    label: "XAU/USD", desc: "Gold",    base: 2318.50, pipSize: 0.10,   dec: 2,  slPips: 20, tpPips: 40 },
  { id: "FX:EURUSD",       label: "EUR/USD", desc: "Euro",    base: 1.0852,  pipSize: 0.0001, dec: 5,  slPips: 20, tpPips: 40 },
  { id: "FX:GBPUSD",       label: "GBP/USD", desc: "Cable",   base: 1.2718,  pipSize: 0.0001, dec: 5,  slPips: 20, tpPips: 40 },
  { id: "FX:USDJPY",       label: "USD/JPY", desc: "Yen",     base: 151.42,  pipSize: 0.01,   dec: 3,  slPips: 20, tpPips: 40 },
  { id: "COINBASE:BTCUSD", label: "BTC/USD", desc: "Bitcoin", base: 62150,   pipSize: 1.0,    dec: 0,  slPips: 200, tpPips: 400 },
];

const INTERVALS = [
  { id: "5",   label: "5m" },
  { id: "15",  label: "15m" },
  { id: "60",  label: "1h" },
  { id: "240", label: "4h" },
  { id: "D",   label: "1D" },
];

// ─── Types ─────────────────────────────────────────────────────────────────────
type TradePhase = "idle" | "active" | "result";

interface TradeConfig {
  direction: "BUY" | "SELL";
  symbolId: string;
  symbolLabel: string;
  entry: number;
  sl: number;
  tp: number;
  pipSize: number;
  dec: number;
  slPips: number;
  tpPips: number;
}

interface SimResult {
  outcome: "WIN" | "LOSS";
  exitPrice: number;
  pips: number;
  xp: number;
  streak: number;
  loaded: boolean;
}

interface SessionTrade {
  direction: "BUY" | "SELL";
  symbol: string;
  outcome: "WIN" | "LOSS";
  pips: number;
  time: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
const fmt = (n: number, dec: number) => n.toFixed(dec);
const fmtPips = (p: number) => (p >= 0 ? `+${p.toFixed(1)}` : p.toFixed(1));
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ─── Component ─────────────────────────────────────────────────────────────────
export default function ChartPage({
  onBack,
  userId,
}: {
  onBack: () => void;
  userId?: number;
}) {
  const [activeSymbol, setActiveSymbol] = useState(SYMBOLS[0]);
  const [activeInterval, setActiveInterval] = useState(INTERVALS[2]);
  const [phase, setPhase] = useState<TradePhase>("idle");
  const [currentPrice, setCurrentPrice] = useState(0);
  const [result, setResult] = useState<SimResult | null>(null);
  const [session, setSession] = useState<SessionTrade[]>([]);
  const [chartFlash, setChartFlash] = useState<"BUY" | "SELL" | null>(null);

  const configRef = useRef<TradeConfig | null>(null);
  const resolvedRef = useRef(false);

  // ── Open a trade ────────────────────────────────────────────────────────────
  const openTrade = useCallback(
    (direction: "BUY" | "SELL") => {
      playClick();
      const sym = activeSymbol;
      // Jitter entry price ±5 pips from base so chart matches "current" price
      const jitter = (Math.random() - 0.5) * sym.pipSize * 10;
      const entry = sym.base + jitter;
      const slDist = sym.slPips * sym.pipSize;
      const tpDist = sym.tpPips * sym.pipSize;
      const sl = direction === "BUY" ? entry - slDist : entry + slDist;
      const tp = direction === "BUY" ? entry + tpDist : entry - tpDist;

      configRef.current = {
        direction,
        symbolId: sym.id,
        symbolLabel: sym.label,
        entry,
        sl,
        tp,
        pipSize: sym.pipSize,
        dec: sym.dec,
        slPips: sym.slPips,
        tpPips: sym.tpPips,
      };
      resolvedRef.current = false;
      setCurrentPrice(entry);
      setResult(null);
      setChartFlash(direction);
      setTimeout(() => setChartFlash(null), 700);
      setPhase("active");
    },
    [activeSymbol],
  );

  // ── Simulation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "active") return;
    const cfg = configRef.current;
    if (!cfg) return;

    let price = cfg.entry;
    let tick = 0;

    const interval = setInterval(() => {
      if (resolvedRef.current) return;
      tick++;

      // Slight directional bias (+2% towards trade direction)
      const bias = cfg.direction === "BUY" ? 0.02 : -0.02;
      const move = (Math.random() - 0.5 + bias) * cfg.pipSize * 6;
      price = price + move;

      let outcome: "WIN" | "LOSS" | null = null;
      let exitPrice = price;

      if (cfg.direction === "BUY") {
        if (price <= cfg.sl) { outcome = "LOSS"; exitPrice = cfg.sl; price = cfg.sl; }
        else if (price >= cfg.tp) { outcome = "WIN"; exitPrice = cfg.tp; price = cfg.tp; }
      } else {
        if (price >= cfg.sl) { outcome = "LOSS"; exitPrice = cfg.sl; price = cfg.sl; }
        else if (price <= cfg.tp) { outcome = "WIN"; exitPrice = cfg.tp; price = cfg.tp; }
      }

      // Force resolve after 60 ticks (~9s)
      if (!outcome && tick >= 60) {
        const dSL = Math.abs(price - cfg.sl);
        const dTP = Math.abs(price - cfg.tp);
        outcome = dTP <= dSL ? "WIN" : "LOSS";
        exitPrice = outcome === "WIN" ? cfg.tp : cfg.sl;
        price = exitPrice;
      }

      setCurrentPrice(price);

      if (outcome) {
        resolvedRef.current = true;
        const finalOutcome = outcome;
        const finalExit = exitPrice;
        const rawPips =
          cfg.direction === "BUY"
            ? (finalExit - cfg.entry) / cfg.pipSize
            : (cfg.entry - finalExit) / cfg.pipSize;

        if (finalOutcome === "WIN") { playLevelComplete(); } else { playTradingLoss(); }

        const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
        setSession((s) => [
          { direction: cfg.direction, symbol: cfg.symbolLabel, outcome: finalOutcome, pips: rawPips, time: now },
          ...s.slice(0, 9),
        ]);

        setResult({ outcome: finalOutcome, exitPrice: finalExit, pips: rawPips, xp: 0, streak: 0, loaded: false });
        setPhase("result");

        // Persist to backend
        if (userId && userId > 0) {
          submitTrade({
            userId,
            symbol: cfg.symbolLabel,
            direction: cfg.direction,
            entryPrice: cfg.entry,
            slPrice: cfg.sl,
            tpPrice: cfg.tp,
            exitPrice: finalExit,
            outcome: finalOutcome,
          })
            .then(({ xp, streak }) => {
              setResult((r) => (r ? { ...r, xp, streak, loaded: true } : r));
            })
            .catch(() => {
              setResult((r) => (r ? { ...r, loaded: true } : r));
            });
        } else {
          // Demo mode — fake XP/streak for UI
          setResult((r) => r ? { ...r, xp: finalOutcome === "WIN" ? 25 : 0, streak: finalOutcome === "WIN" ? 1 : 0, loaded: true } : r);
        }
      }
    }, 150);

    return () => clearInterval(interval);
  }, [phase, userId]);

  // ── P&L progress bar 0–100 ─────────────────────────────────────────────────
  const cfg = configRef.current;
  const progressPct =
    cfg && phase !== "idle"
      ? clamp(
          cfg.direction === "BUY"
            ? ((currentPrice - cfg.sl) / (cfg.tp - cfg.sl)) * 100
            : ((cfg.sl - currentPrice) / (cfg.sl - cfg.tp)) * 100,
          2,
          98,
        )
      : 50;

  const livePips =
    cfg
      ? cfg.direction === "BUY"
        ? (currentPrice - cfg.entry) / cfg.pipSize
        : (cfg.entry - currentPrice) / cfg.pipSize
      : 0;

  return (
    <div className="flex flex-col min-h-screen bg-[#060D06] text-white relative overflow-hidden">
      <Fireflies />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/5">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-white/40 hover:text-white/80 transition-colors text-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#4ade80] rounded-full animate-pulse" />
          <span className="text-sm font-bold">Live Chart</span>
        </div>
        <div className="w-16 flex justify-end">
          {session.length > 0 && (
            <span className="text-xs text-white/30">
              {session.filter((t) => t.outcome === "WIN").length}W{" "}
              {session.filter((t) => t.outcome === "LOSS").length}L
            </span>
          )}
        </div>
      </div>

      {/* ── Symbol bar ──────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center gap-2 px-4 py-3 overflow-x-auto border-b border-white/5">
        {SYMBOLS.map((s) => (
          <button
            key={s.id}
            disabled={phase === "active"}
            onClick={() => { playClick(); setActiveSymbol(s); }}
            className={`flex-shrink-0 flex flex-col items-center px-3 py-1.5 rounded-xl text-xs font-bold transition-all disabled:opacity-40 ${
              activeSymbol.id === s.id
                ? "bg-[#4ade80]/20 border border-[#4ade80]/50 text-[#4ade80]"
                : "text-white/40 hover:text-white/70 border border-transparent hover:border-white/10"
            }`}
          >
            <span>{s.label}</span>
            <span className="font-normal opacity-60">{s.desc}</span>
          </button>
        ))}
      </div>

      {/* ── Interval bar ────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center gap-1.5 px-4 py-2">
        {INTERVALS.map((iv) => (
          <button
            key={iv.id}
            onClick={() => { playClick(); setActiveInterval(iv); }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              activeInterval.id === iv.id
                ? "bg-[#4ade80]/15 text-[#4ade80]"
                : "text-white/30 hover:text-white/60"
            }`}
          >
            {iv.label}
          </button>
        ))}
      </div>

      {/* ── TradingView chart ────────────────────────────────────────────────── */}
      <div
        className={`relative z-10 mx-4 rounded-2xl overflow-hidden border transition-all duration-300 flex-shrink-0 ${
          chartFlash === "BUY"
            ? "border-[#4ade80] shadow-[0_0_30px_rgba(74,222,128,0.4)]"
            : chartFlash === "SELL"
            ? "border-[#ef4444] shadow-[0_0_30px_rgba(239,68,68,0.4)]"
            : "border-white/10"
        }`}
      >
        <LiveChart symbol={activeSymbol.id} interval={activeInterval.id} height={340} />
      </div>

      {/* ── Trade panel ─────────────────────────────────────────────────────── */}
      <div className="relative z-10 px-4 pt-4 pb-6 flex flex-col gap-4">

        {/* ── IDLE: BUY / SELL buttons ──────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}
                onClick={() => openTrade("BUY")}
                className="flex-1 flex flex-col items-center gap-1 py-5 rounded-2xl bg-[#4ade80]/12 border border-[#4ade80]/40 hover:bg-[#4ade80]/22 hover:border-[#4ade80]/70 transition-all shadow-[0_0_16px_rgba(74,222,128,0.12)]"
              >
                <span className="text-2xl">📈</span>
                <span className="text-[#4ade80] font-black text-xl tracking-widest">BUY</span>
                <span className="text-white/30 text-xs">Long · SL {activeSymbol.slPips}p / TP {activeSymbol.tpPips}p</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.96 }}
                onClick={() => openTrade("SELL")}
                className="flex-1 flex flex-col items-center gap-1 py-5 rounded-2xl bg-[#ef4444]/12 border border-[#ef4444]/40 hover:bg-[#ef4444]/22 hover:border-[#ef4444]/70 transition-all shadow-[0_0_16px_rgba(239,68,68,0.12)]"
              >
                <span className="text-2xl">📉</span>
                <span className="text-[#ef4444] font-black text-xl tracking-widest">SELL</span>
                <span className="text-white/30 text-xs">Short · SL {activeSymbol.slPips}p / TP {activeSymbol.tpPips}p</span>
              </motion.button>
            </motion.div>
          )}

          {/* ── ACTIVE: live trade panel ─────────────────────────────────────── */}
          {phase === "active" && cfg && (
            <motion.div
              key="active"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className={`rounded-2xl border p-5 ${
                cfg.direction === "BUY"
                  ? "bg-[#4ade80]/5 border-[#4ade80]/30"
                  : "bg-[#ef4444]/5 border-[#ef4444]/30"
              }`}
            >
              {/* Header row */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-black px-2.5 py-1 rounded-lg tracking-widest ${
                      cfg.direction === "BUY" ? "bg-[#4ade80]/20 text-[#4ade80]" : "bg-[#ef4444]/20 text-[#ef4444]"
                    }`}
                  >
                    {cfg.direction}
                  </span>
                  <span className="text-white/60 text-sm font-bold">{cfg.symbolLabel}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-[#4ade80] rounded-full animate-pulse" />
                  <span className="text-white/30 text-xs">Simulating…</span>
                </div>
              </div>

              {/* Price grid */}
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[
                  { label: "ENTRY",  value: fmt(cfg.entry, cfg.dec),       color: "text-white/70" },
                  { label: "STOP",   value: fmt(cfg.sl,    cfg.dec),       color: "text-[#ef4444]" },
                  { label: "TARGET", value: fmt(cfg.tp,    cfg.dec),       color: "text-[#4ade80]" },
                  { label: "NOW",    value: fmt(currentPrice, cfg.dec),    color: livePips >= 0 ? "text-[#4ade80]" : "text-[#ef4444]" },
                ].map((cell) => (
                  <div key={cell.label} className="flex flex-col items-center bg-white/3 rounded-xl py-2 px-1">
                    <span className="text-white/25 text-[9px] uppercase tracking-widest mb-0.5">{cell.label}</span>
                    <span className={`font-mono font-bold text-xs ${cell.color}`}>{cell.value}</span>
                  </div>
                ))}
              </div>

              {/* P&L row */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/30 text-xs">P&L</span>
                <span
                  className={`text-sm font-black font-mono ${
                    livePips >= 0 ? "text-[#4ade80]" : "text-[#ef4444]"
                  }`}
                >
                  {fmtPips(livePips)} pips
                </span>
              </div>

              {/* Progress bar: SL ←→ TP */}
              <div className="relative h-3 rounded-full bg-white/5 overflow-hidden">
                {/* Fill from left */}
                <motion.div
                  className={`absolute inset-y-0 left-0 rounded-full ${
                    progressPct > 50 ? "bg-[#4ade80]" : "bg-[#ef4444]"
                  }`}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.12 }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-[#ef4444]/60">SL -{cfg.slPips}p</span>
                <span className="text-[10px] text-[#4ade80]/60">TP +{cfg.tpPips}p</span>
              </div>
            </motion.div>
          )}

          {/* ── RESULT card ─────────────────────────────────────────────────── */}
          {phase === "result" && result && cfg && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className={`rounded-2xl border p-5 ${
                result.outcome === "WIN"
                  ? "bg-[#4ade80]/8 border-[#4ade80]/50 shadow-[0_0_24px_rgba(74,222,128,0.2)]"
                  : "bg-[#ef4444]/8 border-[#ef4444]/50 shadow-[0_0_24px_rgba(239,68,68,0.2)]"
              }`}
            >
              {/* Outcome header */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{result.outcome === "WIN" ? "🏆" : "💀"}</span>
                <div>
                  <div
                    className={`text-xl font-black ${
                      result.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"
                    }`}
                  >
                    {result.outcome === "WIN" ? "Take Profit Hit!" : "Stop Loss Hit"}
                  </div>
                  <div className="text-white/40 text-xs">
                    {cfg.direction} {cfg.symbolLabel} • {fmtPips(result.pips)} pips
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="flex flex-col items-center bg-white/3 rounded-xl py-2">
                  <span className="text-white/25 text-[9px] uppercase tracking-widest mb-0.5">Entry</span>
                  <span className="font-mono text-xs text-white/70">{fmt(cfg.entry, cfg.dec)}</span>
                </div>
                <div className="flex flex-col items-center bg-white/3 rounded-xl py-2">
                  <span className="text-white/25 text-[9px] uppercase tracking-widest mb-0.5">Exit</span>
                  <span className={`font-mono text-xs font-bold ${result.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                    {fmt(result.exitPrice, cfg.dec)}
                  </span>
                </div>
                <div className="flex flex-col items-center bg-white/3 rounded-xl py-2">
                  <span className="text-white/25 text-[9px] uppercase tracking-widest mb-0.5">RR</span>
                  <span className="font-mono text-xs text-white/70">
                    1:{(cfg.tpPips / cfg.slPips).toFixed(1)}
                  </span>
                </div>
              </div>

              {/* XP badge */}
              {result.loaded ? (
                <div className="flex items-center justify-center gap-4 mb-5">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${
                    result.outcome === "WIN" ? "bg-[#4ade80]/15 text-[#4ade80]" : "bg-[#ef4444]/15 text-[#ef4444]"
                  }`}>
                    <span className="text-sm font-black">
                      {result.outcome === "WIN" ? "+25 XP" : "-10 XP"}
                    </span>
                  </div>
                  {result.streak > 0 && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/15 text-orange-400">
                      <span className="text-sm font-black">🔥 {result.streak}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex justify-center mb-5">
                  <span className="text-white/20 text-xs animate-pulse">Saving result…</span>
                </div>
              )}

              {/* Trade Again button */}
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => { playClick(); setPhase("idle"); }}
                className="w-full py-3 rounded-xl bg-white/6 border border-white/12 hover:bg-white/10 transition-all text-sm font-bold text-white/70"
              >
                Trade Again →
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Session log ─────────────────────────────────────────────────── */}
        <AnimatePresence>
          {session.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-white/3 border border-white/8 overflow-hidden"
            >
              <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <span className="text-white/35 text-xs font-bold uppercase tracking-widest">Session log</span>
                <div className="flex gap-3 text-xs">
                  <span className="text-[#4ade80]/70">
                    {session.filter((t) => t.outcome === "WIN").length}W
                  </span>
                  <span className="text-[#ef4444]/70">
                    {session.filter((t) => t.outcome === "LOSS").length}L
                  </span>
                </div>
              </div>
              <div className="flex flex-col divide-y divide-white/5 max-h-40 overflow-y-auto">
                {session.map((t, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between px-4 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                          t.direction === "BUY" ? "bg-[#4ade80]/15 text-[#4ade80]" : "bg-[#ef4444]/15 text-[#ef4444]"
                        }`}
                      >
                        {t.direction}
                      </span>
                      <span className="text-white/50 text-xs">{t.symbol}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold font-mono ${
                          t.outcome === "WIN" ? "text-[#4ade80]" : "text-[#ef4444]"
                        }`}
                      >
                        {fmtPips(t.pips)}p
                      </span>
                      <span className="text-white/20 text-xs">{t.time}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Idle hint ────────────────────────────────────────────────────── */}
        {phase === "idle" && session.length === 0 && (
          <p className="text-center text-white/20 text-xs pb-2">
            BUY or SELL to run a simulation — SL and TP are auto-set
          </p>
        )}
      </div>
    </div>
  );
}
