import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { FadeIn, Button, Fireflies, PingDot } from "../components/shared";

// ─── Ticker data ──────────────────────────────────────────────────────────────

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
    <div className="relative overflow-hidden bg-[rgba(4,12,8,0.9)] border-b border-[rgba(74,222,128,0.08)] py-2 z-50">
      <div className="flex gap-0 animate-ticker whitespace-nowrap w-max">
        {items.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-2.5 px-6 border-r border-[rgba(74,222,128,0.06)]">
            <span className="text-white/40 text-xs font-bold tracking-widest uppercase">{item.pair}</span>
            <span className="text-white/85 text-xs font-black font-mono">{item.price}</span>
            <span className={`text-[10px] font-black ${item.up ? "text-[#4ade80]" : "text-[#f87171]"}`}>
              {item.up ? "▲" : "▼"} {item.change}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Floating price card ──────────────────────────────────────────────────────

function FloatingCard({ pair, price, change, up, delay }: { pair: string; price: string; change: string; up: boolean; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      style={{ animation: `float ${3 + delay}s ease-in-out infinite` }}
      className="glass-dark rounded-2xl px-4 py-3 border border-[rgba(74,222,128,0.12)] shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
    >
      <div className="text-[10px] text-white/35 font-bold uppercase tracking-widest mb-0.5">{pair}</div>
      <div className="text-white font-black text-lg font-mono leading-none">{price}</div>
      <div className={`text-xs font-black mt-0.5 ${up ? "text-[#4ade80]" : "text-[#f87171]"}`}>
        {up ? "▲" : "▼"} {change}
      </div>
    </motion.div>
  );
}

// ─── Features ────────────────────────────────────────────────────────────────

const features = [
  {
    icon: "📚",
    badge: "11 Levels",
    title: "Learn Like Never Before",
    desc: "Every concept taught with real-world examples, coach quotes from institutional traders, and practical scenarios. No textbook theory — just what works.",
    color: "from-[rgba(74,222,128,0.12)] to-[rgba(74,222,128,0.04)]",
    border: "border-[rgba(74,222,128,0.2)]",
    badgeColor: "bg-[rgba(74,222,128,0.15)] text-[#4ade80]",
  },
  {
    icon: "🎯",
    badge: "Live Sim",
    title: "Trade Simulation",
    desc: "Execute real trades with actual chart data. Set Stop Loss and Take Profit targets. Experience the psychology of market decisions without real money risk.",
    color: "from-[rgba(34,211,238,0.12)] to-[rgba(34,211,238,0.04)]",
    border: "border-[rgba(34,211,238,0.2)]",
    badgeColor: "bg-[rgba(34,211,238,0.15)] text-[#22d3ee]",
  },
  {
    icon: "⚡",
    badge: "XP System",
    title: "Gamified Progress",
    desc: "Earn XP for every correct answer, level up your trading profile, build streaks, and unlock advanced institutional concepts one level at a time.",
    color: "from-[rgba(251,191,36,0.12)] to-[rgba(251,191,36,0.04)]",
    border: "border-[rgba(251,191,36,0.2)]",
    badgeColor: "bg-[rgba(251,191,36,0.15)] text-[#fbbf24]",
  },
];

// ─── How it works steps ────────────────────────────────────────────────────────

const steps = [
  {
    num: "01",
    icon: "📖",
    title: "Read the Lesson",
    desc: "Each level starts with a deep lesson. Real examples, coach insights, and key rules — all in 3–5 minutes.",
    color: "text-[#4ade80]",
  },
  {
    num: "02",
    icon: "🧩",
    title: "Answer the Quiz",
    desc: "Put theory to test with 8 targeted questions. Every wrong answer has a detailed explanation so you actually learn — not just pass.",
    color: "text-[#22d3ee]",
  },
  {
    num: "03",
    icon: "📊",
    title: "Trade the Chart",
    desc: "Execute live simulated trades with real chart scenarios. Set your SL and TP. See how your decisions play out.",
    color: "text-[#fbbf24]",
  },
  {
    num: "04",
    icon: "🏆",
    title: "Level Up",
    desc: "Earn XP, unlock new levels, and progress from basic candlestick reading to institutional Smart Money concepts.",
    color: "text-[#f87171]",
  },
];

// ─── Barriers solved ──────────────────────────────────────────────────────────

const barriers = [
  {
    problem: "\"Trading is too complex to learn\"",
    solution: "We break every concept into digestible micro-lessons. Level 0 takes 4 minutes. No prior knowledge required.",
    icon: "🧱",
  },
  {
    problem: "\"I can't afford to lose money learning\"",
    solution: "Zero real money. All simulations. Make every mistake here — it costs nothing. Real trading only when you're ready.",
    icon: "💰",
  },
  {
    problem: "\"I don't know what to learn first\"",
    solution: "A structured curriculum built by institutional traders. You can't skip ahead — you build the right foundation first.",
    icon: "🗺️",
  },
  {
    problem: "\"Online courses just teach theory\"",
    solution: "Every lesson leads to a real simulation. You execute the trade, see the result, understand the impact — immediately.",
    icon: "⚡",
  },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────

const testimonials = [
  { text: "I spent $2,000 on trading courses and learned less than I did in TradeTrainer's first 3 levels.", name: "Ahmad K.", role: "Beginner Trader" },
  { text: "The quiz explanations are better than most paid courses. I finally understand why I was losing.", name: "Priya S.", role: "Forex Student" },
  { text: "The Pro mode taught me about order blocks and I immediately started seeing them on real charts.", name: "Marcus R.", role: "Full-time Trader" },
];

// ─── Main component ───────────────────────────────────────────────────────────

export default function Landing({ onStart }: { onStart: () => void }) {
  const howRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0, 0.4], [0, 100]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#040c0a]">
      <Fireflies count={55} />

      {/* Ticker */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <Ticker />
        {/* Nav */}
        <nav className="flex items-center justify-between px-6 py-3.5 bg-[rgba(4,12,8,0.88)] backdrop-blur-xl border-b border-[rgba(74,222,128,0.08)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center shadow-[0_0_14px_rgba(74,222,128,0.5)]">
              <span className="text-[#051205] text-sm font-black">T</span>
            </div>
            <span className="font-black text-white text-lg tracking-tight">TradeTrainer</span>
            <span className="text-[9px] font-black uppercase tracking-widest text-[#4ade80] bg-[rgba(74,222,128,0.1)] px-1.5 py-0.5 rounded-md">Beta</span>
          </div>
          <Button variant="primary" size="sm" onClick={onStart} className="text-xs px-4 py-2">
            Start Free →
          </Button>
        </nav>
      </div>

      {/* ── Hero ───────────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center pt-36 overflow-hidden">
        {/* Background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            style={{ y: yParallax, background: "radial-gradient(ellipse, #4ade80 0%, #22d3ee 50%, transparent 80%)" }}
            className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-3xl opacity-[0.07]"
          />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[rgba(74,222,128,0.04)] rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-[rgba(34,211,238,0.03)] rounded-full blur-3xl" />
          {/* Grid */}
          <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.6) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 glass-dark border border-[rgba(74,222,128,0.2)] text-[#4ade80] text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-8"
          >
            <PingDot color="#4ade80" />
            Institutional-Quality Trading Education — Free
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6"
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

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/45 text-lg sm:text-xl mb-10 max-w-xl mx-auto leading-relaxed"
          >
            The trading knowledge that no one teaches — structured, gamified, and completely free. From Buy vs Sell to Smart Money Concepts.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Button variant="primary" size="lg" onClick={onStart} className="text-base gap-2 animate-pulse-glow">
              Start Learning Free →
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
            className="flex items-center justify-center gap-10 mt-14"
          >
            {[["11", "Levels"], ["88+", "Questions"], ["3", "Modes"], ["100%", "Free"]].map(([num, label]) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#4ade80] to-[#22c55e]">{num}</div>
                <div className="text-white/25 text-[10px] uppercase tracking-widest mt-0.5">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Floating cards */}
        <div className="hidden lg:block absolute left-12 top-1/3">
          <FloatingCard pair="XAU/USD" price="2,318.45" change="+0.82%" up delay={0.6} />
        </div>
        <div className="hidden lg:block absolute right-12 top-2/5">
          <FloatingCard pair="EUR/USD" price="1.0847" change="+0.31%" up delay={0.9} />
        </div>
        <div className="hidden xl:block left-20 absolute bottom-1/4">
          <FloatingCard pair="BTC/USD" price="67,420" change="+1.24%" up delay={1.1} />
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/15"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </section>

      {/* ── The Barriers We Solve ──────────────────────────────────────────────── */}
      <section className="py-24 px-6 relative z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute right-0 top-1/2 w-[500px] h-[500px] bg-[rgba(34,211,238,0.04)] rounded-full blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-14">
            <p className="text-[#22d3ee] text-xs font-black uppercase tracking-[0.2em] mb-3">Why Most People Never Learn Trading</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight">
              We remove every barrier
              <br />
              <span className="text-white/40">that stops normal people from learning</span>
            </h2>
          </FadeIn>
          <div className="grid sm:grid-cols-2 gap-4">
            {barriers.map((b, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <div className="glass-dark rounded-2xl p-5 border border-[rgba(74,222,128,0.07)] hover:border-[rgba(74,222,128,0.18)] transition-all group">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[rgba(74,222,128,0.08)] flex items-center justify-center text-xl shrink-0">{b.icon}</div>
                    <div>
                      <p className="text-white/35 text-xs font-black mb-1 line-through decoration-[rgba(239,68,68,0.6)]">{b.problem}</p>
                      <p className="text-white/70 text-sm leading-relaxed">{b.solution}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-14">
            <p className="text-[#4ade80] text-xs font-black uppercase tracking-[0.2em] mb-3">What's Inside</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Everything you need — nothing you don't</h2>
          </FadeIn>
          <div className="grid sm:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className={`relative rounded-3xl p-6 h-full bg-gradient-to-br ${f.color} border ${f.border} hover:scale-[1.02] transition-all duration-300 group overflow-hidden`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent" />
                  <div className={`inline-block text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full mb-4 ${f.badgeColor}`}>
                    {f.badge}
                  </div>
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <h3 className="text-white font-black text-lg mb-2 leading-snug">{f.title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────────── */}
      <section ref={howRef} className="py-24 px-6 relative z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-0 top-1/2 w-[500px] h-[500px] bg-[rgba(74,222,128,0.04)] rounded-full blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn className="text-center mb-14">
            <p className="text-[#4ade80] text-xs font-black uppercase tracking-[0.2em] mb-3">The Method</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">How learning actually works here</h2>
          </FadeIn>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className="glass-dark rounded-2xl p-5 border border-[rgba(74,222,128,0.07)] hover:border-[rgba(74,222,128,0.15)] transition-all h-full">
                  <div className={`text-4xl font-black ${s.color} opacity-20 mb-2 tabular-nums`}>{s.num}</div>
                  <div className="text-2xl mb-3">{s.icon}</div>
                  <h3 className="text-white font-black mb-2 leading-snug">{s.title}</h3>
                  <p className="text-white/40 text-xs leading-relaxed">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <FadeIn>
            <p className="text-[#4ade80] text-xs font-black uppercase tracking-[0.2em] mb-10">What Traders Say</p>
            <div className="relative h-48 sm:h-36">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.4 }}
                  className="glass-dark rounded-2xl p-6 border border-[rgba(74,222,128,0.1)] text-left"
                >
                  <p className="text-white/75 text-base leading-relaxed mb-4 italic">"{testimonials[activeTestimonial].text}"</p>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-xs font-black">
                      {testimonials[activeTestimonial].name[0]}
                    </div>
                    <div>
                      <div className="text-white/80 text-xs font-black">{testimonials[activeTestimonial].name}</div>
                      <div className="text-white/30 text-[10px]">{testimonials[activeTestimonial].role}</div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex justify-center gap-2 mt-4">
              {testimonials.map((_, i) => (
                <button key={i} onClick={() => setActiveTestimonial(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeTestimonial ? "bg-[#4ade80] w-4" : "bg-white/20"}`}
                />
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────────── */}
      <section className="py-32 px-6 relative overflow-hidden z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[rgba(74,222,128,0.07)] rounded-full blur-3xl" />
        </div>
        <FadeIn className="relative z-10 max-w-xl mx-auto text-center">
          <div className="text-5xl mb-6 animate-float">🏆</div>
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
            Start your trading
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4ade80] to-[#22d3ee]">journey today</span>
          </h2>
          <p className="text-white/35 text-base mb-10">No credit card. No risk. No fluff. Just the knowledge that actually makes you a trader.</p>
          <Button variant="primary" size="lg" onClick={onStart} className="mx-auto gap-2 animate-pulse-glow">
            Begin Training Free →
          </Button>
          <p className="text-white/20 text-xs mt-4">Completely free · No sign-up required · Start in 10 seconds</p>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="border-t border-[rgba(74,222,128,0.06)] py-8 px-6 relative z-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-[9px] font-black">T</div>
            <span className="text-white/30 text-sm font-bold">TradeTrainer</span>
          </div>
          <p className="text-white/20 text-xs text-center">For educational purposes only. Not financial advice. Forex trading involves significant risk.</p>
        </div>
      </footer>
    </div>
  );
}
