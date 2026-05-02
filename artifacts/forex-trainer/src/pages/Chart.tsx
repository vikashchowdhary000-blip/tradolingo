import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fireflies } from "../components/shared";
import LiveChart from "../components/LiveChart";
import { playTradingWin, playTradingLoss, playClick } from "../utils/sounds";

const SYMBOLS = [
  { id: "OANDA:XAUUSD", label: "XAU/USD", desc: "Gold" },
  { id: "FX:EURUSD",    label: "EUR/USD", desc: "Euro" },
  { id: "FX:GBPUSD",    label: "GBP/USD", desc: "Cable" },
  { id: "FX:USDJPY",    label: "USD/JPY", desc: "Yen" },
  { id: "COINBASE:BTCUSD", label: "BTC/USD", desc: "Bitcoin" },
];

const INTERVALS = [
  { id: "5",   label: "5m" },
  { id: "15",  label: "15m" },
  { id: "60",  label: "1h" },
  { id: "240", label: "4h" },
  { id: "D",   label: "1D" },
];

type TradeAction = { direction: "BUY" | "SELL"; symbol: string; time: string };

export default function ChartPage({ onBack }: { onBack: () => void }) {
  const [activeSymbol, setActiveSymbol] = useState(SYMBOLS[0]);
  const [activeInterval, setActiveInterval] = useState(INTERVALS[2]);
  const [trades, setTrades] = useState<TradeAction[]>([]);
  const [flash, setFlash] = useState<"BUY" | "SELL" | null>(null);

  const execute = (direction: "BUY" | "SELL") => {
    if (direction === "BUY") playTradingWin(); else playTradingLoss();
    const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    setTrades((t) => [{ direction, symbol: activeSymbol.label, time: now }, ...t.slice(0, 9)]);
    setFlash(direction);
    setTimeout(() => setFlash(null), 600);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#060D06] text-white relative overflow-hidden">
      <Fireflies />

      {/* ── Header ──────────────────────────────────────────────── */}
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
          <span className="text-sm font-bold text-white">Live Chart</span>
        </div>

        <div className="w-16" />
      </div>

      {/* ── Symbol bar ──────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center gap-2 px-4 py-3 overflow-x-auto scrollbar-hide border-b border-white/5">
        {SYMBOLS.map((s) => (
          <button
            key={s.id}
            onClick={() => { playClick(); setActiveSymbol(s); }}
            className={`flex-shrink-0 flex flex-col items-center px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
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

      {/* ── Interval bar ────────────────────────────────────────── */}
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

      {/* ── TradingView chart ────────────────────────────────────── */}
      <div
        className={`relative z-10 mx-4 rounded-2xl overflow-hidden border transition-all duration-300 flex-shrink-0 ${
          flash === "BUY"
            ? "border-[#4ade80] shadow-[0_0_30px_rgba(74,222,128,0.4)]"
            : flash === "SELL"
            ? "border-[#ef4444] shadow-[0_0_30px_rgba(239,68,68,0.4)]"
            : "border-white/10"
        }`}
      >
        <LiveChart
          symbol={activeSymbol.id}
          interval={activeInterval.id}
          height={420}
        />
      </div>

      {/* ── Buy / Sell buttons ───────────────────────────────────── */}
      <div className="relative z-10 flex gap-4 px-4 pt-5 pb-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => execute("BUY")}
          className="flex-1 flex flex-col items-center gap-1 py-4 rounded-2xl bg-[#4ade80]/15 border border-[#4ade80]/40 hover:bg-[#4ade80]/25 hover:border-[#4ade80]/70 transition-all shadow-[0_0_16px_rgba(74,222,128,0.15)]"
        >
          <span className="text-xl">📈</span>
          <span className="text-[#4ade80] font-black text-lg tracking-widest">BUY</span>
          <span className="text-white/30 text-xs">Long position</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => execute("SELL")}
          className="flex-1 flex flex-col items-center gap-1 py-4 rounded-2xl bg-[#ef4444]/15 border border-[#ef4444]/40 hover:bg-[#ef4444]/25 hover:border-[#ef4444]/70 transition-all shadow-[0_0_16px_rgba(239,68,68,0.15)]"
        >
          <span className="text-xl">📉</span>
          <span className="text-[#ef4444] font-black text-lg tracking-widest">SELL</span>
          <span className="text-white/30 text-xs">Short position</span>
        </motion.button>
      </div>

      {/* ── Trade log ───────────────────────────────────────────── */}
      <AnimatePresence>
        {trades.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 mx-4 mb-6 rounded-2xl bg-white/3 border border-white/8 overflow-hidden"
          >
            <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
              <span className="text-white/40 text-xs font-bold uppercase tracking-widest">Session log</span>
              <span className="text-white/20 text-xs">{trades.length} trade{trades.length !== 1 ? "s" : ""}</span>
            </div>
            <div className="flex flex-col divide-y divide-white/5 max-h-36 overflow-y-auto">
              {trades.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between px-4 py-2"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded-md ${
                        t.direction === "BUY"
                          ? "bg-[#4ade80]/15 text-[#4ade80]"
                          : "bg-[#ef4444]/15 text-[#ef4444]"
                      }`}
                    >
                      {t.direction}
                    </span>
                    <span className="text-white/60 text-xs font-semibold">{t.symbol}</span>
                  </div>
                  <span className="text-white/25 text-xs">{t.time}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state hint */}
      {trades.length === 0 && (
        <div className="relative z-10 text-center pb-8 pt-2">
          <p className="text-white/20 text-xs">Tap BUY or SELL to log a trade decision</p>
        </div>
      )}
    </div>
  );
}
