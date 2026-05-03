import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Scene {
  id: string;
  phase: "intro" | "help" | "fomo" | "gameover";
  char: string;
  charAnim: "celebrate" | "give" | "worry" | "teach" | "rain" | "panic" | "dead";
  bg: string;
  accent: string;
  title: string;
  headline: string;
  story: string;
  btnLabel: string | null;
  cost: number;
  walletStart: number;
  walletEnd: number;
  particles: string[];
}

// ─── Scenes ───────────────────────────────────────────────────────────────────

const SCENES: Scene[] = [
  {
    id: "intro",
    phase: "intro",
    char: "😎",
    charAnim: "celebrate",
    bg: "from-[#061a0e] to-[#040c0a]",
    accent: "#4ade80",
    title: "Alex — Forex Trader",
    headline: "$1,000 in the bank. Finally.",
    story:
      "3 months of 3 AM chart sessions. Sleepless weeks. Red eyes on green candles. Alex made his first $1,000 profit — and for one moment, the hustle felt worth it.",
    btnLabel: "Begin the story →",
    cost: 0,
    walletStart: 1000,
    walletEnd: 1000,
    particles: ["💰", "📈", "🎉", "✨", "🚀"],
  },
  {
    id: "friend",
    phase: "help",
    char: "📱",
    charAnim: "give",
    bg: "from-[#1a0e00] to-[#040c0a]",
    accent: "#fb923c",
    title: "Miguel Calls",
    headline: "\"Bro… I need you.\"",
    story:
      "His oldest friend. Three kids. Landlord changing the locks tomorrow morning. Miguel worked 14-hour days for years and never once asked for a thing. Until now.",
    btnLabel: "Help him — $300",
    cost: 300,
    walletStart: 1000,
    walletEnd: 700,
    particles: ["📞", "❤️", "🏠", "😔"],
  },
  {
    id: "mom",
    phase: "help",
    char: "🏥",
    charAnim: "worry",
    bg: "from-[#0a0a1a] to-[#040c0a]",
    accent: "#818cf8",
    title: "Mom's Medical Bill",
    headline: "\"Insurance won't cover it.\"",
    story:
      "She raised Alex alone. Never complained once. Now the hospital bill sits on the kitchen table. The insurance calls it 'elective.' Alex calls it necessary.",
    btnLabel: "Pay for it — $250",
    cost: 250,
    walletStart: 700,
    walletEnd: 450,
    particles: ["🏥", "💊", "❤️‍🩹", "🙏"],
  },
  {
    id: "zaid",
    phase: "help",
    char: "👨‍💻",
    charAnim: "teach",
    bg: "from-[#051118] to-[#040c0a]",
    accent: "#22d3ee",
    title: "Zaid DMs at 2 AM",
    headline: "\"I want to trade but can't afford courses.\"",
    story:
      "19 years old. Hungry to learn. His DMs are full of charts and questions. Alex remembers being exactly there — broke, desperate for a mentor, nobody helping.",
    btnLabel: "Sponsor him — $150",
    cost: 150,
    walletStart: 450,
    walletEnd: 300,
    particles: ["📊", "📚", "💡", "🎓"],
  },
  {
    id: "stranger",
    phase: "help",
    char: "🌧️",
    charAnim: "rain",
    bg: "from-[#080a10] to-[#040c0a]",
    accent: "#94a3b8",
    title: "Midnight. Rain.",
    headline: "\"Haven't eaten in 3 days.\"",
    story:
      "A man sits under a broken awning. Sign soggy. Eyes empty. The kind of cold that seeps through walls. Alex walks past. Then stops. Then turns back.",
    btnLabel: "Buy him food — $100",
    cost: 100,
    walletStart: 300,
    walletEnd: 200,
    particles: ["🌧️", "🍞", "🥹", "💧"],
  },
  {
    id: "fomo",
    phase: "fomo",
    char: "📉",
    charAnim: "panic",
    bg: "from-[#1a0808] to-[#040c0a]",
    accent: "#f87171",
    title: "The Setup",
    headline: "XAU/USD. Perfect breakout. Now or never.",
    story:
      "Textbook. Clean level. Everything Alex was taught. $200 left in the account. FOMO hits like a freight train. He knows this feeling. He knows what it does to people. But the chart...",
    btnLabel: "Go all in — $200 ⚠️",
    cost: 200,
    walletStart: 200,
    walletEnd: 0,
    particles: ["⚠️", "📊", "😰", "🎰"],
  },
  {
    id: "gameover",
    phase: "gameover",
    char: "💔",
    charAnim: "dead",
    bg: "from-[#1a0303] to-[#040c0a]",
    accent: "#f87171",
    title: "GAME OVER",
    headline: "Wallet: $0.00",
    story:
      "Alex gave away everything he had. Every last dollar went to someone who needed it more. Then FOMO took the rest. He has nothing. Not even coffee money.",
    btnLabel: null,
    cost: 0,
    walletStart: 0,
    walletEnd: 0,
    particles: ["💔", "😶", "🕳️", "📉"],
  },
];

// ─── Animated wallet counter ──────────────────────────────────────────────────

