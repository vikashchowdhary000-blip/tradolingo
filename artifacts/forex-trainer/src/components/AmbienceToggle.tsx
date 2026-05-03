import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { startAmbience, stopAmbience, isAmbiencePlaying, playToggle } from "../utils/sounds";

export default function AmbienceToggle() {
  const [playing, setPlaying] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const toggle = () => {
    if (playing) {
      playToggle(false);
      stopAmbience();
      setPlaying(false);
    } else {
      playToggle(true);
      startAmbience();
      setPlaying(true);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2500);
    }
  };

  useEffect(() => {
    return () => {
      if (isAmbiencePlaying()) stopAmbience();
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-5 z-50 flex flex-col items-end gap-2">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.95 }}
            className="bg-[#0D1F0D]/90 backdrop-blur-md border border-[#4ade80]/20 text-[#4ade80] text-xs font-semibold px-3 py-2 rounded-xl shadow-lg whitespace-nowrap"
          >
            🌿 Jungle ambience on
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        onClick={toggle}
        title={playing ? "Stop jungle ambience" : "Play jungle ambience"}
        className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-300 shadow-lg backdrop-blur-md ${
          playing
            ? "bg-[#4ade80]/20 border-[#4ade80]/50 shadow-[0_0_16px_rgba(74,222,128,0.3)]"
            : "bg-[#0D1F0D]/80 border-white/10 hover:border-[#4ade80]/30"
        }`}
      >
        {playing ? (
          <SpeakerOnIcon />
        ) : (
          <SpeakerOffIcon />
        )}

        {/* Ripple when playing */}
        {playing && (
          <span className="absolute w-11 h-11 rounded-full border border-[#4ade80]/30 animate-ping pointer-events-none" />
        )}
      </motion.button>
    </div>
  );
}

function SpeakerOnIcon() {
  return (
    <svg className="w-5 h-5 text-[#4ade80]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M12 6v12m0 0l-4-4H4V10h4l4-4z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636a9 9 0 010 12.728" />
    </svg>
  );
}

function SpeakerOffIcon() {
  return (
    <svg className="w-5 h-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
    </svg>
  );
}
