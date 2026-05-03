import React from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function AnimusTransition({ active, label = "SYNCHRONIZING" }: { active: boolean; label?: string }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="fixed inset-0 z-[99998] pointer-events-none overflow-hidden" style={{ background: "rgba(2,6,4,0.88)" }}>
          <motion.div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.55) 1px, transparent 1px)", backgroundSize: "36px 36px" }} animate={{ opacity: [0.03, 0.08, 0.03] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }} />
          <motion.div className="absolute left-0 right-0 h-[2px]" style={{ background: "linear-gradient(90deg, transparent, rgba(74,222,128,0.7), transparent)" }} animate={{ y: ["-10%", "110%"] }} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }} />
          <motion.div className="absolute inset-0 flex items-center justify-center" initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ duration: 0.22 }}>
            <div className="text-center">
              <div className="font-orbitron text-xs tracking-[0.55em] text-[#4ade80]/70 mb-3">ANIMUS</div>
              <div className="font-orbitron text-2xl sm:text-3xl tracking-[0.28em] text-white/85">{label}</div>
              <div className="mt-4 flex items-center justify-center gap-1.5">{[0, 1, 2].map(i => <motion.span key={i} className="w-2.5 h-2.5 rounded-full bg-[#4ade80]" animate={{ opacity: [0.25, 1, 0.25], scale: [0.9, 1.1, 0.9] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }} />)}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