function WalletDisplay({ value, accent }: { value: number; accent: string }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current === value) return;
    const start = prev.current;
    const end = value;
    const duration = 1200;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    prev.current = value;
  }, [value]);

  const color = display === 0 ? "#f87171" : display < 300 ? "#fbbf24" : accent;

  return (
    <motion.div
      className="flex flex-col items-center"
      animate={display < prev.current + 1 ? { scale: [1, 1.15, 1] } : {}}
      transition={{ duration: 0.4 }}
    >
      <div className="text-[10px] font-black uppercase tracking-[0.25em] text-white/25 mb-0.5">Wallet</div>
      <div
        className="text-3xl font-black tabular-nums transition-colors duration-300"
        style={{ color, textShadow: `0 0 20px ${color}60` }}
      >
        ${display.toLocaleString()}
      </div>
    </motion.div>
  );
}

// ─── Character animations ─────────────────────────────────────────────────────

const charAnims: Record<Scene["charAnim"], object> = {
  celebrate: { animate: { y: [0, -16, 0, -8, 0], rotate: [-5, 5, -5, 5, 0], transition: { duration: 1.6, repeat: Infinity } } },
  give:       { animate: { x: [0, 8, 0, 6, 0], transition: { duration: 1.2, repeat: Infinity } } },
  worry:      { animate: { rotate: [-3, 3, -3], scale: [1, 0.97, 1], transition: { duration: 1.4, repeat: Infinity } } },
  teach:      { animate: { y: [0, -8, 0], rotate: [0, -3, 0, 3, 0], transition: { duration: 2, repeat: Infinity } } },
  rain:       { animate: { y: [0, 4, 0], scale: [1, 0.96, 1], transition: { duration: 2.2, repeat: Infinity } } },
  panic:      { animate: { x: [-6, 6, -6, 6, 0], rotate: [-8, 8, -8, 8, 0], transition: { duration: 0.5, repeat: Infinity } } },
  dead:       { animate: { scale: [1, 0.95, 1], rotate: [-2, 2, -2], transition: { duration: 3, repeat: Infinity } } },
};

// ─── Floating particle ────────────────────────────────────────────────────────

function Particle({ emoji, x, delay }: { emoji: string; x: number; delay: number }) {
  return (
    <motion.span
      className="absolute text-xl pointer-events-none select-none"
      style={{ left: `${x}%`, bottom: "12%" }}
      initial={{ y: 0, opacity: 0, x: 0 }}
      animate={{ y: -160, opacity: [0, 1, 1, 0], x: x > 50 ? 18 : -18 }}
      transition={{ duration: 2.4, delay, repeat: Infinity, repeatDelay: 1.2, ease: "easeOut" }}
    >
      {emoji}
    </motion.span>
  );
}

// ─── Main game ────────────────────────────────────────────────────────────────

