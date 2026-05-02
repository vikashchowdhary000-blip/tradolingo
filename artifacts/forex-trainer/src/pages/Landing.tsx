import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FadeIn, Card, Button, Fireflies } from "../components/shared";

const features = [
  {
    icon: "📚",
    title: "Learn Step-by-Step",
    desc: "Structured lessons that take you from zero to confident trader. No fluff, just what matters.",
  },
  {
    icon: "🎯",
    title: "Trade in Simulation",
    desc: "Practice real trade decisions — entry, stop loss, take profit — with zero real money at risk.",
  },
  {
    icon: "🤖",
    title: "Instant Feedback",
    desc: "Every answer comes with an explanation and tip so you understand the 'why', not just the 'what'.",
  },
];

const steps = [
  { step: "01", title: "Learn the Basics", desc: "Start with foundational concepts like Buy vs Sell, candlesticks, and trend reading." },
  { step: "02", title: "Practice with Questions", desc: "Answer quiz-style questions with instant feedback and build your knowledge score." },
  { step: "03", title: "Trade Simulation", desc: "Execute trades with real chart data, set SL and TP, and see the outcome." },
  { step: "04", title: "Level Up to Pro", desc: "Progress through 11 levels from beginner to advanced trading concepts." },
];

const benefits = [
  { icon: "🛡", title: "No Real Money Risk", desc: "Learn everything safely — mistakes cost nothing here." },
  { icon: "🔄", title: "Build Discipline", desc: "Develop habits and rules before touching real capital." },
  { icon: "📈", title: "Real Strategies", desc: "Learn what professional traders actually use, explained simply." },
];

export default function Landing({ onStart }: { onStart: () => void }) {
  const howRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0, 1], [0, 120]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-b from-[#060D06] to-[#0a1a0a]">
      <Fireflies />
      {/* ── Nav ─────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-xl">📈</span>
          <span className="font-black text-white text-lg tracking-tight">TradeTrainer</span>
        </div>
        <Button variant="primary" size="sm" onClick={onStart}>Start Learning</Button>
      </nav>

      {/* ── Hero ────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center pt-20 overflow-hidden">
        {/* Gradient bg */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div style={{ y: yParallax }} className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[rgba(74,222,128,0.08)] rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-success/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-danger/5 rounded-full blur-3xl" />
          
          {/* Decorative Vines */}
          <svg className="absolute top-0 left-0 w-64 h-64 text-accent/15" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
             <path d="M 0 0 Q 30 50 0 100" />
             <path d="M 20 0 Q 50 60 10 100" />
          </svg>
          <svg className="absolute bottom-0 right-0 w-64 h-64 text-accent/15" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
             <path d="M 100 100 Q 70 50 100 0" />
             <path d="M 80 100 Q 50 40 90 0" />
          </svg>

          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.2)] text-[#4ade80] text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-full mb-8"
          >
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            Gamified Trading Education
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black text-white leading-none tracking-tight mb-6"
          >
            Train Like a<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4ade80] to-[#22d3ee]">Real Trader</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/50 text-xl mb-10 max-w-lg mx-auto leading-relaxed"
          >
            Master trading without risking real money. Learn, simulate, and level up — one decision at a time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button variant="primary" size="lg" onClick={onStart} className="gap-2">
              Start Learning Free →
            </Button>
            <Button variant="ghost" size="lg" onClick={() => howRef.current?.scrollIntoView({ behavior: "smooth" })}>
              See How It Works
            </Button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-8 mt-16 text-center"
          >
            { [["11", "Levels"], ["66+", "Questions"], ["3", "Modes"]].map(([num, label]) => (
              <div key={label}>
                <div className="text-2xl font-black text-accent">{num}</div>
                <div className="text-white/30 text-xs uppercase tracking-widest">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/20"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </section>

      {/* ── Features ────────────────────────────────── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-5xl mx-auto">
          <FadeIn className="text-center mb-16">
            <p className="text-accent text-sm font-bold uppercase tracking-widest mb-3">Why TradeTrainer</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Everything you need to start trading right</h2>
          </FadeIn>

          <div className="grid sm:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.1}>
                <Card glass className="p-6 h-full hover:border-accent hover:jungle-glow-lg transition-all duration-300">
                  <div className="text-3xl mb-4">{f.icon}</div>
                  <h3 className="text-white font-black text-lg mb-2">{f.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────── */}
      <section ref={howRef} className="py-24 px-6 relative z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-0 top-1/2 w-[400px] h-[400px] bg-accent/5 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto relative z-10">
          <FadeIn className="text-center mb-16">
            <p className="text-accent text-sm font-bold uppercase tracking-widest mb-3">The Path</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">How It Works</h2>
          </FadeIn>

          <div className="grid sm:grid-cols-2 gap-6">
            {steps.map((s, i) => (
              <FadeIn key={s.step} delay={i * 0.1}>
                <Card glass className="p-6 flex gap-4 hover:border-accent hover:jungle-glow-lg transition-all duration-300">
                  <div className="text-3xl font-black text-accent/30 tabular-nums shrink-0">{s.step}</div>
                  <div>
                    <h3 className="text-white font-black mb-1">{s.title}</h3>
                    <p className="text-white/40 text-sm leading-relaxed">{s.desc}</p>
                  </div>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits ────────────────────────────────── */}
      <section className="py-24 px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-16">
            <p className="text-success text-sm font-bold uppercase tracking-widest mb-3">Benefits</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">Built for serious learners</h2>
          </FadeIn>

          <div className="grid sm:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <FadeIn key={b.title} delay={i * 0.1}>
                <div className="text-center p-6">
                  <div className="text-4xl mb-4">{b.icon}</div>
                  <h3 className="text-white font-black text-lg mb-2">{b.title}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{b.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────── */}
      <section className="py-32 px-6 relative overflow-hidden z-10">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-accent/10 rounded-full blur-3xl" />
        </div>
        <FadeIn className="relative z-10 max-w-2xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-black text-white mb-4">Start Your Trading Journey</h2>
          <p className="text-white/40 text-lg mb-10">No credit card. No risk. Just learning.</p>
          <Button variant="primary" size="lg" onClick={onStart} className="mx-auto gap-2">
            Begin Training Free →
          </Button>
        </FadeIn>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-white/20 text-sm bg-background relative z-10">
        TradeTrainer — For educational purposes only. Not financial advice.
      </footer>
    </div>
  );
}
