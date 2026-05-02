import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button, Card, Fireflies } from "../components/shared";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin();
    }, 900);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden bg-gradient-to-b from-[#060D06] to-[#0a1a0a]">
      <Fireflies />
      
      {/* Ambient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[rgba(74,222,128,0.08)] rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3 jungle-glow">📈</div>
          <h1 className="text-2xl font-black text-white text-glow-accent">TradeTrainer</h1>
          <p className="text-white/40 text-sm mt-1">Sign in to continue learning</p>
        </div>

        <Card glass className="p-8 border-[rgba(74,222,128,0.2)] shadow-[0_0_30px_rgba(74,222,128,0.1)]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-white/50 text-xs font-bold uppercase tracking-widest">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="trader@example.com"
                className="bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.15)] rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-[#4ade80] focus:bg-[rgba(74,222,128,0.1)] transition-all text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-white/50 text-xs font-bold uppercase tracking-widest">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.15)] rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-[#4ade80] focus:bg-[rgba(74,222,128,0.1)] transition-all text-sm"
              />
            </div>

            <Button
              variant="primary"
              size="lg"
              type="submit"
              className="w-full mt-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Entering...
                </span>
              ) : (
                "Enter App →"
              )}
            </Button>

            <button
              type="button"
              onClick={onLogin}
              className="text-white/30 hover:text-white/60 text-xs text-center transition-colors"
            >
              Skip login (demo mode)
            </button>
          </form>
        </Card>

        <p className="text-white/20 text-xs text-center mt-6">
          No real account required — this is a demo platform.
        </p>
      </motion.div>
    </div>
  );
}
