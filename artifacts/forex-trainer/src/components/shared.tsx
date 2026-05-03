import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Lightbulb, Zap } from "lucide-react";
import type { CandleSpec } from "../data/questions";

// ─── Fireflies — premium floating particles ───────────────────────────────────

export function Fireflies({ count = 60, colors }: { count?: number; colors?: string[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current!;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const c = canvas.getContext("2d")!;
    const hues = colors ? [] : [142, 155, 170, 185, 200];
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.4,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      alpha: Math.random(),
      dAlpha: (Math.random() * 0.007 + 0.002) * (Math.random() > 0.5 ? 1 : -1),
      hue: hues[Math.floor(Math.random() * hues.length)] ?? 142,
    }));
    let raf: number;
    const draw = () => {
      c.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        p.alpha += p.dAlpha;
        if (p.alpha <= 0 || p.alpha >= 1) p.dAlpha *= -1;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, p.alpha)) * 0.65;
        const grad = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        grad.addColorStop(0, `hsla(${p.hue}, 85%, 68%, 1)`);
        grad.addColorStop(1, `hsla(${p.hue}, 85%, 68%, 0)`);
        c.beginPath();
        c.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        c.fillStyle = grad;
        c.fill();
        c.restore();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, [count]);
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 opacity-55" />;
}

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "success" | "danger" | "ghost" | "outline" | "cyan";
  size?: "xs" | "sm" | "md" | "lg";
}

