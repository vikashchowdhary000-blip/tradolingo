import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen, BarChart2, Lock, Layers, Zap, Mic, TrendingUp, Building2,
  Target, Brain, FlaskConical, Grid2X2, Building, Settings2, Newspaper,
  ChevronRight, ClipboardCheck, Flame, User, Swords, DollarSign, LogOut
} from "lucide-react";
import { Button, Fireflies, PingDot, TradolingoLogo } from "../components/shared";
import CoffeeButton from "../components/CoffeeButton";
import { getStreak } from "../utils/streak";
import { getAvatarConfig, getLeague } from "../utils/social";
import { getInitials } from "../utils/friends";
import type { StreakData } from "../utils/streak";

const MODES = [
  {
    id: "beginner",
    Icon: BookOpen,
    label: "Beginner",
    tag: "Start Here",
    tagBg: "bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#051205]",
    desc: "Structured lessons + quizzes covering every trading foundation. Earn XP, unlock levels, and build real knowledge.",
    features: [
      { Icon: Layers,         text: "11 deep foundation levels"   },
      { Icon: ClipboardCheck, text: "88+ knowledge questions"      },
      { Icon: Zap,            text: "XP, hearts & streak system"   },
      { Icon: Mic,            text: "Institutional coach quotes"   },
    ],
    border:      "border-[rgba(74,222,128,0.22)]",
    glow:        "hover:shadow-[0_0_40px_rgba(74,222,128,0.18)]",
    hoverBorder: "hover:border-[rgba(74,222,128,0.50)]",
    bg:          "from-[rgba(74,222,128,0.05)] to-transparent",
    accentColor: "#4ade80",
    iconColor:   "text-[#4ade80]",
    iconBg:      "bg-[rgba(74,222,128,0.10)]",
    buttonVariant: "success" as const,
    pulse: false,
  },
  {
    id: "pro",
    Icon: BarChart2,
    label: "Pro Mode",
    tag: "Recommended",
    tagBg: "bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] text-[#030f18]",
    desc: "Real chart scenarios with institutional curriculum. Read market stories, set SL/TP, trade, then quiz. 10 structured levels.",
    features: [
      { Icon: TrendingUp, text: "Chart + story-based learning" },
      { Icon: Building2,  text: "10 institutional levels"      },
      { Icon: Target,     text: "Trade execution simulation"   },
      { Icon: Brain,      text: "Smart Money Concepts"         },
    ],
    border:      "border-[rgba(34,211,238,0.22)]",
    glow:        "hover:shadow-[0_0_40px_rgba(34,211,238,0.18)]",
    hoverBorder: "hover:border-[rgba(34,211,238,0.50)]",
    bg:          "from-[rgba(34,211,238,0.05)] to-transparent",
    accentColor: "#22d3ee",
    iconColor:   "text-[#22d3ee]",
    iconBg:      "bg-[rgba(34,211,238,0.10)]",
    buttonVariant: "cyan" as const,
    pulse: true,
  },
  {
    id: "advanced",
    Icon: Lock,
    label: "Advanced",
    tag: "Coming Soon",
    tagBg: "bg-white/10 text-white/35",
    desc: "Deep institutional concepts — multi-timeframe analysis, order flow, COT data, and prop firm challenge strategies.",
    features: [
      { Icon: FlaskConical, text: "Order flow & COT analysis"  },
      { Icon: Grid2X2,      text: "Multi-timeframe mastery"    },
      { Icon: Building,     text: "Prop firm strategies"       },
      { Icon: Settings2,    text: "Full trading system design" },
    ],
    border:      "border-[rgba(255,255,255,0.06)]",
    glow:        "",
    hoverBorder: "hover:border-[rgba(255,255,255,0.10)]",
    bg:          "from-[rgba(255,255,255,0.03)] to-transparent",
    accentColor: "#6b7280",
    iconColor:   "text-white/25",
    iconBg:      "bg-white/[0.05]",
    buttonVariant: "ghost" as const,
    locked: true,
    pulse: false,
  },
];

