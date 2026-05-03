import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, CheckCircle2, Zap } from "lucide-react";
import { Button } from "./shared";

interface StoryData {
  id:          number;
  topic:       string;
  emoji:       string;
  color:       string;
  bgGlow:      string;
  hookLine:    string;
  bullets:     string[];
  quote:       string;
  author:      string;
  masteredItems: string[];
}

const STORIES: StoryData[] = [
  {
    id: 0, topic: "Forex Foundations", emoji: "🌍", color: "#4ade80", bgGlow: "rgba(74,222,128,0.12)",
    hookLine: "5.5 trillion dollars trade every single day. You're about to understand why.",
    bullets: ["What forex actually is — and why it's the biggest market on Earth", "How currency pairs work and what EUR/USD really means", "Why prices move and who controls them"],
    quote: "The forex market is not about luck. It's about understanding flows of money at the institutional level.", author: "Stanley Druckenmiller",
    masteredItems: ["What the forex market is and how it operates", "How to read and understand currency pairs", "The key players that move the market"],
  },
  {
    id: 1, topic: "Bulls & Bears", emoji: "🐂", color: "#f87171", bgGlow: "rgba(248,113,113,0.12)",
    hookLine: "Markets only move in two directions. Mastering both is how you win.",
    bullets: ["The difference between bullish and bearish markets", "Why trends exist and how institutions create them", "How to identify market direction quickly"],
    quote: "Trade with the trend — it's your friend until the bend at the end.", author: "Ed Seykota",
    masteredItems: ["Bullish vs bearish market structure", "How to identify the dominant market trend", "Why institutional momentum drives price"],
  },
  {
    id: 2, topic: "Currency Pairs Decoded", emoji: "💱", color: "#22d3ee", bgGlow: "rgba(34,211,238,0.12)",
    hookLine: "Every trade you'll ever make involves a pair. Let's decode them.",
    bullets: ["Major, minor, and exotic pairs — and when to trade each", "What the base and quote currency mean", "Why some pairs move 200 pips a day and others barely 20"],
    quote: "Specialise in one or two pairs until you know them like you know your own heartbeat.", author: "Paul Tudor Jones",
    masteredItems: ["How to classify major, minor, and exotic pairs", "Base currency vs quote currency mechanics", "Liquidity and volatility differences across pairs"],
  },
  {
    id: 3, topic: "The Art of Pips", emoji: "📏", color: "#fbbf24", bgGlow: "rgba(251,191,36,0.12)",
    hookLine: "A pip is the language of forex. Without it, you can't calculate profit — or loss.",
    bullets: ["What a pip is and how to calculate pip value accurately", "How lot sizes affect your profit per pip", "Why pips matter more than percentage to serious traders"],
    quote: "Know your pip value before you know your direction. Risk comes first.", author: "Mark Douglas",
    masteredItems: ["Exact pip calculation for any currency pair", "Lot size impact on pip value", "How professionals size positions using pip values"],
  },
  {
    id: 4, topic: "Candlestick Chronicles", emoji: "🕯️", color: "#a78bfa", bgGlow: "rgba(167,139,250,0.12)",
    hookLine: "Every candle is a battle between buyers and sellers. Learn to read the war.",
    bullets: ["Open, high, low, close — what every candle tells you", "The most powerful candlestick reversal patterns", "How to use candle wicks to detect institutional manipulation"],
    quote: "A single candle can tell you more than a week of news.", author: "Steve Nison",
    masteredItems: ["How to read OHLC data in any candlestick", "The top 5 reversal candlestick patterns", "Wick analysis for institutional entry detection"],
  },
  {
    id: 5, topic: "Support & Resistance", emoji: "🏛️", color: "#34d399", bgGlow: "rgba(52,211,153,0.12)",
    hookLine: "Support and resistance are not lines — they are zones where fortunes are made.",
    bullets: ["How to draw accurate S&R levels that actually work", "Why price respects these zones again and again", "The difference between support, resistance, and order blocks"],
    quote: "Price always returns to value. Your job is to find it before it does.", author: "Sam Seiden",
    masteredItems: ["Identifying strong support and resistance zones", "Why S&R levels hold or fail — and what that signals", "The relationship between S&R and order blocks"],
  },
  {
    id: 6, topic: "Moving Averages", emoji: "📉", color: "#60a5fa", bgGlow: "rgba(96,165,250,0.12)",
    hookLine: "Moving averages don't predict the future — they reveal the truth of the present.",
    bullets: ["SMA vs EMA — what's the difference and when to use each", "The 20, 50, 200 MA — what institutional traders actually watch", "Golden cross and death cross signals explained"],
    quote: "The moving average is the most powerful filter between noise and signal.", author: "Alexander Elder",
    masteredItems: ["Simple vs exponential moving average mechanics", "Which MAs institutional traders monitor", "Cross signals and what they actually mean in practice"],
  },
  {
    id: 7, topic: "Market Sessions", emoji: "🌐", color: "#fb923c", bgGlow: "rgba(251,146,60,0.12)",
    hookLine: "Forex runs 24 hours. But only specific windows are worth your time.",
    bullets: ["The 4 major trading sessions and their volatility profiles", "Why London and New York overlap is the highest-probability window", "How to schedule your trading around session opens"],
    quote: "Trade the session that matches your system, not your schedule.", author: "Kathy Lien",
    masteredItems: ["The 4 forex market sessions and their characteristics", "Why the London-NY overlap produces the most moves", "Session-based strategy timing for maximum efficiency"],
  },
  {
    id: 8, topic: "Risk Management", emoji: "⚖️", color: "#f472b6", bgGlow: "rgba(244,114,182,0.12)",
    hookLine: "Risk management is the only reason traders survive long enough to become profitable.",
    bullets: ["The 1% and 2% risk rules that protect your capital", "How to calculate stop loss placement correctly", "Risk-to-reward ratio: why 1:2 changes everything"],
    quote: "The key to trading success is emotional discipline. Risk management is the foundation.", author: "Van Tharp",
    masteredItems: ["Position sizing using the 1–2% risk rule", "Setting stop losses based on structure, not emotion", "How to consistently achieve 1:2+ risk-reward ratios"],
  },
  {
    id: 9, topic: "Order Types Mastered", emoji: "📋", color: "#818cf8", bgGlow: "rgba(129,140,248,0.12)",
    hookLine: "Market orders get you in. Smart orders get you in profitably.",
    bullets: ["Market, limit, stop, and stop-limit orders — and when to use each", "How pending orders let institutions enter invisibly", "Slippage, spread, and execution — what costs you money silently"],
    quote: "Entry is just the beginning. How you enter determines everything.", author: "Linda Bradford Raschke",
    masteredItems: ["All major order types and their ideal use cases", "How smart order placement reduces risk", "Execution cost awareness: slippage, spread, and timing"],
  },
  {
    id: 10, topic: "Smart Money Concepts", emoji: "🏦", color: "#4ade80", bgGlow: "rgba(74,222,128,0.15)",
    hookLine: "You've reached the pinnacle of foundations. This is where retail traders graduate.",
    bullets: ["What Smart Money Concepts (SMC) are and why they work", "Order blocks, breaker blocks, and fair value gaps explained", "How to trade like an institution — not against one"],
    quote: "The smart money doesn't just trade the market. It creates the moves that retail traders react to.", author: "ICT (Michael J. Huddleston)",
    masteredItems: ["The core principles of Smart Money Concepts", "Order blocks, breakers, and fair value gaps", "How to align your trades with institutional flow"],
  },
];

