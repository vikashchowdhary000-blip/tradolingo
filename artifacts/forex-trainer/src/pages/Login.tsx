import React, { useState } from "react";
import { motion } from "framer-motion";
import { Zap, Unlock, BarChart2, AlertTriangle } from "lucide-react";
import { Button, Fireflies, PingDot } from "../components/shared";
import { loginUser, type UserProfile } from "../lib/api";

const PERKS = [
  { Icon: Zap,      text: "XP saved forever"   },
  { Icon: Unlock,   text: "All levels unlocked" },
  { Icon: BarChart2, text: "Progress tracking"  },
];

export default function Login({ onLogin }: { onLogin: (user: UserProfile) => void }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError("Please enter your email."); return; }
    setLoading(true);
    setError(null);
    try {
      const user = await loginUser(email.trim());
      onLogin(user);
    } catch {
      setError("Running in demo mode — progress saved locally.");
      setTimeout(() => onLogin({ id: 0, email: email.trim(), xp: 0, streak: 0 }), 700);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => onLogin({ id: 0, email: "demo@tradetrainer.app", xp: 0, streak: 0 });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden bg-[#040c0a]">
      <Fireflies count={40} />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl opacity-[0.06]" style={{ background: "radial-gradient(ellipse, #4ade80 0%, #22d3ee 60%, transparent 80%)" }} />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.45, delay: 0.15 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(74,222,128,0.5)]"
          >
            <span className="text-[#051205] text-2xl font-black">T</span>
          </motion.div>
          <h1 className="text-2xl font-black text-white">TradeTrainer</h1>
          <p className="text-white/35 text-sm mt-1 font-normal">Sign in to track your trading journey</p>
        </div>

        {/* Perk pills */}
        <div className="flex justify-center gap-2 mb-6 flex-wrap">
          {PERKS.map((p) => (
            <span key={p.text} className="inline-flex items-center gap-1.5 bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.14)] text-white/50 text-[10px] font-medium px-2.5 py-1 rounded-full">
              <p.Icon className="w-3 h-3 text-[#4ade80]/70" strokeWidth={2} />
              {p.text}
            </span>
          ))}
        </div>

        {/* Card */}
        <div className="glass-dark rounded-3xl p-7 border border-[rgba(74,222,128,0.15)] shadow-[0_0_40px_rgba(74,222,128,0.08)]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="trader@example.com"
                className="bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl px-4 py-3 text-white placeholder-white/15 focus:outline-none focus:border-[rgba(74,222,128,0.45)] focus:bg-[rgba(74,222,128,0.08)] transition-all text-sm font-normal"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl px-4 py-3 text-white placeholder-white/15 focus:outline-none focus:border-[rgba(74,222,128,0.45)] focus:bg-[rgba(74,222,128,0.08)] transition-all text-sm font-normal"
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-amber-300 text-xs bg-amber-400/[0.08] rounded-xl px-3 py-2.5 border border-amber-400/20"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                {error}
              </motion.div>
            )}

            <Button variant="primary" size="lg" type="submit" className="w-full mt-1" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : "Enter App"}
            </Button>

            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-white/20 text-[10px] font-medium uppercase tracking-widest">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="w-full py-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-white/[0.06] text-white/45 hover:text-white/70 hover:bg-white/[0.06] text-sm font-medium transition-all"
            >
              Continue as Guest
            </button>
          </form>
        </div>

        <p className="text-white/15 text-xs text-center mt-5 leading-relaxed font-normal">
          Enter any email — your XP &amp; progress are saved automatically.<br />
          <span className="text-white/10">No real money involved. Educational platform only.</span>
        </p>
      </motion.div>
    </div>
  );
}
