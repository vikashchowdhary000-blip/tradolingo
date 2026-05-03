import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight } from "lucide-react";

// ─── Story Scenes ─────────────────────────────────────────────────────────────

interface Scene {
  id: number;
  emoji: string;
  title: string;
  caption: string;
  sub: string;
  bg: string;
  accent: string;
  emojiAnim: "bounce" | "shake" | "spin" | "pulse" | "float" | "cry" | "explode";
  particles: string[];
}

const SCENES: Scene[] = [
  {
    id: 1,
    emoji: "🤩",
    title: "Day 1",
    caption: "This looks SO easy.",
    sub: "You open your first trading app. Green candles everywhere. Charts going up. Your heart races. 'I'm going to be rich.'",
    bg: "from-[#0a2a12] to-[#040c0a]",
    accent: "#4ade80",
    emojiAnim: "bounce",
    particles: ["📈", "💰", "🚀", "✨"],
  },
  {
    id: 2,
    emoji: "😤",
    title: "The First Trade",
    caption: "Buy. It pumps. You smile.",
    sub: "EUR/USD breaks out. You buy. It immediately reverses. You hold. It drops harder. 'It'll come back...'",
    bg: "from-[#1a0a00] to-[#040c0a]",
    accent: "#fb923c",
    emojiAnim: "shake",
    particles: ["📉", "😬", "💸", "⚠️"],
  },
  {
    id: 3,
    emoji: "💸",
    title: "First Loss",
    caption: "Just $20. No big deal.",
    sub: "You close the trade in the red. 'I'll make it back on the next one.' Famous last words. Every trader says this.",
    bg: "from-[#1a0800] to-[#040c0a]",
    accent: "#fbbf24",
    emojiAnim: "float",
    particles: ["💔", "📊", "🔴", "💭"],
  },
  {
    id: 4,
    emoji: "😡",
    title: "Revenge Trading",
    caption: "Double down. Get it back.",
    sub: "You open a bigger position to recover losses. The market doesn't care about your emotions. It goes further against you.",
    bg: "from-[#2a0a0a] to-[#040c0a]",
    accent: "#f87171",
    emojiAnim: "shake",
    particles: ["🔥", "💥", "❌", "📉"],
  },
  {
    id: 5,
    emoji: "🌙",
    title: "3 AM Research",
    caption: "'Just one more strategy...'",
    sub: "YouTube. Reddit. Telegram signals. 12 different indicators on your chart. Your screen glows blue in the dark. You're exhausted but can't stop.",
    bg: "from-[#050b1a] to-[#040c0a]",
    accent: "#818cf8",
    emojiAnim: "pulse",
    particles: ["💻", "📱", "🎯", "🌀"],
  },
  {
    id: 6,
    emoji: "💀",
    title: "Account Blown",
    caption: "$500 gone in 48 hours.",
    sub: "The margin call comes. Account liquidated. You stare at the screen. Zero. The market took everything without a second thought.",
    bg: "from-[#1a0a0a] to-[#040c0a]",
    accent: "#f87171",
    emojiAnim: "explode",
    particles: ["🚨", "⬇️", "💔", "😶"],
  },
  {
    id: 7,
    emoji: "😢",
    title: "The Doubt",
    caption: "Maybe I'm just not built for this.",
    sub: "You feel stupid. 'Real traders are geniuses. I'm not smart enough.' You almost quit. Most people do here. Don't.",
    bg: "from-[#0a0a1a] to-[#040c0a]",
    accent: "#94a3b8",
    emojiAnim: "cry",
    particles: ["💧", "😔", "🌧️", "❓"],
  },
  {
    id: 8,
    emoji: "💡",
    title: "The Truth",
    caption: "80% fail for one reason.",
    sub: "They skip the fundamentals. They trade before they understand risk. They confuse gambling with strategy. It's not about being smart.",
    bg: "from-[#1a1a00] to-[#040c0a]",
    accent: "#fbbf24",
    emojiAnim: "pulse",
    particles: ["📚", "🧠", "🔑", "⚡"],
  },
  {
    id: 9,
    emoji: "📖",
    title: "The Turn",
    caption: "Level by level. Concept by concept.",
    sub: "Candlesticks. Support & resistance. Risk management FIRST. Then smart money concepts. A proper foundation changes everything.",
    bg: "from-[#0a1a12] to-[#040c0a]",
    accent: "#34d399",
    emojiAnim: "bounce",
    particles: ["📊", "✅", "💪", "🎯"],
  },
  {
    id: 10,
    emoji: "👁️",
    title: "It Clicks",
    caption: "You see what others can't.",
    sub: "Order blocks. Liquidity zones. Institutional patterns. The charts that once looked like noise now tell a story. You read the market.",
    bg: "from-[#0a0a2a] to-[#040c0a]",
    accent: "#a78bfa",
    emojiAnim: "float",
    particles: ["🏦", "📐", "🔍", "✨"],
  },
  {
    id: 11,
    emoji: "☕",
    title: "The Ask",
    caption: "Tradolingo is free. Always.",
    sub: "But building it took hundreds of hours. If this app helped even one part of your trading journey — a coffee means the world.",
    bg: "from-[#1a0e00] to-[#040c0a]",
    accent: "#fbbf24",
    emojiAnim: "bounce",
    particles: ["💛", "🙏", "❤️", "🌟"],
    isLast: true,
  } as Scene & { isLast?: boolean },
];