export default function CoffeeGame({ onClose }: { onClose: () => void }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [wallet, setWallet] = useState(1000);
  const [deciding, setDeciding] = useState(false);
  const scene = SCENES[sceneIdx];

  const handleDecide = () => {
    if (deciding) return;
    setDeciding(true);
    const newWallet = wallet - scene.cost;
    setWallet(newWallet);

    setTimeout(() => {
      setDeciding(false);
      setSceneIdx(i => i + 1);
    }, 1400);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center"
      style={{ backdropFilter: "blur(10px)", background: "rgba(4,12,10,0.75)" }}
    >
      <motion.div
        initial={{ y: "100%", scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: "100%", scale: 0.97 }}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
        className="w-full max-w-sm mx-auto overflow-hidden rounded-t-3xl sm:rounded-3xl"
        style={{ maxHeight: "95dvh" }}
      >
        <AnimatePresence mode="wait">
          <SceneView
            key={scene.id}
            scene={scene}
            wallet={wallet}
            deciding={deciding}
            onDecide={handleDecide}
            onClose={onClose}
          />
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ─── Individual scene view ────────────────────────────────────────────────────

function SceneView({
  scene, wallet, deciding, onDecide, onClose,
}: {
  scene: Scene;
  wallet: number;
  deciding: boolean;
  onDecide: () => void;
  onClose: () => void;
}) {
  const anim = charAnims[scene.charAnim];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className={`relative flex flex-col bg-gradient-to-b ${scene.bg} overflow-hidden`}
      style={{ minHeight: "92dvh" }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-3xl opacity-15"
          style={{ background: scene.accent }} />
        <div className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.3) 1px,transparent 1px)", backgroundSize: "36px 36px" }} />
      </div>

      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {scene.particles.map((p, i) => (
          <Particle key={i} emoji={p} x={10 + i * 20} delay={i * 0.45} />
        ))}
      </div>

      {/* HUD bar */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 pb-3">
        <div className="flex items-center gap-2">
          {/* Scene counter */}
          <div className="flex gap-1">
            {SCENES.filter(s => s.phase !== "gameover").map((s, i) => {
              const thisIdx = SCENES.findIndex(x => x.id === s.id);
              const curIdx = SCENES.findIndex(x => x.id === scene.id);
              return (
                <div key={s.id} className="w-5 h-1 rounded-full transition-all duration-400"
                  style={{ background: thisIdx <= curIdx ? scene.accent : "rgba(255,255,255,0.12)" }} />
              );
            })}
          </div>
        </div>
        <WalletDisplay value={wallet} accent={scene.accent} />
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/[0.12] flex items-center justify-center text-white/35 hover:text-white/70 hover:bg-white/[0.14] transition-all"
        >
          <X className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center flex-1 px-6 pb-8 gap-5">

        {/* Scene label */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em]"
          style={{ background: scene.accent + "18", border: `1px solid ${scene.accent}35`, color: scene.accent }}
        >
          {scene.title}
        </motion.div>

        {/* Character */}
        <motion.div className="relative mt-2" {...(anim as object)}>
          <motion.div
            className="absolute inset-0 -m-8 rounded-full blur-3xl"
            style={{ background: scene.accent }}
            animate={{ opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
          <div
            className="relative w-32 h-32 rounded-3xl flex items-center justify-center text-6xl"
            style={{
              background: scene.accent + "10",
              border: `2px solid ${scene.accent}28`,
              boxShadow: `0 0 50px ${scene.accent}18`,
            }}
          >
            {scene.char}

            {/* Deciding — coin drain effect */}
            <AnimatePresence>
              {deciding && scene.cost > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center rounded-3xl overflow-hidden"
                  style={{ background: "rgba(220,38,38,0.15)" }}
                >
                  {[...Array(5)].map((_, i) => (
                    <motion.span
                      key={i}
                      className="absolute text-lg"
                      style={{ left: `${20 + i * 14}%` }}
                      initial={{ y: "50%", opacity: 1 }}
                      animate={{ y: "120%", opacity: 0 }}
                      transition={{ duration: 0.8, delay: i * 0.12, ease: "easeIn" }}
                    >
                      💸
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Speech bubble */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.15, type: "spring", bounce: 0.3 }}
          className="relative w-full rounded-2xl p-5"
          style={{
            background: `linear-gradient(135deg,${scene.accent}10,${scene.accent}05)`,
            border: `1px solid ${scene.accent}25`,
          }}
        >
          {/* Pointer triangle */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0"
            style={{ borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderBottom: `8px solid ${scene.accent}25` }} />
          <p className="text-white font-black text-base leading-snug mb-2">{scene.headline}</p>
          <p className="text-white/50 text-sm leading-relaxed">{scene.story}</p>
        </motion.div>

        {/* GAME OVER special */}
        {scene.phase === "gameover" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="w-full flex flex-col gap-3"
          >
            {/* Dramatic GAME OVER text */}
            <motion.div
              className="text-center"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="text-4xl font-black tracking-widest text-[#f87171]"
                style={{ textShadow: "0 0 40px rgba(248,113,113,0.6)" }}>
                GAME OVER
              </div>
            </motion.div>

            <div className="h-px bg-[rgba(248,113,113,0.2)] mx-4" />

            <a
              href="https://buymeacoffee.com/tradolingo"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-black text-base transition-all active:scale-[0.97] mt-1"
              style={{
                background: "linear-gradient(135deg,#fbbf24,#f59e0b)",
                color: "#1a0a00",
                boxShadow: "0 0 35px rgba(251,191,36,0.45)",
              }}
            >
              <CoffeeSVGInline size={22} />
              <span>Buy Alex a coffee</span>
            </a>
            <button
              onClick={onClose}
              className="text-white/20 text-xs text-center hover:text-white/45 transition-colors py-1"
            >
              Close
            </button>
          </motion.div>
        )}

        {/* Action button (non-gameover) */}
        {scene.phase !== "gameover" && scene.btnLabel && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            onClick={onDecide}
            disabled={deciding}
            className="w-full py-4 rounded-2xl font-black text-sm transition-all active:scale-[0.97] relative overflow-hidden"
            style={{
              background: deciding
                ? "rgba(255,255,255,0.06)"
                : `linear-gradient(135deg,${scene.accent}30,${scene.accent}18)`,
              border: `1.5px solid ${scene.accent}${deciding ? "20" : "55"}`,
              color: deciding ? "rgba(255,255,255,0.3)" : scene.accent,
              boxShadow: deciding ? "none" : `0 0 25px ${scene.accent}20`,
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            {deciding ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.6, repeat: Infinity, ease: "linear" }}>⏳</motion.span>
                Processing…
              </span>
            ) : (
              scene.btnLabel
            )}
          </motion.button>
        )}

        {/* Cost tag */}
        {scene.cost > 0 && !deciding && scene.phase !== "gameover" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[11px] font-medium text-white/25 text-center"
          >
            Wallet will go from <span style={{ color: scene.accent }}>${(wallet).toLocaleString()}</span> → <span className="text-[#f87171]">${(wallet - scene.cost).toLocaleString()}</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// Inline SVG coffee cup for game over button
export function CoffeeSVGInline({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 8h1a4 4 0 010 8h-1" stroke="#1a0a00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" fill="#1a0a00" fillOpacity="0.12" stroke="#1a0a00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 1v3M10 1v3M14 1v3" stroke="#1a0a00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
