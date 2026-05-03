import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CoffeeGame from "./CoffeeGame";

// ─── Coffee cup SVG icon ──────────────────────────────────────────────────────

function CoffeeCupSVG({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Steam wisps */}
      <path
        d="M10 7 Q11.5 4.5 10 2 Q8.5 4.5 10 7Z"
        fill="white"
        opacity="0.55"
      />
      <path
        d="M15 6.5 Q16.5 4 15 1.5 Q13.5 4 15 6.5Z"
        fill="white"
        opacity="0.45"
      />
      <path
        d="M20 7 Q21.5 4.5 20 2 Q18.5 4.5 20 7Z"
        fill="white"
        opacity="0.38"
      />

      {/* Cup body */}
      <path
        d="M5 10 L7 26 Q7.2 28 9 28 L23 28 Q24.8 28 25 26 L27 10 Z"
        fill="white"
        fillOpacity="0.2"
        stroke="white"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Rim */}
      <rect x="4" y="9" width="24" height="3" rx="1.5"
        fill="white" fillOpacity="0.15" stroke="white" strokeWidth="1.6" strokeLinecap="round" />

      {/* Handle */}
      <path
        d="M27 13 Q33 13 33 18.5 Q33 24 27 24"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />

      {/* Coffee liquid inside */}
      <path
        d="M9 14 L10.5 24 Q10.7 26 12 26 L20 26 Q21.3 26 21.5 24 L23 14 Z"
        fill="white"
        fillOpacity="0.12"
      />
    </svg>
  );
}

// ─── Main button ──────────────────────────────────────────────────────────────

export default function CoffeeButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating red circle button */}
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-5 z-[998] flex items-center justify-center rounded-full select-none"
        style={{
          width:      54,
          height:     54,
          background: "radial-gradient(circle at 38% 38%, #ef4444, #b91c1c)",
          boxShadow:  "0 4px 22px rgba(0,0,0,0.55), 0 0 0 0 rgba(239,68,68,0.35)",
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.1, type: "spring", bounce: 0.55 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title="Support Tradolingo"
      >
        {/* Pulsing rings */}
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-red-400"
          animate={{ scale: [1, 1.6], opacity: [0.55, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.span
          className="absolute inset-0 rounded-full border border-red-500"
          animate={{ scale: [1, 1.95], opacity: [0.28, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 0.55 }}
        />

        {/* Inner glow */}
        <div className="absolute inset-0 rounded-full"
          style={{ background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22), transparent 65%)" }} />

        {/* Coffee cup icon */}
        <CoffeeCupSVG size={26} />
      </motion.button>

      {/* Game modal */}
      <AnimatePresence>
        {open && <CoffeeGame onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
