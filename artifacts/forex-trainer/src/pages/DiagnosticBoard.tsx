import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CoffeeButton from "../components/CoffeeButton";

// ─── Trading Facts ─────────────────────────────────────────────────────────────

const FACTS = [
  {
    emoji: "💰",
    fact: "The forex market trades over $7.5 trillion every single day — more than all the world's stock markets combined.",
    label: "Market Size",
    color: "#4ade80",
    bg: "rgba(74,222,128,0.10)",
    border: "rgba(74,222,128,0.22)",
  },
  {
    emoji: "🏦",
    fact: "Institutional traders — banks and hedge funds — control 90% of forex volume. Learning to trade like them is the edge most retail traders never find.",
    label: "Institutions",
    color: "#22d3ee",
    bg: "rgba(34,211,238,0.10)",
    border: "rgba(34,211,238,0.22)",
  },
  {
    emoji: "📊",
    fact: "EUR/USD is the world's most traded currency pair, accounting for nearly 23% of all daily forex transactions.",
    label: "Currency Pairs",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.10)",
    border: "rgba(167,139,250,0.22)",
  },
  {
    emoji: "⚠️",
    fact: "80% of retail forex traders lose money. The #1 reason? Trading without a risk management strategy.",
    label: "Risk Reality",
    color: "#f87171",
    bg: "rgba(248,113,113,0.10)",
    border: "rgba(248,113,113,0.22)",
  },
  {
    emoji: "🕯️",
    fact: "A single candlestick tells you the open, high, low, and close of a session — and reveals the war between buyers and sellers.",
    label: "Candlesticks",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.10)",
    border: "rgba(251,191,36,0.22)",
  },
  {
    emoji: "🧠",
    fact: "Smart Money Concepts (SMC) is how institutional traders create liquidity traps — hunting retail stop losses before reversing.",
    label: "Smart Money",
    color: "#4ade80",
    bg: "rgba(74,222,128,0.10)",
    border: "rgba(74,222,128,0.22)",
  },
  {
    emoji: "🌍",
    fact: "The forex market runs 24 hours a day, 5 days a week across three major sessions: Tokyo, London, and New York.",
    label: "Market Sessions",
    color: "#22d3ee",
    bg: "rgba(34,211,238,0.10)",
    border: "rgba(34,211,238,0.22)",
  },
  {
    emoji: "📍",
    fact: "A 'pip' is the smallest standard price movement in forex. On EUR/USD, 1 pip = $10 profit or loss per standard lot.",
    label: "Pips Explained",
    color: "#fb923c",
    bg: "rgba(251,146,60,0.10)",
    border: "rgba(251,146,60,0.22)",
  },
  {
    emoji: "🦁",
    fact: "George Soros made over $1 billion in a single day by short-selling the British Pound in 1992 — known as Black Wednesday.",
    label: "Trading Legend",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.10)",
    border: "rgba(251,191,36,0.22)",
  },
  {
    emoji: "📈",
    fact: "Support and resistance levels are price zones where big institutions have placed massive buy or sell orders — they act like magnets.",
    label: "Support & Resistance",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.10)",
    border: "rgba(167,139,250,0.22)",
  },
];

// ─── Animated floating shapes ──────────────────────────────────────────────────

function FloatingShape({ x, y, size, delay, color, shape }: {
  x: number; y: number; size: number; delay: number; color: string; shape: "circle" | "square" | "triangle";
}) {
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: `${x}%`, top: `${y}%` }}
      animate={{ y: [-10, 10, -10], opacity: [0.3, 0.6, 0.3], rotate: [0, 15, 0] }}
      transition={{ duration: 4 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <div
        style={{
          width: size, height: size,
          background: color,
          borderRadius: shape === "circle" ? "50%" : shape === "square" ? "4px" : "0",
          opacity: 0.15,
          clipPath: shape === "triangle" ? "polygon(50% 0%, 0% 100%, 100% 100%)" : undefined,
        }}
      />
    </motion.div>
  );
}

// ─── Candlestick cartoon character ────────────────────────────────────────────

