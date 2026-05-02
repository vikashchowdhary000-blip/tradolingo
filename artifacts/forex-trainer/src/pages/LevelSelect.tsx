import React from "react";
import { motion } from "framer-motion";
import { Button, Fireflies, PingDot, GlowBadge } from "../components/shared";

const MODES = [
  {
    id: "beginner",
    icon: "📗",
    label: "Beginner",
    tag: "Start Here",
    tagBg: "bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#051205]",
    desc: "Structured lessons + quizzes covering every trading foundation. Earn XP, unlock levels, and build real knowledge.",
    features: [
      { icon: "📚", text: "11 deep foundation levels" },
      { icon: "🧩", text: "88+ knowledge questions" },
      { icon: "⚡", text: "XP & streak system" },
      { icon: "🎙️", text: "Institutional coach quotes" },
    ],
    border: "border-[rgba(74,222,128,0.25)]",
    glow: "hover:shadow-[0_0_40px_rgba(74,222,128,0.2)]",
    hoverBorder: "hover:border-[rgba(74,222,128,0.55)]",
    bg: "from-[rgba(74,222,128,0.06)] to-transparent",
    accentColor: "#4ade80",
    buttonVariant: "success" as const,
    pulse: false,
  },
  {
    id: "pro",
    icon: "📘",
    label: "Pro Mode",
    tag: "Recommended",
    tagBg: "bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] text-[#030f18]",
    desc: "Real chart scenarios with institutional curriculum. Read market stories, set SL/TP, trade, then quiz. 6 structured levels.",
    features: [
      { icon: "📊", text: "Chart + story-based learning" },
      { icon: "🏦", text: "6 institutional levels" },
      { icon: "🎯", text: "Trade execution simulation" },
      { icon: "🧠", text: "Smart Money Concepts" },
    ],
    border: "border-[rgba(34,211,238,0.25)]",
    glow: "hover:shadow-[0_0_40px_rgba(34,211,238,0.2)]",
    hoverBorder: "hover:border-[rgba(34,211,238,0.55)]",
    bg: "from-[rgba(34,211,238,0.06)] to-transparent",
    accentColor: "#22d3ee",
    buttonVariant: "cyan" as const,
    pulse: true,
  },
  {
    id: "advanced",
    icon: "📕",
    label: "Advanced",
    tag: "Coming Soon",
    tagBg: "bg-white/10 text-white/35",
    desc: "Deep institutional concepts — multi-timeframe analysis, order flow, COT data, and prop firm challenge strategies.",
    features: [
      { icon: "🔬", text: "Order flow & COT analysis" },
      { icon: "📐", text: "Multi-timeframe mastery" },
      { icon: "🏛️", text: "Prop firm strategies" },
      { icon: "⚙️", text: "Full trading system design" },
    ],
    border: "border-[rgba(255,255,255,0.06)]",
    glow: "",
    hoverBorder: "hover:border-[rgba(255,255,255,0.1)]",
    bg: "from-[rgba(255,255,255,0.03)] to-transparent",
    accentColor: "#6b7280",
    buttonVariant: "ghost" as const,
    locked: true,
    pulse: false,
  },
];

