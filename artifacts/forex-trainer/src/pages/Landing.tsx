import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  BookOpen, Target, Layers, TrendingUp, ClipboardList, LineChart, Award,
  ShieldCheck, DollarSign, Map, Zap, ChevronDown, Swords, Trophy,
  Users, Flame, Star, CheckCircle2, ChevronRight, Mic, BarChart2,
  BookMarked, Sparkles
} from "lucide-react";
import { FadeIn, Button, Fireflies, PingDot, TradolingoLogo } from "../components/shared";
import CoffeeButton from "../components/CoffeeButton";

const TICKER_ITEMS = [
  { pair: "XAU/USD", price: "2,318.45", change: "+0.82%", up: true },
  { pair: "EUR/USD", price: "1.0847",   change: "+0.31%", up: true },
  { pair: "GBP/USD", price: "1.2714",   change: "-0.18%", up: false },
  { pair: "USD/JPY", price: "149.87",   change: "-0.42%", up: false },
  { pair: "BTC/USD", price: "67,420",   change: "+1.24%", up: true },
  { pair: "AUD/USD", price: "0.6548",   change: "+0.09%", up: true },
  { pair: "USD/CHF", price: "0.9021",   change: "-0.15%", up: false },
  { pair: "NZD/USD", price: "0.6012",   change: "+0.22%", up: true },
];