export function Button({ variant = "primary", size = "md", className = "", children, ...props }: ButtonProps) {
  const base = "relative inline-flex items-center justify-center font-black rounded-2xl transition-all duration-200 active:scale-[0.96] disabled:opacity-40 disabled:pointer-events-none overflow-hidden select-none";
  const sizes = { xs: "px-3 py-1.5 text-xs", sm: "px-4 py-2 text-sm", md: "px-6 py-3.5 text-base", lg: "px-8 py-4 text-lg" };
  const variants: Record<string, string> = {
    primary: "bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#051205] hover:brightness-110 shadow-[0_4px_24px_rgba(74,222,128,0.35)] hover:shadow-[0_4px_36px_rgba(74,222,128,0.55)]",
    success: "bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#051205] hover:brightness-110 shadow-[0_4px_24px_rgba(74,222,128,0.35)] hover:shadow-[0_4px_36px_rgba(74,222,128,0.55)]",
    danger:  "bg-gradient-to-r from-[#ef4444] to-[#dc2626] text-white hover:brightness-110 shadow-[0_4px_18px_rgba(239,68,68,0.3)] hover:shadow-[0_4px_28px_rgba(239,68,68,0.45)]",
    ghost:   "bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.18)] text-white/75 hover:bg-[rgba(74,222,128,0.14)] hover:text-white hover:border-[rgba(74,222,128,0.35)]",
    outline: "border border-[rgba(74,222,128,0.25)] text-white/80 hover:bg-[rgba(74,222,128,0.07)] hover:text-white hover:border-[rgba(74,222,128,0.45)]",
    cyan:    "bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] text-[#030f18] hover:brightness-110 shadow-[0_4px_24px_rgba(34,211,238,0.35)] hover:shadow-[0_4px_36px_rgba(34,211,238,0.55)]",
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {(variant === "primary" || variant === "success") && (
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700 pointer-events-none" />
      )}
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────

interface CardProps { children: React.ReactNode; className?: string; glass?: boolean; glow?: boolean; }

export function Card({ children, className = "", glass = false, glow = false }: CardProps) {
  const base = glass
    ? `glass ${glow ? "shadow-[0_0_30px_rgba(74,222,128,0.12)]" : ""}`
    : `bg-[rgba(8,20,12,0.85)] border border-[rgba(74,222,128,0.1)] rounded-2xl ${glow ? "shadow-[0_0_20px_rgba(74,222,128,0.08)]" : ""}`;
  return <div className={`${base} ${className}`}>{children}</div>;
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

export function StatCard({ value, label, color = "text-accent", icon }: { value: string; label: string; color?: string; icon?: string }) {
  return (
    <div className="glass rounded-2xl px-4 py-3 text-center border border-white/[0.06]">
      {icon && <div className="text-lg mb-0.5">{icon}</div>}
      <div className={`text-xl font-black ${color}`}>{value}</div>
      <div className="text-white/35 text-[10px] mt-0.5 uppercase tracking-widest font-bold">{label}</div>
    </div>
  );
}

// ─── GlowBadge ────────────────────────────────────────────────────────────────

export function GlowBadge({ children, color = "green" }: { children: React.ReactNode; color?: "green" | "cyan" | "amber" | "red" }) {
  const colors: Record<string, string> = {
    green: "bg-[rgba(74,222,128,0.1)] border-[rgba(74,222,128,0.3)] text-[#4ade80]",
    cyan:  "bg-[rgba(34,211,238,0.1)] border-[rgba(34,211,238,0.3)] text-[#22d3ee]",
    amber: "bg-[rgba(251,191,36,0.1)] border-[rgba(251,191,36,0.3)] text-[#fbbf24]",
    red:   "bg-[rgba(239,68,68,0.1)] border-[rgba(239,68,68,0.3)] text-[#f87171]",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${colors[color]}`}>
      {children}
    </span>
  );
}

// ─── PingDot ──────────────────────────────────────────────────────────────────

export function PingDot({ color = "#4ade80" }: { color?: string }) {
  return (
    <span className="relative inline-flex w-2 h-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full w-2 h-2" style={{ backgroundColor: color }} />
    </span>
  );
}

// ─── ProgressBar ──────────────────────────────────────────────────────────────

export function ProgressBar({ current, total, color = "bg-accent" }: { current: number; total: number; color?: string }) {
  const pct = Math.min((current / total) * 100, 100);
  return (
    <div className="w-full h-2.5 bg-white/[0.07] rounded-full overflow-hidden">
      <motion.div
        className={`h-full ${color} rounded-full relative`}
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <div className="absolute right-0 top-0 h-full w-4 bg-white/30 rounded-full blur-sm" />
      </motion.div>
    </div>
  );
}

// ─── XP Bar ───────────────────────────────────────────────────────────────────

export function XPBar({ xp, maxXp, level }: { xp: number; maxXp: number; level: number }) {
  const pct = Math.min((xp / maxXp) * 100, 100);
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-[10px] font-black shadow-[0_0_12px_rgba(74,222,128,0.4)] shrink-0">
        {level}
      </div>
      <div className="flex-1">
        <div className="flex-1 h-2 bg-white/[0.07] rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full relative"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <div className="absolute right-0 top-0 h-full w-4 bg-white/30 rounded-full blur-sm" />
          </motion.div>
        </div>
      </div>
      <div className="text-[10px] text-white/35 whitespace-nowrap font-semibold">{xp}<span className="text-white/20">/{maxXp}</span></div>
    </div>
  );
}

// ─── FeedbackBox ──────────────────────────────────────────────────────────────

export function FeedbackBox({ correct, explanation, tip }: { correct: boolean; explanation: string; tip?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`rounded-2xl p-4 border relative overflow-hidden ${
        correct
          ? "bg-gradient-to-br from-[rgba(34,197,94,0.12)] to-[rgba(74,222,128,0.06)] border-[rgba(74,222,128,0.35)]"
          : "bg-gradient-to-br from-[rgba(239,68,68,0.12)] to-[rgba(239,68,68,0.05)] border-[rgba(239,68,68,0.35)]"
      }`}
    >
      <div className={`absolute top-0 left-0 w-1 h-full rounded-l-2xl ${correct ? "bg-gradient-to-b from-[#4ade80] to-[#22c55e]" : "bg-gradient-to-b from-[#ef4444] to-[#dc2626]"}`} />
      <div className="pl-3">
        <div className="flex items-center gap-2 mb-1.5">
          {correct
            ? <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" strokeWidth={2} />
            : <XCircle className="w-4 h-4 text-[#f87171] shrink-0" strokeWidth={2} />}
          <p className={`font-bold text-sm ${correct ? "text-[#4ade80]" : "text-[#f87171]"}`}>
            {correct ? "Correct" : "Not quite"}
          </p>
        </div>
        <p className="text-white/75 text-sm leading-relaxed">{explanation}</p>
        {tip && (
          <div className="flex items-start gap-1.5 mt-2.5 pt-2.5 border-t border-white/[0.07]">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="text-white/45 text-xs leading-relaxed italic">{tip}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Heart ────────────────────────────────────────────────────────────────────

export function Heart({ filled }: { filled: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={`w-6 h-6 transition-all duration-300 ${filled ? "text-[#f87171]" : "text-white/15"}`}
      fill="currentColor"
      animate={filled ? {} : { scale: [1, 0.6, 1] }}
      transition={{ duration: 0.35 }}
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </motion.svg>
  );
}

// ─── CandleChart ──────────────────────────────────────────────────────────────

export function CandleChart({ candles, className = "" }: { candles: CandleSpec[]; className?: string }) {
  const padding = 14;
  const w = 220;
  const h = 130;
  const allPrices = candles.flatMap((c) => [c.high, c.low]);
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const range = maxP - minP || 1;
  const toY = (p: number) => padding + ((maxP - p) / range) * (h - padding * 2);
  const colW = (w - padding * 2) / candles.length;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`w-full max-w-[220px] mx-auto ${className}`}>
      <defs>
        <linearGradient id="bullGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
        <linearGradient id="bearGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} rx="10" fill="rgba(4,10,14,0.9)" />
      <rect width={w} height={h} rx="10" fill="none" stroke="rgba(74,222,128,0.08)" strokeWidth="1" />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={padding} y1={padding + f * (h - padding * 2)} x2={w - padding} y2={padding + f * (h - padding * 2)} stroke="rgba(74,222,128,0.06)" strokeWidth="1" strokeDasharray="3 3" />
      ))}
      {candles.map((c, i) => {
        const cx = padding + i * colW + colW / 2;
        const bull = c.close >= c.open;
        const grad = bull ? "url(#bullGrad)" : "url(#bearGrad)";
        const wickColor = bull ? "#4ade80" : "#f87171";
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyBot = toY(Math.min(c.open, c.close));
        const bodyH = Math.max(bodyBot - bodyTop, 2.5);
        const bw = colW * 0.52;
        return (
          <g key={i}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={wickColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <rect x={cx - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={grad} rx="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

// ─── TradolingoLogo ───────────────────────────────────────────────────────────

export function TradolingoLogo({ size = 28 }: { size?: number }) {
  const id = `tl-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4ade80" />
          <stop offset="1" stopColor="#16a34a" />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="7" fill={`url(#${id})`} />
      {/* Candle 1 */}
      <line x1="8" y1="9" x2="8" y2="22" stroke="#052e12" strokeWidth="1" strokeOpacity="0.35" />
      <rect x="6" y="14" width="4" height="6" rx="1" fill="#052e12" fillOpacity="0.75" />
      {/* Candle 2 */}
      <line x1="14" y1="7" x2="14" y2="21" stroke="#052e12" strokeWidth="1" strokeOpacity="0.35" />
      <rect x="12" y="10" width="4" height="8" rx="1" fill="#052e12" />
      {/* Candle 3 */}
      <line x1="20" y1="5" x2="20" y2="19" stroke="#052e12" strokeWidth="1" strokeOpacity="0.35" />
      <rect x="18" y="8" width="4" height="8" rx="1" fill="#052e12" fillOpacity="0.85" />
      {/* Trend line */}
      <polyline points="8,14 14,10 20,8" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── FadeIn ───────────────────────────────────────────────────────────────────

export function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── XP Pop — floating XP number ─────────────────────────────────────────────

export function XPPop({ amount, onDone }: { amount: number; onDone?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 0, scale: 0.7 }}
      animate={{ opacity: [0, 1, 1, 0], y: -48, scale: [0.7, 1.2, 1, 0.9] }}
      transition={{ duration: 1.0, ease: "easeOut" }}
      onAnimationComplete={onDone}
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 z-50 text-[#4ade80] font-black text-lg drop-shadow-[0_0_8px_rgba(74,222,128,0.8)] flex items-center gap-1"
    >
      <span>+{amount} XP</span>
      <Zap className="w-4 h-4" strokeWidth={2} />
    </motion.div>
  );
}

// ─── SectionDivider ───────────────────────────────────────────────────────────

export function SectionDivider({ label }: { label?: string }) {
  if (!label) return <div className="h-px bg-gradient-to-r from-transparent via-[rgba(74,222,128,0.15)] to-transparent my-2" />;
  return (
    <div className="flex items-center gap-3 my-1">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[rgba(74,222,128,0.12)]" />
      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/25">{label}</span>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[rgba(74,222,128,0.12)]" />
    </div>
  );
}
