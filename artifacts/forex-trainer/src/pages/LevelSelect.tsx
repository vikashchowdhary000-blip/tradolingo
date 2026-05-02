import React from "react";
import { motion } from "framer-motion";
import { Button } from "../components/shared";

const MODES = [
  {
    id: "beginner",
    color: "success",
    dot: "🟢",
    label: "Beginner",
    tag: "Start Here",
    desc: "Learn the fundamentals through guided lessons and multiple-choice questions. Earn XP, build streaks, and master the basics.",
    features: ["11 learning levels", "66+ questions", "XP & streak system", "Instant feedback"],
    gradient: "from-success/20 to-success/5",
    border: "border-success/20 hover:border-success/40",
    glow: "shadow-success/10",
  },
  {
    id: "pro",
    color: "accent",
    dot: "🔵",
    label: "Pro",
    tag: "Recommended",
    desc: "Execute real trade decisions on live charts. Set your stop loss and take profit, then see how the market plays out.",
    features: ["Live candlestick charts", "Buy & Sell execution", "Stop Loss & Take Profit", "Trade result analysis"],
    gradient: "from-accent/20 to-accent/5",
    border: "border-accent/20 hover:border-accent/40",
    glow: "shadow-accent/10",
  },
  {
    id: "advanced",
    color: "danger",
    dot: "🔴",
    label: "Advanced",
    tag: "Coming Soon",
    desc: "Institutional-level concepts — smart money, order flow, multi-timeframe analysis. For serious traders only.",
    features: ["Smart Money Concepts", "Liquidity analysis", "Order flow reading", "Multi-TF strategies"],
    gradient: "from-red-500/20 to-red-500/5",
    border: "border-red-500/20 hover:border-red-500/40",
    glow: "shadow-red-500/10",
    locked: true,
  },
];

export default function LevelSelect({
  onSelect,
}: {
  onSelect: (mode: "beginner" | "pro" | "advanced") => void;
}) {
  return (
    <div className="min-h-screen flex flex-col px-6 py-10 relative overflow-hidden">
      {/* Ambient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col flex-1">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="text-4xl mb-3">📈</div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">Choose Your Level</h1>
          <p className="text-white/40">Select a mode to begin your training session</p>
        </motion.div>

        {/* Mode cards */}
        <div className="grid sm:grid-cols-3 gap-6 flex-1">
          {MODES.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className={`relative flex flex-col bg-gradient-to-b ${mode.gradient} border ${mode.border} rounded-3xl p-6 transition-all shadow-xl ${mode.glow} ${mode.locked ? "opacity-70" : ""}`}
            >
              {/* Tag */}
              <div className="absolute -top-3 left-6">
                <span className={`text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                  mode.id === "beginner" ? "bg-success text-white" :
                  mode.id === "pro" ? "bg-accent text-white" :
                  "bg-white/10 text-white/50"
                }`}>
                  {mode.tag}
                </span>
              </div>

              <div className="flex items-center gap-3 mb-4 mt-3">
                <span className="text-2xl">{mode.dot}</span>
                <h2 className="text-xl font-black text-white">{mode.label}</h2>
              </div>

              <p className="text-white/50 text-sm leading-relaxed mb-6">{mode.desc}</p>

              <ul className="flex flex-col gap-2 mb-8 flex-1">
                {mode.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-white/60">
                    <svg className="w-4 h-4 shrink-0 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                variant={mode.id === "beginner" ? "success" : mode.id === "pro" ? "primary" : "ghost"}
                size="md"
                className="w-full"
                onClick={() => onSelect(mode.id as "beginner" | "pro" | "advanced")}
              >
                {mode.locked ? "🔒 Coming Soon" : `Start ${mode.label} →`}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