function CartoonCandle({ color }: { color: string }) {
  return (
    <motion.svg
      width="48" height="80" viewBox="0 0 48 80"
      animate={{ scaleY: [1, 1.04, 1], y: [0, -4, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Wick top */}
      <motion.rect x="22" y="0" width="4" height="16" rx="2" fill={color} opacity={0.6}
        animate={{ scaleY: [1, 1.2, 0.8, 1] }} transition={{ duration: 1.8, repeat: Infinity, delay: 0.3 }} />
      {/* Body */}
      <rect x="8" y="16" width="32" height="40" rx="6" fill={color} />
      {/* Shine */}
      <rect x="12" y="20" width="6" height="14" rx="3" fill="white" opacity={0.25} />
      {/* Eyes */}
      <circle cx="17" cy="34" r="4" fill="white" />
      <circle cx="31" cy="34" r="4" fill="white" />
      <circle cx="18" cy="35" r="2.5" fill="#040c0a" />
      <circle cx="32" cy="35" r="2.5" fill="#040c0a" />
      {/* Smile */}
      <path d="M 16 44 Q 24 50 32 44" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Wick bottom */}
      <motion.rect x="22" y="56" width="4" height="18" rx="2" fill={color} opacity={0.6}
        animate={{ scaleY: [1, 0.7, 1.3, 1] }} transition={{ duration: 1.8, repeat: Infinity, delay: 0.5 }} />
    </motion.svg>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function DiagnosticBoard({ onComplete }: { onComplete: () => void }) {
  const [factIdx,   setFactIdx]   = useState(0);
  const [progress,  setProgress]  = useState(0);
  const totalDuration = 9500; // ms total before auto-proceed
  const factInterval  = 2400; // ms per fact
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // cycle facts
  useEffect(() => {
    const iv = setInterval(() => {
      setFactIdx(i => (i + 1) % FACTS.length);
    }, factInterval);
    return () => clearInterval(iv);
  }, []);

  // smooth progress bar
  useEffect(() => {
    const start = Date.now();
    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / totalDuration) * 100, 100);
      setProgress(pct);
      if (elapsed >= totalDuration) {
        clearInterval(progressRef.current!);
        onComplete();
      }
    }, 40);
    return () => { if (progressRef.current) clearInterval(progressRef.current); };
  }, [onComplete]);

  const fact = FACTS[factIdx];

  return (
    <div className="min-h-screen bg-[#040c0a] flex flex-col items-center justify-center px-5 relative overflow-hidden select-none">

      {/* ── Floating background shapes ──────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <FloatingShape x={8}  y={12} size={28} delay={0}   color="#4ade80" shape="circle"   />
        <FloatingShape x={88} y={10} size={20} delay={0.7} color="#22d3ee" shape="square"   />
        <FloatingShape x={5}  y={65} size={24} delay={1.2} color="#a78bfa" shape="triangle" />
        <FloatingShape x={90} y={70} size={32} delay={0.4} color="#fbbf24" shape="circle"   />
        <FloatingShape x={50} y={5}  size={16} delay={1.8} color="#f87171" shape="square"   />
        <FloatingShape x={20} y={85} size={20} delay={0.9} color="#22d3ee" shape="circle"   />
        <FloatingShape x={75} y={40} size={14} delay={2.1} color="#4ade80" shape="triangle" />
        <FloatingShape x={40} y={90} size={26} delay={1.5} color="#fb923c" shape="circle"   />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.018]"
          style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.6) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        {/* Glow orb */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-3xl"
          animate={{ opacity: [0.04, 0.08, 0.04] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: `radial-gradient(ellipse, ${fact.color} 0%, transparent 70%)` }}
        />
      </div>

      {/* ── Logo top ─────────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-sm font-black">T</div>
        <span className="text-white/50 text-sm font-bold tracking-tight">Tradolingo</span>
      </motion.div>

      {/* ── Center content ────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center gap-7 max-w-sm w-full">

        {/* Cartoon candle character */}
        <AnimatePresence mode="wait">
          <motion.div key={`candle-${factIdx}`}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
            className="relative"
          >
            {/* Glow ring */}
            <motion.div
              className="absolute inset-0 -m-4 rounded-full blur-2xl"
              style={{ background: fact.color, opacity: 0.18 }}
              animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.28, 0.15] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            {/* Rotating orbit ring */}
            <motion.div
              className="absolute inset-0 -m-8 rounded-full border-2 border-dashed"
              style={{ borderColor: fact.color + "40" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />
            {/* Small orbit dot */}
            <motion.div
              className="absolute w-3 h-3 rounded-full"
              style={{ background: fact.color, top: -16, left: "50%", marginLeft: -6 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            />
            <CartoonCandle color={fact.color} />
          </motion.div>
        </AnimatePresence>

        {/* "Did you know?" label */}
        <motion.div
          key={`label-${factIdx}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em]"
          style={{ background: fact.bg, border: `1px solid ${fact.border}`, color: fact.color }}
        >
          <span>{fact.emoji}</span>
          <span>Did You Know · {fact.label}</span>
        </motion.div>

        {/* Fact card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`fact-${factIdx}`}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.97 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="w-full rounded-3xl p-5 text-center border"
            style={{ background: fact.bg, borderColor: fact.border }}
          >
            <p className="text-white/85 text-sm sm:text-base leading-relaxed font-medium">
              {fact.fact}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Fact dots */}
        <div className="flex gap-1.5 items-center">
          {FACTS.map((f, i) => (
            <motion.div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{ background: i === factIdx ? fact.color : "rgba(255,255,255,0.12)" }}
              animate={{ width: i === factIdx ? 16 : 6, height: 6 }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>

        {/* Loading bar */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white/20 text-[10px] font-semibold uppercase tracking-widest">Preparing your experience</span>
            <span className="text-white/25 text-[10px] font-mono">{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-white/[0.07] rounded-full overflow-hidden w-full">
            <motion.div
              className="h-full rounded-full"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${fact.color}, ${fact.color}99)` }}
              transition={{ ease: "linear" }}
            />
          </div>
        </div>

        {/* Skip button */}
        <button
          onClick={onComplete}
          className="text-white/20 text-xs font-medium hover:text-white/45 transition-colors mt-1"
        >
          Skip →
        </button>
      </div>

      <CoffeeButton />
    </div>
  );
}