export default function LevelSelect({
  onSelect,
}: {
  onSelect: (mode: "beginner" | "pro" | "advanced" | "chart" | "news") => void;
}) {
  return (
    <div className="min-h-screen flex flex-col px-5 py-8 relative overflow-hidden bg-[#040c0a]">
      <Fireflies count={45} />

      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[rgba(74,222,128,0.05)] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[rgba(34,211,238,0.03)] rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)", backgroundSize: "52px 52px" }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col flex-1">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 glass-dark border border-[rgba(74,222,128,0.12)] px-3 py-1.5 rounded-full mb-4">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-[9px] font-black">T</div>
            <span className="text-white/50 text-xs font-bold">TradeTrainer</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 text-glow-accent">Choose Your Training Mode</h1>
          <p className="text-white/35 text-sm">Every mode teaches real trading knowledge used by institutional traders</p>
        </motion.div>

        {/* Mode cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          {MODES.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.45 }}
              className={`relative flex flex-col bg-gradient-to-b ${mode.bg} glass-dark border ${mode.border} ${mode.hoverBorder} rounded-3xl p-5 transition-all duration-300 ${mode.glow} ${mode.locked ? "opacity-60" : "hover:-translate-y-1 cursor-pointer"}`}
              onClick={() => !mode.locked && onSelect(mode.id as "beginner" | "pro" | "advanced")}
            >
              {/* Pulse ring for recommended */}
              {mode.pulse && (
                <div className="absolute inset-0 rounded-3xl border border-[rgba(34,211,238,0.3)] animate-pulse pointer-events-none" />
              )}

              {/* Tag */}
              <div className="absolute -top-3 left-5 z-10">
                <span className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${mode.tagBg} shadow-lg`}>
                  {mode.id === "pro" && <PingDot color="#22d3ee" />}
                  {mode.tag}
                </span>
              </div>

              {/* Icon + title */}
              <div className="flex items-center gap-3 mb-3 mt-2">
                <div className="text-3xl">{mode.icon}</div>
                <div>
                  <h2 className="text-lg font-black text-white leading-none">{mode.label}</h2>
                  <div className="text-[10px] text-white/30 mt-0.5 font-semibold">
                    {mode.id === "beginner" ? "Foundation track" : mode.id === "pro" ? "Institutional track" : "Expert track"}
                  </div>
                </div>
              </div>

              <p className="text-white/45 text-xs leading-relaxed mb-5">{mode.desc}</p>

              {/* Features */}
              <ul className="flex flex-col gap-2 mb-6 flex-1">
                {mode.features.map((f) => (
                  <li key={f.text} className="flex items-center gap-2 text-xs text-white/55">
                    <span className="text-sm">{f.icon}</span>
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={mode.locked ? "ghost" : mode.buttonVariant}
                size="sm"
                className="w-full text-xs"
                onClick={(e) => { e.stopPropagation(); if (!mode.locked) onSelect(mode.id as "beginner" | "pro" | "advanced"); }}
              >
                {mode.locked ? "🔒 Coming Soon" : `Enter ${mode.label} →`}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Bottom row: Live Chart + News */}
        <div className="grid sm:grid-cols-2 gap-4">

          {/* Live Chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="relative flex items-center gap-4 glass-dark border border-[rgba(251,191,36,0.2)] hover:border-[rgba(251,191,36,0.45)] rounded-2xl px-5 py-4 hover:shadow-[0_0_30px_rgba(251,191,36,0.15)] transition-all cursor-pointer hover:-translate-y-0.5 group"
            onClick={() => onSelect("chart")}
          >
            <div className="absolute -top-3 left-4 z-10">
              <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#f59e0b] text-[#0a0500] shadow-lg">
                <PingDot color="#0a0500" />
                Live
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[rgba(251,191,36,0.1)] flex items-center justify-center text-xl shrink-0 mt-1">📊</div>
            <div className="flex-1">
              <h3 className="font-black text-white text-sm mb-0.5">Live Chart</h3>
              <p className="text-white/35 text-xs leading-snug">Real-time TradingView charts · XAU/USD, EUR/USD, BTC/USD</p>
              <div className="flex gap-1 mt-1.5">
                {["XAU", "EUR", "BTC"].map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-[rgba(251,191,36,0.08)] text-[#fbbf24]/60 font-bold">{s}</span>)}
              </div>
            </div>
            <svg className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </motion.div>

          {/* Market News */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="relative flex items-center gap-4 glass-dark border border-[rgba(74,222,128,0.15)] hover:border-[rgba(74,222,128,0.4)] rounded-2xl px-5 py-4 hover:shadow-[0_0_30px_rgba(74,222,128,0.12)] transition-all cursor-pointer hover:-translate-y-0.5 group"
            onClick={() => onSelect("news")}
          >
            <div className="absolute -top-3 left-4 z-10">
              <span className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#4ade80] text-[#051205] shadow-lg">
                <PingDot color="#051205" />
                Live
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[rgba(74,222,128,0.08)] flex items-center justify-center text-xl shrink-0 mt-1">📰</div>
            <div className="flex-1">
              <h3 className="font-black text-white text-sm mb-0.5">Market News</h3>
              <p className="text-white/35 text-xs leading-snug">Live forex & geopolitical headlines by currency pair</p>
              <div className="flex gap-1 mt-1.5">
                {["XAU", "EUR", "GBP", "Global"].map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-[rgba(74,222,128,0.06)] text-[#4ade80]/50 font-bold">{s}</span>)}
              </div>
            </div>
            <svg className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