function getStory(levelId: number): StoryData {
  return STORIES.find(s => s.id === levelId) ?? STORIES[0];
}

// ─── Intro Story ──────────────────────────────────────────────────────────────

function IntroStory({ story, levelId, onBegin }: { story: StoryData; levelId: number; onBegin: () => void }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timings = [100, 700, 1100, 1500, 1950, 2400];
    const timers = timings.map((t, i) => setTimeout(() => setStage(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-8 relative overflow-hidden bg-[#040c0a]">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-3xl opacity-[0.08]"
          style={{ background: `radial-gradient(ellipse, ${story.color} 0%, transparent 70%)` }} />
        <div className="absolute inset-0 opacity-[0.018]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      <div className="relative z-10 max-w-sm w-full flex flex-col items-center gap-6">
        {/* Level badge */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={stage >= 1 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border"
          style={{ backgroundColor: story.bgGlow, borderColor: story.color + "40" }}
        >
          <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: story.color }}>
            Level {levelId + 1} · {story.topic}
          </span>
        </motion.div>

        {/* Animated icon */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={stage >= 1 ? { scale: 1, opacity: 1 } : {}}
          transition={{ type: "spring", bounce: 0.45, duration: 0.6 }}
          className="relative"
        >
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-28 h-28 rounded-3xl flex items-center justify-center text-6xl shadow-2xl"
            style={{ backgroundColor: story.bgGlow, boxShadow: `0 0 50px ${story.color}30, 0 0 100px ${story.color}15` }}
          >
            {story.emoji}
          </motion.div>
          {/* Pulse rings */}
          <motion.div
            animate={{ scale: [1, 1.35], opacity: [0.4, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
            className="absolute inset-0 rounded-3xl border-2"
            style={{ borderColor: story.color + "50" }}
          />
          <motion.div
            animate={{ scale: [1, 1.6], opacity: [0.2, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.4 }}
            className="absolute inset-0 rounded-3xl border"
            style={{ borderColor: story.color + "30" }}
          />
        </motion.div>

        {/* Hook line */}
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={stage >= 2 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="text-white font-black text-xl text-center leading-tight"
        >
          {story.hookLine}
        </motion.h2>

        {/* Bullets */}
        <div className="w-full flex flex-col gap-2.5">
          {story.bullets.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -16 }}
              animate={stage >= 3 + i ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.4 }}
              className="flex items-start gap-3 p-3 rounded-xl"
              style={{ backgroundColor: story.bgGlow, border: `1px solid ${story.color}20` }}
            >
              <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: story.color + "25", border: `1.5px solid ${story.color}60` }}>
                <span className="text-[9px] font-black" style={{ color: story.color }}>{i + 1}</span>
              </div>
              <p className="text-white/65 text-xs leading-snug font-medium">{b}</p>
            </motion.div>
          ))}
        </div>

        {/* Coach quote */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={stage >= 6 ? { opacity: 1 } : {}}
          transition={{ duration: 0.5 }}
          className="w-full p-4 rounded-2xl relative overflow-hidden"
          style={{ backgroundColor: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl" style={{ backgroundColor: story.color }} />
          <div className="pl-3">
            <p className="text-white/55 text-xs italic leading-relaxed">"{story.quote}"</p>
            <p className="text-xs font-bold mt-1.5" style={{ color: story.color + "70" }}>— {story.author}</p>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={stage >= 6 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full"
        >
          <Button variant="success" size="lg" className="w-full" onClick={onBegin}>
            Let's Go! <ChevronRight className="w-5 h-5 ml-1" strokeWidth={2.5} />
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Outro Story ──────────────────────────────────────────────────────────────

function OutroStory({ story, levelId, score, total, xpEarned, isPerfect, onContinue }: {
  story:     StoryData;
  levelId:   number;
  score:     number;
  total:     number;
  xpEarned:  number;
  isPerfect: boolean;
  onContinue: () => void;
}) {
  const passed = (score / total) >= 0.6;
  const pct = Math.round((score / total) * 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 py-8 relative overflow-hidden bg-[#040c0a]"
    >
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl opacity-[0.07]"
          style={{ background: `radial-gradient(ellipse, ${passed ? "#4ade80" : "#f87171"} 0%, transparent 70%)` }} />
      </div>

      <div className="relative z-10 max-w-sm w-full flex flex-col items-center gap-5">
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
          className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl"
          style={{ backgroundColor: story.bgGlow, boxShadow: `0 0 40px ${story.color}30` }}
        >
          {isPerfect ? "🏆" : passed ? "⭐" : "📖"}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center">
          <h2 className="text-2xl font-black text-white">
            {isPerfect ? "Perfect Score!" : passed ? "Level Mastered!" : "Keep Pushing!"}
          </h2>
          <p className="text-white/40 text-sm mt-1 font-normal">
            {isPerfect ? "Flawless execution — you're thinking like an institutional trader."
              : passed ? `${pct}% accuracy — solid foundation laid.`
              : "Review the material and come back stronger."}
          </p>
        </motion.div>

        {/* XP badge */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.35, type: "spring", bounce: 0.4 }}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.3)]"
        >
          <Zap className="w-4 h-4 text-[#4ade80]" strokeWidth={2} />
          <span className="text-[#4ade80] font-black text-sm">+{xpEarned} XP Earned</span>
        </motion.div>

        {/* What you mastered */}
        {passed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="w-full p-4 rounded-2xl"
            style={{ backgroundColor: story.bgGlow, border: `1px solid ${story.color}25` }}
          >
            <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: story.color }}>
              You just mastered:
            </p>
            <div className="flex flex-col gap-2">
              {story.masteredItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.12 }}
                  className="flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: story.color }} strokeWidth={2.5} />
                  <p className="text-white/60 text-xs leading-snug">{item}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Continue */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="w-full"
        >
          <Button variant={passed ? "success" : "ghost"} size="lg" className="w-full" onClick={onContinue}>
            {passed ? "Continue →" : "Try Again →"}
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export default function LevelStory({
  mode, levelId, score, total, xpEarned, isPerfect, onContinue,
}: {
  mode:        "intro" | "outro";
  levelId:     number;
  score?:      number;
  total?:      number;
  xpEarned?:   number;
  isPerfect?:  boolean;
  onContinue:  () => void;
}) {
  const story = getStory(levelId);
  if (mode === "intro") return <IntroStory story={story} levelId={levelId} onBegin={onContinue} />;
  return (
    <OutroStory
      story={story}
      levelId={levelId}
      score={score ?? 0}
      total={total ?? 1}
      xpEarned={xpEarned ?? 0}
      isPerfect={isPerfect ?? false}
      onContinue={onContinue}
    />
  );
}