export default function LevelSelect({
  onSelect,
  onProfile,
  onChallenges,
  onBattle,
  onLogout,
}: {
  onSelect:     (mode: "beginner" | "pro" | "advanced" | "chart" | "news") => void;
  onProfile:    () => void;
  onChallenges: () => void;
  onBattle:     () => void;
  onLogout:     () => void;
}) {
  const [streak,  setStreak]  = useState<StreakData>({ current: 0, longest: 0, lastDate: "", totalDays: 0 });
  const [avatarCfg] = useState(() => getAvatarConfig());
  const username = localStorage.getItem("tradolingo_username") ?? "Trader";
  const xp = parseInt(localStorage.getItem("tradolingo_total_xp") ?? "0", 10);
  const league = getLeague(xp);

  useEffect(() => { setStreak(getStreak()); }, []);

  const userInitials = username.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2) || "T";

  return (
    <div className="min-h-screen flex flex-col px-5 py-8 relative overflow-hidden bg-[#040c0a]">
      <Fireflies count={45} />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[rgba(74,222,128,0.05)] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[rgba(34,211,238,0.03)] rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)", backgroundSize: "52px 52px" }} />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col flex-1">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <div className="inline-flex items-center gap-2 glass-dark border border-[rgba(74,222,128,0.12)] px-3 py-1.5 rounded-full">
              <TradolingoLogo size={20} />
              <span className="text-white/50 text-xs font-medium">Tradolingo</span>
            </div>
            <div className="flex items-center gap-2">
              {/* Streak */}
              {streak.current > 0 ? (
                <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(251,146,60,0.12)] border border-[rgba(251,146,60,0.28)]">
                  <Flame className="w-3.5 h-3.5 text-orange-400" strokeWidth={2} />
                  <span className="text-orange-400 text-xs font-black">{streak.current}</span>
                  <span className="text-orange-400/50 text-[10px] font-medium">day streak</span>
                </motion.div>
              ) : (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08]">
                  <Flame className="w-3.5 h-3.5 text-white/20" strokeWidth={2} />
                  <span className="text-white/25 text-xs font-medium">No streak yet</span>
                </div>
              )}
              {/* Profile */}
              <button onClick={onProfile}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-black transition-all hover:scale-105 active:scale-95 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${avatarCfg.gradientFrom}, ${avatarCfg.gradientTo})`,
                  boxShadow: `0 0 16px ${avatarCfg.gradientFrom}30`,
                }}>
                {avatarCfg.icon ? (
                  <span className="text-base">{avatarCfg.icon}</span>
                ) : (
                  <span style={{ color: "rgba(0,0,0,0.6)" }}>{userInitials}</span>
                )}
              </button>
              {/* Logout */}
              <button onClick={onLogout}
                className="w-9 h-9 rounded-full bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.18)] flex items-center justify-center text-[#f87171]/50 hover:text-[#f87171] hover:bg-[rgba(248,113,113,0.14)] hover:border-[rgba(248,113,113,0.35)] transition-all active:scale-95"
                title="Log Out">
                <LogOut className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
          </div>
          {/* Title + league */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <h1 className="text-3xl sm:text-4xl font-black text-white">Choose Your Training Mode</h1>
            </div>
            <div className="flex items-center justify-center gap-2">
              <p className="text-white/35 text-sm font-normal">Institutional-quality forex education</p>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black"
                style={{ backgroundColor: league.color + "15", border: `1px solid ${league.color}35`, color: league.color }}>
                {league.emoji} {league.name}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Mode cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          {MODES.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.45 }}
              className={`relative flex flex-col bg-gradient-to-b ${mode.bg} glass-dark border ${mode.border} ${mode.hoverBorder} rounded-3xl p-5 transition-all duration-300 ${mode.glow} ${mode.locked ? "opacity-60" : "hover:-translate-y-1 cursor-pointer"}`}
              onClick={() => !mode.locked && onSelect(mode.id as "beginner" | "pro" | "advanced")}
            >
              {mode.pulse && <div className="absolute inset-0 rounded-3xl border border-[rgba(34,211,238,0.25)] animate-pulse pointer-events-none" />}
              <div className="absolute -top-3 left-5 z-10">
                <span className={`flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full ${mode.tagBg} shadow-lg`}>
                  {mode.id === "pro" && <PingDot color="#22d3ee" />}
                  {mode.tag}
                </span>
              </div>
              <div className="flex items-center gap-3 mb-4 mt-2">
                <div className={`w-11 h-11 rounded-xl ${mode.iconBg} flex items-center justify-center shrink-0`}>
                  <mode.Icon className={`w-5 h-5 ${mode.iconColor}`} strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-none">{mode.label}</h2>
                  <div className="text-[10px] text-white/30 mt-0.5 font-medium">
                    {mode.id === "beginner" ? "Foundation track" : mode.id === "pro" ? "Institutional track" : "Expert track"}
                  </div>
                </div>
              </div>
              <p className="text-white/45 text-xs leading-relaxed mb-5">{mode.desc}</p>
              <ul className="flex flex-col gap-2.5 mb-6 flex-1">
                {mode.features.map((f) => (
                  <li key={f.text} className="flex items-center gap-2.5 text-xs text-white/55">
                    <f.Icon className={`w-3.5 h-3.5 ${mode.iconColor} opacity-70 shrink-0`} strokeWidth={1.5} />
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
              <Button variant={mode.locked ? "ghost" : mode.buttonVariant} size="sm" className="w-full text-xs"
                onClick={(e) => { e.stopPropagation(); if (!mode.locked) onSelect(mode.id as "beginner" | "pro" | "advanced"); }}>
                {mode.locked ? <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" strokeWidth={2} /> Coming Soon</span> : `Enter ${mode.label}`}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Bottom row */}
        <div className="grid sm:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="relative flex items-center gap-4 glass-dark border border-[rgba(251,191,36,0.18)] hover:border-[rgba(251,191,36,0.42)] rounded-2xl px-5 py-4 hover:shadow-[0_0_30px_rgba(251,191,36,0.12)] transition-all cursor-pointer hover:-translate-y-0.5 group"
            onClick={() => onSelect("chart")}>
            <div className="absolute -top-3 left-4 z-10"><span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#f59e0b] text-[#0a0500] shadow-lg"><PingDot color="#0a0500" />Sim</span></div>
            <div className="w-10 h-10 rounded-xl bg-[rgba(251,191,36,0.10)] flex items-center justify-center shrink-0 mt-1"><BarChart2 className="w-5 h-5 text-[#fbbf24]" strokeWidth={1.5} /></div>
            <div className="flex-1">
              <h3 className="font-bold text-white text-sm mb-0.5">Practice Here</h3>
              <p className="text-white/35 text-xs leading-snug">Live simulation · XAU/USD, EUR/USD, BTC/USD</p>
              <div className="flex gap-1 mt-1.5">{["XAU", "EUR", "BTC"].map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-[rgba(251,191,36,0.08)] text-[#fbbf24]/60 font-medium">{s}</span>)}</div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" strokeWidth={2} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="relative flex items-center gap-4 glass-dark border border-[rgba(74,222,128,0.14)] hover:border-[rgba(74,222,128,0.38)] rounded-2xl px-5 py-4 hover:shadow-[0_0_30px_rgba(74,222,128,0.10)] transition-all cursor-pointer hover:-translate-y-0.5 group"
            onClick={() => onSelect("news")}>
            <div className="absolute -top-3 left-4 z-10"><span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#4ade80] text-[#051205] shadow-lg"><PingDot color="#051205" />Live</span></div>
            <div className="w-10 h-10 rounded-xl bg-[rgba(74,222,128,0.08)] flex items-center justify-center shrink-0 mt-1"><Newspaper className="w-5 h-5 text-[#4ade80]" strokeWidth={1.5} /></div>
            <div className="flex-1">
              <h3 className="font-bold text-white text-sm mb-0.5">Market News</h3>
              <p className="text-white/35 text-xs leading-snug">Live forex & geopolitical headlines</p>
              <div className="flex gap-1 mt-1.5">{["XAU", "EUR", "GBP", "Global"].map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-[rgba(74,222,128,0.06)] text-[#4ade80]/50 font-medium">{s}</span>)}</div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" strokeWidth={2} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="relative flex items-center gap-4 glass-dark border border-[rgba(167,139,250,0.18)] hover:border-[rgba(167,139,250,0.42)] rounded-2xl px-5 py-4 hover:shadow-[0_0_30px_rgba(167,139,250,0.12)] transition-all cursor-pointer hover:-translate-y-0.5 group"
            onClick={onChallenges}>
            <div className="absolute -top-3 left-4 z-10"><span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#a78bfa] text-[#1a0a3d] shadow-lg"><PingDot color="#1a0a3d" />PvP</span></div>
            <div className="w-10 h-10 rounded-xl bg-[rgba(167,139,250,0.10)] flex items-center justify-center shrink-0 mt-1"><Swords className="w-5 h-5 text-[#a78bfa]" strokeWidth={1.5} /></div>
            <div className="flex-1">
              <h3 className="font-bold text-white text-sm mb-0.5">Battle Arena</h3>
              <p className="text-white/35 text-xs leading-snug">5 challenge modes · Quiz, chart, blitz & more</p>
              <div className="flex gap-1 mt-1.5">{["Quiz", "Chart", "Blitz"].map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-[rgba(167,139,250,0.08)] text-[#a78bfa]/60 font-medium">{s}</span>)}</div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" strokeWidth={2} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            className="relative flex items-center gap-4 glass-dark border border-[rgba(248,113,113,0.18)] hover:border-[rgba(248,113,113,0.42)] rounded-2xl px-5 py-4 hover:shadow-[0_0_30px_rgba(248,113,113,0.12)] transition-all cursor-pointer hover:-translate-y-0.5 group"
            onClick={onBattle}>
            <div className="absolute -top-3 left-4 z-10"><span className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#f87171] text-white shadow-lg"><PingDot color="white" />Hot</span></div>
            <div className="w-10 h-10 rounded-xl bg-[rgba(248,113,113,0.10)] flex items-center justify-center shrink-0 mt-1"><DollarSign className="w-5 h-5 text-[#f87171]" strokeWidth={1.5} /></div>
            <div className="flex-1">
              <h3 className="font-bold text-white text-sm mb-0.5">Trading Battle</h3>
              <p className="text-white/35 text-xs leading-snug">Who makes more profit % in the time limit?</p>
              <div className="flex gap-1 mt-1.5">{["1min", "3min", "5min"].map(s => <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-[rgba(248,113,113,0.08)] text-[#f87171]/60 font-medium">{s}</span>)}</div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" strokeWidth={2} />
          </motion.div>
        </div>
      </div>

      <CoffeeButton />
    </div>
  );
}
