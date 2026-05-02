import React from "react";
import { motion } from "framer-motion";
import { Button, Fireflies } from "../components/shared";

export default function Advanced({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden bg-gradient-to-b from-[#060D06] to-[#0a1a0a]">
      <Fireflies />
      
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-md mx-auto"
      >
        <div className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-6">
          🔴 Advanced Mode
        </div>

        <h1 className="text-4xl font-black text-white mb-4">Coming Soon</h1>
        <p className="text-white/50 text-lg mb-2">This module is under development.</p>
        <p className="text-white/30 text-sm mb-10">
          Advanced will cover institutional order flow, multi-timeframe analysis, advanced price action, and live market simulation.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-10">
          {["Order Flow", "Multi-TF Analysis", "Liquidity Sweeps", "Smart Money Concepts"].map((item) => (
            <div key={item} className="glass rounded-xl p-3 text-[#4ade80]/60 text-sm font-semibold flex items-center justify-center gap-2 border-[rgba(74,222,128,0.2)]">
              <svg className="w-4 h-4 text-[#4ade80]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                 <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              {item}
            </div>
          ))}
        </div>

        <Button variant="ghost" onClick={onBack} className="w-full">
          ← Back to Levels
        </Button>
      </motion.div>
    </div>
  );
}
