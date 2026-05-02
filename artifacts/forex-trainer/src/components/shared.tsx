import React from "react";
import { motion } from "framer-motion";
import type { CandleSpec } from "../data/questions";

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "success" | "danger" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
}

export function Button({ variant = "primary", size = "md", className = "", children, ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center font-black rounded-2xl transition-all active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none";
  const sizes = { sm: "px-4 py-2 text-sm", md: "px-6 py-3.5 text-base", lg: "px-8 py-4 text-lg" };
  const variants = {
    primary: "bg-accent text-white hover:bg-accent/90 shadow-lg shadow-accent/20",
    success: "bg-success text-white hover:bg-success/90 shadow-lg shadow-success/20",
    danger: "bg-danger text-white hover:bg-danger/90 shadow-lg shadow-danger/20",
    ghost: "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white",
    outline: "border border-white/20 text-white hover:bg-white/5",
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
}

export function Card({ children, className = "", glass = false }: CardProps) {
  const base = glass
    ? "bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl"
    : "bg-card border border-white/8 rounded-2xl";
  return <div className={`${base} ${className}`}>{children}</div>;
}

// ─── ProgressBar ──────────────────────────────────────────────────────────────

export function ProgressBar({ current, total, color = "bg-accent" }: { current: number; total: number; color?: string }) {
  const pct = Math.min((current / total) * 100, 100);
  return (
    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
      <motion.div
        className={`h-full ${color} rounded-full`}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      />
    </div>
  );
}

// ─── XP Bar ───────────────────────────────────────────────────────────────────

export function XPBar({ xp, maxXp, level }: { xp: number; maxXp: number; level: number }) {
  const pct = Math.min((xp / maxXp) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <div className="text-xs font-black text-accent whitespace-nowrap">LVL {level}</div>
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-accent rounded-full"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
      <div className="text-xs text-white/40 whitespace-nowrap">{xp}/{maxXp} XP</div>
    </div>
  );
}

// ─── FeedbackBox ──────────────────────────────────────────────────────────────

export function FeedbackBox({ correct, explanation, tip }: { correct: boolean; explanation: string; tip?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-4 border ${correct ? "bg-success/10 border-success/30" : "bg-danger/10 border-danger/30"}`}
    >
      <p className={`font-black text-base mb-1 ${correct ? "text-success" : "text-danger"}`}>
        {correct ? "Correct!" : "Not quite"}
      </p>
      <p className="text-white/70 text-sm leading-relaxed">{explanation}</p>
      {tip && (
        <p className="text-white/40 text-xs mt-2 italic">Tip: {tip}</p>
      )}
    </motion.div>
  );
}

// ─── Heart ────────────────────────────────────────────────────────────────────

export function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-7 h-7 transition-all duration-300 ${filled ? "text-danger" : "text-white/20"}`} fill="currentColor">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

// ─── CandleChart ──────────────────────────────────────────────────────────────

export function CandleChart({ candles, className = "" }: { candles: CandleSpec[]; className?: string }) {
  const padding = 12;
  const w = 200;
  const h = 120;
  const allPrices = candles.flatMap((c) => [c.high, c.low]);
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const range = maxP - minP || 1;
  const toY = (p: number) => padding + ((maxP - p) / range) * (h - padding * 2);
  const colW = (w - padding * 2) / candles.length;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`w-full max-w-[200px] mx-auto ${className}`}>
      <rect width={w} height={h} rx="8" fill="#0B0F1A" />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={padding} y1={padding + f * (h - padding * 2)} x2={w - padding} y2={padding + f * (h - padding * 2)} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      {candles.map((c, i) => {
        const cx = padding + i * colW + colW / 2;
        const bull = c.close >= c.open;
        const color = bull ? "#22C55E" : "#EF4444";
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyBot = toY(Math.min(c.open, c.close));
        const bodyH = Math.max(bodyBot - bodyTop, 2);
        const bw = colW * 0.55;
        return (
          <g key={i}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={color} strokeWidth="1.5" />
            <rect x={cx - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={color} rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

// ─── Section Wrapper (animated on scroll) ────────────────────────────────────

export function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
