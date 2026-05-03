import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CoffeeStoryModal from "./CoffeeStoryModal";

export default function CoffeeButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating button */}
      <motion.button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-5 z-[999] flex items-center justify-center w-13 h-13 rounded-full shadow-2xl"
        style={{
          width: 52, height: 52,
          background: "radial-gradient(circle at 40% 40%, #ef4444, #b91c1c)",
          boxShadow: "0 0 0 0 rgba(239,68,68,0.4), 0 4px 20px rgba(0,0,0,0.5)",
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.2, type: "spring", bounce: 0.5 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
        title="Support Tradolingo"
      >
        {/* Pulse ring */}
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-[#ef4444]"
          animate={{ scale: [1, 1.55], opacity: [0.55, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.span
          className="absolute inset-0 rounded-full border border-[#ef4444]"
          animate={{ scale: [1, 1.8], opacity: [0.3, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
        />
        {/* Coffee icon */}
        <span className="text-xl relative z-10 select-none">☕</span>
      </motion.button>

      {/* Story modal */}
      <AnimatePresence>
        {open && <CoffeeStoryModal onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