// ─── Emoji Animation variants ─────────────────────────────────────────────────

const emojiVariants: Record<Scene["emojiAnim"], object> = {
  bounce: { animate: { y: [0, -18, 0, -10, 0], transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" } } },
  shake:  { animate: { x: [0, -8, 8, -6, 6, -3, 3, 0], transition: { duration: 0.7, repeat: Infinity, repeatDelay: 0.8 } } },
  spin:   { animate: { rotate: [0, 360], transition: { duration: 2, repeat: Infinity, ease: "linear" } } },
  pulse:  { animate: { scale: [1, 1.12, 1, 1.08, 1], transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } } },
  float:  { animate: { y: [0, -12, 0], rotate: [-3, 3, -3], transition: { duration: 2.8, repeat: Infinity, ease: "easeInOut" } } },
  cry:    { animate: { y: [0, 4, 0], scale: [1, 0.96, 1], transition: { duration: 1.8, repeat: Infinity, ease: "easeInOut" } } },
  explode:{ animate: { scale: [1, 1.15, 0.9, 1.05, 1], rotate: [0, -5, 5, 0], transition: { duration: 1.2, repeat: Infinity } } },
};

// ─── Floating particle ────────────────────────────────────────────────────────

function Particle({ emoji, delay, x }: { emoji: string; delay: number; x: number }) {
  return (
    <motion.span
      className="absolute text-2xl pointer-events-none select-none"
      style={{ left: `${x}%`, bottom: "10%" }}
      initial={{ y: 0, opacity: 0 }}
      animate={{ y: [-30, -120, -200], opacity: [0, 1, 0], x: [(x > 50 ? 15 : -15)] }}
      transition={{ duration: 2.2, delay, repeat: Infinity, repeatDelay: 1.5, ease: "easeOut" }}
    >
      {emoji}
    </motion.span>
  );
}

// ─── Scene component ──────────────────────────────────────────────────────────

function SceneView({ scene, sceneIdx, total, onNext, onClose }: {
  scene: Scene & { isLast?: boolean };
  sceneIdx: number;
  total: number;
  onNext: () => void;
  onClose: () => void;
}) {
  const anim = emojiVariants[scene.emojiAnim];

  return (
    <motion.div
      key={scene.id}
      initial={{ opacity: 0, scale: 0.97, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: -16 }}
      transition={{ duration: 0.38, ease: "easeOut" }}
      className={`relative w-full min-h-[100dvh] flex flex-col items-center justify-center px-6 py-10 bg-gradient-to-b ${scene.bg} overflow-hidden`}
      onClick={!scene.isLast ? onNext : undefined}
      style={{ cursor: scene.isLast ? "default" : "pointer" }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-20"
          style={{ background: scene.accent }} />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      </div>

      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {scene.particles.map((p, i) => (
          <Particle key={i} emoji={p} delay={i * 0.5} x={15 + i * 20} />
        ))}
      </div>

      {/* Close */}
      <button
        onClick={e => { e.stopPropagation(); onClose(); }}
        className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/[0.08] border border-white/[0.12] flex items-center justify-center text-white/40 hover:text-white/80 hover:bg-white/[0.14] transition-all z-20"
      >
        <X className="w-4 h-4" strokeWidth={2} />
      </button>

      {/* Scene number */}
      <div className="absolute top-5 left-5 text-[10px] font-black uppercase tracking-[0.2em] z-20"
        style={{ color: scene.accent + "80" }}>
        {sceneIdx + 1} / {total}
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-6 max-w-xs w-full">

        {/* Scene label */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.22em]"
          style={{ background: scene.accent + "18", border: `1px solid ${scene.accent}35`, color: scene.accent }}
        >
          {scene.title}
        </motion.div>

        {/* Animated emoji character */}
        <motion.div
          className="relative"
          {...(anim as object)}
        >
          {/* Glow ring */}
          <motion.div
            className="absolute inset-0 -m-6 rounded-full blur-2xl"
            style={{ background: scene.accent }}
            animate={{ opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          {/* Panel frame */}
          <div className="relative w-36 h-36 rounded-3xl flex items-center justify-center text-7xl"
            style={{ background: scene.accent + "12", border: `2px solid ${scene.accent}30`, boxShadow: `0 0 40px ${scene.accent}20` }}>
            {scene.emoji}
          </div>
        </motion.div>

        {/* Speech bubble / caption */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.35 }}
          className="relative w-full rounded-2xl p-5 text-center"
          style={{ background: `linear-gradient(135deg, ${scene.accent}12, ${scene.accent}06)`, border: `1px solid ${scene.accent}28` }}
        >
          {/* Triangle pointer */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-2 overflow-hidden">
            <div className="w-3 h-3 rotate-45 mx-auto -translate-y-1.5"
              style={{ background: scene.accent + "28", border: `1px solid ${scene.accent}28` }} />
          </div>
          <p className="text-white font-black text-lg leading-tight mb-2">{scene.caption}</p>
          <p className="text-white/55 text-sm leading-relaxed font-normal">{scene.sub}</p>
        </motion.div>

        {/* Buy Me a Coffee CTA (last scene only) */}
        {scene.isLast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full flex flex-col gap-3"
          >
            <a
              href="https://buymeacoffee.com/tradolingo"
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="flex items-center justify-center gap-2.5 w-full py-4 rounded-2xl font-black text-base transition-all active:scale-[0.97]"
              style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#1a0a00", boxShadow: "0 0 30px rgba(251,191,36,0.45)" }}
            >
              <span className="text-2xl">☕</span>
              Buy me a coffee
            </a>
            <button
              onClick={e => { e.stopPropagation(); onClose(); }}
              className="text-white/25 text-sm text-center hover:text-white/50 transition-colors py-1"
            >
              Maybe later
            </button>
          </motion.div>
        )}

        {/* Next tap hint (non-last scenes) */}
        {!scene.isLast && (
          <motion.div
            animate={{ opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="flex items-center gap-1.5 text-white/35 text-xs font-medium"
          >
            <span>Tap to continue</span>
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} />
          </motion.div>
        )}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-6 left-6 right-6 z-20">
        <div className="flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <motion.div
              key={i}
              className="h-1 rounded-full flex-1 transition-all duration-400"
              style={{ background: i <= sceneIdx ? scene.accent : "rgba(255,255,255,0.12)" }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

export default function CoffeeStoryModal({ onClose }: { onClose: () => void }) {
  const [sceneIdx, setSceneIdx] = useState(0);

  const handleNext = useCallback(() => {
    setSceneIdx(i => Math.min(i + 1, SCENES.length - 1));
  }, []);

  const scene = SCENES[sceneIdx] as Scene & { isLast?: boolean };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[9999] flex items-stretch"
      style={{ backdropFilter: "blur(8px)", background: "rgba(4,12,10,0.6)" }}
    >
      <motion.div
        initial={{ y: "100%", scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: "100%", scale: 0.97 }}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
        className="w-full max-w-sm mx-auto flex flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl sm:my-auto sm:max-h-[90vh] overflow-y-auto"
      >
        <AnimatePresence mode="wait">
          <SceneView
            key={sceneIdx}
            scene={scene}
            sceneIdx={sceneIdx}
            total={SCENES.length}
            onNext={handleNext}
            onClose={onClose}
          />
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