function Ticker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="relative overflow-hidden bg-[rgba(4,12,8,0.95)] border-b border-[rgba(74,222,128,0.08)] py-2 z-50">
      <div className="flex gap-0 animate-ticker whitespace-nowrap w-max">
        {items.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-2.5 px-6 border-r border-[rgba(74,222,128,0.06)]">
            <span className="text-white/40 text-xs font-semibold tracking-widest uppercase">{item.pair}</span>
            <span className="text-white/85 text-xs font-bold font-mono tabular-nums">{item.price}</span>
            <span className={`text-[10px] font-bold tabular-nums ${item.up ? "text-[#4ade80]" : "text-[#f87171]"}`}>
              {item.up ? "▲" : "▼"} {item.change}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function FloatingCard({ pair, price, change, up, delay }: { pair: string; price: string; change: string; up: boolean; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      style={{ animation: `float ${3 + delay}s ease-in-out infinite` }}
      className="glass-dark rounded-2xl px-4 py-3 border border-[rgba(74,222,128,0.12)] shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
    >
      <div className="text-[10px] text-white/35 font-semibold uppercase tracking-widest mb-0.5">{pair}</div>
      <div className="text-white font-bold text-lg font-mono leading-none tabular-nums">{price}</div>
      <div className={`text-xs font-bold mt-0.5 tabular-nums ${up ? "text-[#4ade80]" : "text-[#f87171]"}`}>
        {up ? "▲" : "▼"} {change}
      </div>
    </motion.div>
  );
}

const LEAGUES = [
  { emoji: "🥉", name: "Bronze",   color: "#cd7f32", desc: "Rookie Trader"           },
  { emoji: "🥈", name: "Silver",   color: "#c0c0c0", desc: "Trainee Analyst"         },
  { emoji: "🥇", name: "Gold",     color: "#ffd700", desc: "Senior Analyst"          },
  { emoji: "💎", name: "Platinum", color: "#b9f2ff", desc: "Institutional Strategist"},
  { emoji: "👑", name: "Diamond",  color: "#fbbf24", desc: "Master Trader"           },
];

const BATTLE_MODES = [
  { emoji: "🧠", label: "Knowledge Duel",   desc: "10 mixed questions",    color: "#a78bfa" },
  { emoji: "📊", label: "Chart Challenge",  desc: "8 candle questions",    color: "#22d3ee" },
  { emoji: "⚡", label: "Blitz Mode",       desc: "15q · 15s each",        color: "#fbbf24" },
  { emoji: "📰", label: "Fundamentals Duel",desc: "10 macro questions",    color: "#4ade80" },
  { emoji: "📐", label: "Tech Showdown",    desc: "12 TA questions",       color: "#f87171" },
];

const features = [
  {
    Icon: BookMarked,
    badge: "Story Mode",
    title: "Learn Through Stories",
    desc: "Every level begins with an animated story screen. Understand the concept before you quiz — just like Duolingo, built for forex.",
    color: "from-[rgba(167,139,250,0.10)] to-[rgba(167,139,250,0.03)]",
    border: "border-[rgba(167,139,250,0.18)]",
    badgeColor: "bg-[rgba(167,139,250,0.12)] text-[#a78bfa]",
    iconColor: "text-[#a78bfa]",
    iconBg: "bg-[rgba(167,139,250,0.10)]",
    hot: true,
  },
  {
    Icon: Swords,
    badge: "PvP Battles",
    title: "Battle Arena",
    desc: "5 competitive modes — Knowledge Duel, Chart Challenge, Blitz, Fundamentals, and Technical Showdown. Challenge the community or your friends.",
    color: "from-[rgba(248,113,113,0.10)] to-[rgba(248,113,113,0.03)]",
    border: "border-[rgba(248,113,113,0.18)]",
    badgeColor: "bg-[rgba(248,113,113,0.12)] text-[#f87171]",
    iconColor: "text-[#f87171]",
    iconBg: "bg-[rgba(248,113,113,0.10)]",
    hot: true,
  },
  {
    Icon: Trophy,
    badge: "5 Leagues",
    title: "League Rankings",
    desc: "Earn XP and climb from Bronze → Silver → Gold → Platinum → Diamond. Your rank is displayed on your profile for the world to see.",
    color: "from-[rgba(251,191,36,0.10)] to-[rgba(251,191,36,0.03)]",
    border: "border-[rgba(251,191,36,0.18)]",
    badgeColor: "bg-[rgba(251,191,36,0.12)] text-[#fbbf24]",
    iconColor: "text-[#fbbf24]",
    iconBg: "bg-[rgba(251,191,36,0.10)]",
    hot: false,
  },
  {
    Icon: BookOpen,
    badge: "21+ Levels",
    title: "Structured Curriculum",
    desc: "11 Beginner + 10 Pro levels, each with lessons, coach quotes from institutional traders, quizzes, and story intros. Build real knowledge.",
    color: "from-[rgba(74,222,128,0.10)] to-[rgba(74,222,128,0.03)]",
    border: "border-[rgba(74,222,128,0.18)]",
    badgeColor: "bg-[rgba(74,222,128,0.12)] text-[#4ade80]",
    iconColor: "text-[#4ade80]",
    iconBg: "bg-[rgba(74,222,128,0.08)]",
    hot: false,
  },
  {
    Icon: TrendingUp,
    badge: "Live Sim",
    title: "Trading Battle",
    desc: "Real-time P&L competition — trade EUR/USD, XAU/USD, or GBP/USD against another player. Who makes more profit in the time limit?",
    color: "from-[rgba(34,211,238,0.10)] to-[rgba(34,211,238,0.03)]",
    border: "border-[rgba(34,211,238,0.18)]",
    badgeColor: "bg-[rgba(34,211,238,0.12)] text-[#22d3ee]",
    iconColor: "text-[#22d3ee]",
    iconBg: "bg-[rgba(34,211,238,0.08)]",
    hot: false,
  },
  {
    Icon: Users,
    badge: "Social",
    title: "Follow, Battle, Rank",
    desc: "Follow traders, build your followers list, manage friends, challenge rivals, and display your league badge on your public profile.",
    color: "from-[rgba(251,146,60,0.10)] to-[rgba(251,146,60,0.03)]",
    border: "border-[rgba(251,146,60,0.18)]",
    badgeColor: "bg-[rgba(251,146,60,0.12)] text-[#fb923c]",
    iconColor: "text-[#fb923c]",
    iconBg: "bg-[rgba(251,146,60,0.08)]",
    hot: false,
  },
];

const steps = [
  {
    num: "01",
    Icon: Sparkles,
    emoji: "📖",
    title: "Watch the Story",
    desc: "Every level starts with an animated Duolingo-style story. Understand what you're learning and WHY it matters in real trading — before you take a single question.",
    color: "text-[#a78bfa]",
    iconBg: "bg-[rgba(167,139,250,0.08)]",
    iconColor: "text-[#a78bfa]",
    tag: "New",
    tagColor: "bg-[rgba(167,139,250,0.15)] text-[#a78bfa]",
  },
  {
    num: "02",
    Icon: BookOpen,
    emoji: "📚",
    title: "Study the Lesson",
    desc: "Deep structured content with real-world examples, institutional coach quotes, and key rules. 3–5 minutes per level. No fluff.",
    color: "text-[#4ade80]",
    iconBg: "bg-[rgba(74,222,128,0.08)]",
    iconColor: "text-[#4ade80]",
    tag: "",
    tagColor: "",
  },
  {
    num: "03",
    Icon: ClipboardList,
    emoji: "🎯",
    title: "Answer the Quiz",
    desc: "8 targeted questions per level. Every wrong answer shows a detailed explanation — so you actually understand, not just pass.",
    color: "text-[#22d3ee]",
    iconBg: "bg-[rgba(34,211,238,0.08)]",
    iconColor: "text-[#22d3ee]",
    tag: "",
    tagColor: "",
  },
  {
    num: "04",
    Icon: Swords,
    emoji: "⚔️",
    title: "Battle & Compete",
    desc: "Take what you've learned into Battle Arena. Knowledge Duel, Chart Challenge, Blitz — prove your skills against real opponents.",
    color: "text-[#f87171]",
    iconBg: "bg-[rgba(248,113,113,0.08)]",
    iconColor: "text-[#f87171]",
    tag: "New",
    tagColor: "bg-[rgba(248,113,113,0.15)] text-[#f87171]",
  },
  {
    num: "05",
    Icon: Trophy,
    emoji: "🏆",
    title: "Climb the Leagues",
    desc: "Earn XP for every correct answer and completed level. Rise through Bronze, Silver, Gold, Platinum, and Diamond — the global ranking system.",
    color: "text-[#fbbf24]",
    iconBg: "bg-[rgba(251,191,36,0.08)]",
    iconColor: "text-[#fbbf24]",
    tag: "New",
    tagColor: "bg-[rgba(251,191,36,0.15)] text-[#fbbf24]",
  },
];

const barriers = [
  {
    problem: "\"Trading is too complex to learn\"",
    solution: "Story-driven lessons break every concept into digestible micro-lessons with animated intros. Level 0 takes 4 minutes.",
    Icon: ShieldCheck, iconColor: "text-[#4ade80]", iconBg: "bg-[rgba(74,222,128,0.08)]",
  },
  {
    problem: "\"I can't afford to lose money learning\"",
    solution: "Zero real money. All simulations. Make every mistake here — it costs nothing. Real trading only when you're ready.",
    Icon: DollarSign, iconColor: "text-[#4ade80]", iconBg: "bg-[rgba(74,222,128,0.08)]",
  },
  {
    problem: "\"I don't know what to learn first\"",
    solution: "A structured curriculum from Forex Foundations to Smart Money Concepts. You can't skip — you build the right foundation first.",
    Icon: Map, iconColor: "text-[#4ade80]", iconBg: "bg-[rgba(74,222,128,0.08)]",
  },
  {
    problem: "\"Courses are boring and I give up\"",
    solution: "Duolingo-style stories, battle modes, league rankings, and XP streaks keep you coming back every single day.",
    Icon: Flame, iconColor: "text-[#4ade80]", iconBg: "bg-[rgba(74,222,128,0.08)]",
  },
];

const testimonials = [
  { text: "I spent $2,000 on trading courses and learned less than I did in Tradolingo's first 3 levels. The story mode makes it actually stick.", name: "Ahmad K.", role: "Beginner Trader", league: "🥇 Gold" },
  { text: "The Battle Arena is insane. I quiz-battled my friend in London and we both learned way more than reading alone.", name: "Priya S.", role: "Forex Student", league: "🥈 Silver" },
  { text: "The Pro mode taught me order blocks and I immediately started seeing them on real charts. Then I hit Diamond league in 3 weeks.", name: "Marcus R.", role: "Full-time Trader", league: "👑 Diamond" },
];

export default function Landing({ onStart }: { onStart: () => void }) {
  const howRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0, 0.4], [0, 100]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [activeLeague, setActiveLeague] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveLeague(p => (p + 1) % LEAGUES.length), 1800);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#040c0a]">
      <Fireflies count={55} />

      {/* Ticker + Nav */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <Ticker />
        <nav className="flex items-center justify-between px-5 py-3.5 bg-[rgba(4,12,8,0.92)] backdrop-blur-xl border-b border-[rgba(74,222,128,0.08)]">
          <div className="flex items-center gap-2.5">
            <TradolingoLogo size={26} />
            <span className="font-bold text-white text-base tracking-tight">Tradolingo</span>
            <span className="hidden sm:inline text-[9px] font-bold uppercase tracking-widest text-[#4ade80] bg-[rgba(74,222,128,0.10)] px-1.5 py-0.5 rounded-md">Beta</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1 text-[10px] text-white/25 font-medium">
              <PingDot color="#4ade80" /> <span className="text-[#4ade80]/60">New: Story Mode + Battle Arena</span>
            </div>
            <Button variant="primary" size="sm" onClick={onStart} className="text-xs px-4 py-2">
              Start Free
            </Button>
          </div>
        </nav>
      </div>

      {/* ── Hero ──────────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-5 text-center pt-36 pb-16 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            style={{ y: yParallax, background: "radial-gradient(ellipse, #4ade80 0%, #22d3ee 50%, transparent 80%)" }}
            className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-3xl opacity-[0.07]"
          />
          <div className="absolute inset-0 opacity-[0.022]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.6) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto w-full">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 glass-dark border border-[rgba(74,222,128,0.2)] text-[#4ade80] text-[10px] font-semibold uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-6"
          >
            <PingDot color="#4ade80" />
            The Duolingo of Forex Trading — Free
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black text-white leading-[1.05] tracking-tight mb-5"
          >
            Learn to Trade
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4ade80] via-[#22d3ee] to-[#4ade80]">
              Like an Institutional
            </span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white/90 to-white/60">
              Trader
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/45 text-base sm:text-xl mb-6 max-w-xl mx-auto leading-relaxed font-normal"
          >
            Animated stories, gamified quizzes, Battle Arena, live trading simulations, and league rankings — all free. From Buy vs Sell to Smart Money Concepts.
          </motion.p>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            className="flex flex-wrap gap-2 justify-center mb-8"
          >
            {[
              { label: "Story Mode",    color: "text-[#a78bfa]", bg: "bg-[rgba(167,139,250,0.1)]", border: "border-[rgba(167,139,250,0.2)]", emoji: "📖" },
              { label: "Battle Arena",  color: "text-[#f87171]", bg: "bg-[rgba(248,113,113,0.1)]", border: "border-[rgba(248,113,113,0.2)]", emoji: "⚔️" },
              { label: "5 Leagues",     color: "text-[#fbbf24]", bg: "bg-[rgba(251,191,36,0.1)]",  border: "border-[rgba(251,191,36,0.2)]",  emoji: "🏆" },
              { label: "Trading Battle",color: "text-[#22d3ee]", bg: "bg-[rgba(34,211,238,0.1)]",  border: "border-[rgba(34,211,238,0.2)]",  emoji: "💹" },
              { label: "Social",        color: "text-[#4ade80]", bg: "bg-[rgba(74,222,128,0.1)]",  border: "border-[rgba(74,222,128,0.2)]",  emoji: "👥" },
            ].map(p => (
              <span key={p.label} className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border ${p.bg} ${p.border} ${p.color}`}>
                <span>{p.emoji}</span> {p.label}
              </span>
            ))}
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button variant="primary" size="lg" onClick={onStart} className="text-base gap-2 animate-pulse-glow">
              Start Learning Free
            </Button>
            <Button variant="ghost" size="lg" onClick={() => howRef.current?.scrollIntoView({ behavior: "smooth" })}>
              See How It Works
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 mt-12"
          >
            {[
              ["21+", "Levels"],
              ["5",   "Leagues"],
              ["5",   "Battle Modes"],
              ["100%","Free"],
            ].map(([num, label]) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#4ade80] to-[#22c55e] tabular-nums">{num}</div>
                <div className="text-white/25 text-[10px] uppercase tracking-widest mt-0.5 font-medium">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Floating chart cards (desktop only) */}
        <div className="hidden lg:block absolute left-10 top-1/3">
          <FloatingCard pair="XAU/USD" price="2,318.45" change="+0.82%" up delay={0.6} />
        </div>
        <div className="hidden lg:block absolute right-10 top-2/5">
          <FloatingCard pair="EUR/USD" price="1.0847" change="+0.31%" up delay={0.9} />
        </div>
        <div className="hidden xl:block left-20 absolute bottom-1/4">
          <FloatingCard pair="BTC/USD" price="67,420" change="+1.24%" up delay={1.1} />
        </div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/15"
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </section>

      {/* ── Story Mode Showcase ────────────────────────────────────────────────── */}
      <section className="py-20 px-5 relative z-10 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-3xl opacity-[0.06]"
            style={{ background: "radial-gradient(ellipse, #a78bfa, transparent)" }} />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(167,139,250,0.1)] border border-[rgba(167,139,250,0.25)] text-[#a78bfa] text-[10px] font-semibold uppercase tracking-widest mb-4">
              <PingDot color="#a78bfa" /> New Feature
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Animated stories <span className="text-[#a78bfa]">between every level</span>
            </h2>
            <p className="text-white/40 text-base max-w-xl mx-auto font-normal">
              Before each quiz, you watch a full animated story about the topic. After passing, you get a recap of what you mastered. Just like Duolingo — built for forex traders.
            </p>
          </FadeIn>

          {/* Story mockup */}
          <FadeIn delay={0.15}>
            <div className="max-w-sm mx-auto rounded-3xl overflow-hidden border border-[rgba(167,139,250,0.25)] shadow-[0_0_60px_rgba(167,139,250,0.12)] bg-[#060d0a]">
              {/* Level badge */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(167,139,250,0.12)] border border-[rgba(167,139,250,0.3)]">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#a78bfa]">Level 5 · Candlestick Chronicles</span>
                </div>
              </div>
              {/* Animated icon area */}
              <div className="flex flex-col items-center px-6 py-6 gap-4">
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl"
                  style={{ backgroundColor: "rgba(167,139,250,0.12)", boxShadow: "0 0 40px rgba(167,139,250,0.3)" }}
                >
                  🕯️
                </motion.div>
                <p className="text-white font-black text-base text-center leading-snug">Every candle is a battle between buyers and sellers. Learn to read the war.</p>
                {/* Bullets */}
                {["Open, high, low, close — what every candle tells you", "The 5 most powerful reversal patterns", "Wick analysis for institutional entry detection"].map((b, i) => (
                  <div key={i} className="w-full flex items-start gap-3 p-3 rounded-xl bg-[rgba(167,139,250,0.07)] border border-[rgba(167,139,250,0.15)]">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-[rgba(167,139,250,0.2)] border border-[rgba(167,139,250,0.4)]">
                      <span className="text-[9px] font-black text-[#a78bfa]">{i + 1}</span>
                    </div>
                    <p className="text-white/55 text-xs leading-snug">{b}</p>
                  </div>
                ))}
                {/* CTA */}
                <div className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#051205] font-black text-sm text-center shadow-[0_0_20px_rgba(74,222,128,0.35)]">
                  Let's Go! →
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────────────────── */}
      <section className="py-20 px-5 relative z-10">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-12">
            <p className="text-[#4ade80] text-[10px] font-semibold uppercase tracking-[0.25em] mb-3">What's Inside</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Everything you need — nothing you don't</h2>
          </FadeIn>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <div className={`relative rounded-3xl p-6 h-full bg-gradient-to-br ${f.color} border ${f.border} hover:scale-[1.02] transition-all duration-300 overflow-hidden`}>
                  {f.hot && (
                    <div className="absolute top-4 right-4">
                      <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-[rgba(248,113,113,0.2)] border border-[rgba(248,113,113,0.35)] text-[#f87171] flex items-center gap-1">
                        <PingDot color="#f87171" /> New
                      </span>
                    </div>
                  )}
                  <div className={`inline-block text-[9px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full mb-4 ${f.badgeColor}`}>{f.badge}</div>
                  <div className={`w-10 h-10 rounded-xl ${f.iconBg} flex items-center justify-center mb-4`}>
                    <f.Icon className={`w-5 h-5 ${f.iconColor}`} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-white font-bold text-base mb-2 leading-snug">{f.title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Battle Arena Preview ───────────────────────────────────────────────── */}
      <section className="py-20 px-5 relative z-10 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl opacity-[0.05]"
            style={{ background: "radial-gradient(ellipse, #f87171, transparent)" }} />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <FadeIn>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.25)] text-[#f87171] text-[10px] font-semibold uppercase tracking-widest mb-5">
                <Swords className="w-3.5 h-3.5" strokeWidth={2} /> Battle Arena
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4 leading-tight">
                Prove what you know.<br />
                <span className="text-[#f87171]">Challenge anyone.</span>
              </h2>
              <p className="text-white/40 text-base mb-6 font-normal leading-relaxed">
                5 competitive battle modes. Quiz, chart, blitz, fundamentals, and technical. Challenge a bot or challenge your friends. Real-time scoring, live leaderboard.
              </p>
              <Button variant="primary" size="md" onClick={onStart} className="gap-2">
                <Swords className="w-4 h-4" strokeWidth={2} /> Enter Battle Arena
              </Button>
            </FadeIn>
            <FadeIn delay={0.15}>
              <div className="grid grid-cols-1 gap-2">
                {BATTLE_MODES.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.15] transition-all group cursor-pointer"
                    onClick={onStart}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{ backgroundColor: m.color + "18", border: `1px solid ${m.color}30` }}>{m.emoji}</div>
                    <div className="flex-1">
                      <div className="text-white font-bold text-sm">{m.label}</div>
                      <div className="text-white/30 text-[11px] font-medium">{m.desc}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" strokeWidth={2} />
                  </motion.div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── League Rankings ────────────────────────────────────────────────────── */}
      <section className="py-20 px-5 relative z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute right-0 top-1/2 w-[500px] h-[500px] rounded-full blur-3xl opacity-[0.05]"
            style={{ background: "radial-gradient(ellipse, #fbbf24, transparent)" }} />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(251,191,36,0.1)] border border-[rgba(251,191,36,0.25)] text-[#fbbf24] text-[10px] font-semibold uppercase tracking-widest mb-4">
              <Trophy className="w-3.5 h-3.5" strokeWidth={2} /> League System
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Climb the ranks.<br /><span className="text-[#fbbf24]">Earn your league.</span>
            </h2>
            <p className="text-white/40 text-base max-w-lg mx-auto font-normal">
              Every XP point earned moves you up the leaderboard. Your league badge shows on your profile for the community to see.
            </p>
          </FadeIn>

          <div className="grid grid-cols-5 gap-2 sm:gap-4 max-w-3xl mx-auto">
            {LEAGUES.map((l, i) => (
              <FadeIn key={i} delay={i * 0.07}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -4 }}
                  className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-2xl border text-center cursor-pointer transition-all"
                  style={{ backgroundColor: l.color + "0a", borderColor: l.color + "30" }}
                  onClick={onStart}
                >
                  <div className="text-3xl sm:text-4xl">{l.emoji}</div>
                  <div className="font-black text-xs sm:text-sm" style={{ color: l.color }}>{l.name}</div>
                  <div className="text-white/30 text-[9px] sm:text-[10px] leading-tight hidden sm:block">{l.desc}</div>
                </motion.div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={0.4}>
            <div className="mt-8 max-w-lg mx-auto text-center">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {LEAGUES.map((l, i) => (
                  <React.Fragment key={i}>
                    <div className="flex items-center gap-1">
                      <span className="text-sm">{l.emoji}</span>
                      <span className="text-xs font-medium" style={{ color: l.color }}>{l.name}</span>
                    </div>
                    {i < LEAGUES.length - 1 && <ChevronRight className="w-3 h-3 text-white/15" />}
                  </React.Fragment>
                ))}
              </div>
              <p className="text-white/25 text-xs mt-2">Earn XP to advance · Your global rank shown on profile</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────────── */}
      <section ref={howRef} className="py-20 px-5 relative z-10">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-12">
            <p className="text-[#4ade80] text-[10px] font-semibold uppercase tracking-[0.25em] mb-3">The Method</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">How learning works here</h2>
          </FadeIn>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {steps.map((s, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <div className="glass-dark rounded-2xl p-5 border border-[rgba(74,222,128,0.07)] hover:border-[rgba(74,222,128,0.15)] transition-all h-full relative">
                  {s.tag && (
                    <div className="absolute -top-2.5 left-4">
                      <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${s.tagColor}`}>{s.tag}</span>
                    </div>
                  )}
                  <div className={`text-4xl font-black ${s.color} opacity-15 mb-3 tabular-nums leading-none`}>{s.num}</div>
                  <div className="text-2xl mb-3">{s.emoji}</div>
                  <h3 className="text-white font-bold mb-2 leading-snug text-sm">{s.title}</h3>
                  <p className="text-white/38 text-xs leading-relaxed">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Barriers ──────────────────────────────────────────────────────────── */}
      <section className="py-20 px-5 relative z-10">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-12">
            <p className="text-[#22d3ee] text-[10px] font-semibold uppercase tracking-[0.25em] mb-3">Why Most People Never Learn Trading</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              We remove every barrier
              <br />
              <span className="text-white/40 font-bold">between you and real trading knowledge</span>
            </h2>
          </FadeIn>
          <div className="grid sm:grid-cols-2 gap-4">
            {barriers.map((b, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <div className="glass-dark rounded-2xl p-5 border border-[rgba(74,222,128,0.07)] hover:border-[rgba(74,222,128,0.18)] transition-all group">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl ${b.iconBg} flex items-center justify-center shrink-0`}>
                      <b.Icon className={`w-5 h-5 ${b.iconColor}`} strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-white/35 text-xs font-semibold mb-1.5 line-through decoration-[rgba(239,68,68,0.5)]">{b.problem}</p>
                      <p className="text-white/65 text-sm leading-relaxed">{b.solution}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-5 relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <FadeIn>
            <p className="text-[#4ade80] text-[10px] font-semibold uppercase tracking-[0.25em] mb-10">What Traders Say</p>
            <div className="relative h-52 sm:h-44">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.4 }}
                  className="glass-dark rounded-2xl p-6 border border-[rgba(74,222,128,0.10)] text-left"
                >
                  <div className="flex items-center gap-2 mb-3">
                    {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 text-[#fbbf24] fill-[#fbbf24]" strokeWidth={1} />)}
                  </div>
                  <p className="text-white/75 text-sm sm:text-base leading-relaxed mb-4 italic font-normal">"{testimonials[activeTestimonial].text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-xs font-bold shrink-0">
                      {testimonials[activeTestimonial].name[0]}
                    </div>
                    <div>
                      <div className="text-white/80 text-xs font-semibold">{testimonials[activeTestimonial].name}</div>
                      <div className="text-white/30 text-[10px]">{testimonials[activeTestimonial].role}</div>
                    </div>
                    <div className="ml-auto text-xs font-bold text-[#fbbf24] bg-[rgba(251,191,36,0.1)] px-2 py-1 rounded-full">
                      {testimonials[activeTestimonial].league}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex justify-center gap-2 mt-4">
              {testimonials.map((_, i) => (
                <button key={i} onClick={() => setActiveTestimonial(i)}
                  className={`h-1.5 rounded-full transition-all ${i === activeTestimonial ? "bg-[#4ade80] w-4" : "bg-white/20 w-1.5"}`}
                />
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────────────── */}
      <section className="py-28 px-5 relative overflow-hidden z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[rgba(74,222,128,0.06)] rounded-full blur-3xl" />
        </div>
        <FadeIn className="relative z-10 max-w-xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[rgba(74,222,128,0.15)] to-[rgba(34,211,238,0.08)] border border-[rgba(74,222,128,0.25)] flex items-center justify-center mx-auto mb-8 animate-float">
            <Award className="w-8 h-8 text-[#4ade80]" strokeWidth={1.5} />
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
            Start your trading
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4ade80] to-[#22d3ee]">journey today</span>
          </h2>
          <p className="text-white/35 text-base mb-8 font-normal">No credit card. No risk. Stories, battles, leagues, and lessons — all waiting for you.</p>
          
          {/* Feature checklist */}
          <div className="flex flex-col gap-2 max-w-xs mx-auto mb-10 text-left">
            {["Animated story intros for every level", "5 Battle Arena modes vs friends", "Bronze → Diamond league rankings", "Real-time Trading Battle simulation", "Social profile with followers & XP"].map((f, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" strokeWidth={2.5} />
                <span className="text-white/50 text-sm">{f}</span>
              </div>
            ))}
          </div>

          <Button variant="primary" size="lg" onClick={onStart} className="mx-auto gap-2 animate-pulse-glow">
            Begin Training Free →
          </Button>
          <p className="text-white/20 text-xs mt-4">100% free · Phone login · Progress saved forever</p>
        </FadeIn>
      </section>

      <CoffeeButton />

      {/* Footer */}
      <footer className="border-t border-[rgba(74,222,128,0.06)] py-8 px-5 relative z-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TradolingoLogo size={20} />
            <span className="text-white/30 text-sm font-medium">Tradolingo</span>
            <span className="text-white/15 text-xs">· Beta</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-white/20 text-xs">
            <span>📖 Story Mode</span>
            <span>⚔️ Battle Arena</span>
            <span>🏆 5 Leagues</span>
            <span>💹 Trading Battle</span>
            <span>👥 Social</span>
          </div>
          <p className="text-white/15 text-[10px] text-center sm:text-right">Educational only. Not financial advice.</p>
        </div>
      </footer>
    </div>
  );
}
