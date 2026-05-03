import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, TrendingUp, Award, Flame, Zap, CheckCircle2, Lock,
  Share2, Copy, ChevronLeft, Star, Trophy, Edit3, Check,
  Instagram, Twitter, Facebook
} from "lucide-react";
import { Fireflies, TradolingoLogo } from "../components/shared";
import { getStreak } from "../utils/streak";
import {
  ACHIEVEMENTS, getUnlocked, getStats, RARITY_ORDER, RARITY_LABELS,
  type Achievement, type Rarity
} from "../utils/achievements";

const BEG_KEY  = "tradolingo_completed_levels";
const PRO_KEY  = "tradolingo_pro_completed";
const NAME_KEY = "tradolingo_username";
const BEG_TOTAL = 11;
const PRO_TOTAL = 10;
const XP_PER_LEVEL = 100;
const XP_STATS_KEY = "tradolingo_total_xp";

function loadCompleted(key: string): Set<number> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch { return new Set(); }
}

function getTotalXP(): number {
  try { return parseInt(localStorage.getItem(XP_STATS_KEY) ?? "0", 10); } catch { return 0; }
}

function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "T";
}

type Tab = "profile" | "progress" | "achievements";

const rarityGlow: Record<Rarity, string> = {
  legendary: "shadow-[0_0_20px_rgba(251,191,36,0.4)]",
  epic:      "shadow-[0_0_16px_rgba(168,85,247,0.3)]",
  rare:      "shadow-[0_0_12px_rgba(59,130,246,0.3)]",
  common:    "",
};

function AchievementCard({ ach, unlocked }: { ach: Achievement; unlocked: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative rounded-2xl p-4 flex flex-col items-center gap-2 text-center border transition-all ${
        unlocked
          ? `${ach.bgColor} ${ach.borderColor} ${rarityGlow[ach.rarity]}`
          : "bg-white/[0.03] border-white/[0.07] opacity-50"
      }`}
    >
      {unlocked && ach.rarity !== "common" && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2">
          <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
            ach.rarity === "legendary" ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
            ach.rarity === "epic"      ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" :
                                         "bg-blue-500/20 text-blue-400 border border-blue-500/30"
          }`}>
            {RARITY_LABELS[ach.rarity]}
          </span>
        </div>
      )}
      <div className={`text-2xl mt-1 ${!unlocked ? "grayscale" : ""}`}>{ach.icon}</div>
      <div>
        <p className={`text-xs font-black ${unlocked ? "text-white" : "text-white/30"}`}>{ach.title}</p>
        <p className={`text-[10px] leading-snug mt-0.5 ${unlocked ? "text-white/45" : "text-white/20"}`}>{ach.description}</p>
      </div>
      {!unlocked && (
        <Lock className="w-3 h-3 text-white/20 absolute bottom-3" strokeWidth={2} />
      )}
    </motion.div>
  );
}

function ShareModal({ onClose, username, begCompleted, proCompleted, streak }: {
  onClose: () => void;
  username: string;
  begCompleted: number;
  proCompleted: number;
  streak: number;
}) {
  const [copied, setCopied] = useState(false);

  const shareText = `🎯 I'm learning forex trading on Tradolingo!\n\n📚 ${begCompleted} Beginner levels done\n🏛️ ${proCompleted} Pro levels done\n🔥 ${streak}-day streak\n\n#Tradolingo #ForexTrading #LearnTrading`;

  const twitterUrl  = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(shareText)}`;

  const copyText = () => {
    navigator.clipboard.writeText(shareText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm px-4 pb-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-[#0a1a0f] border border-[rgba(74,222,128,0.2)] rounded-3xl p-6 flex flex-col gap-5"
      >
        <div className="text-center">
          <h3 className="text-white font-black text-lg">Share Your Progress</h3>
          <p className="text-white/40 text-xs mt-1">Let the world know you're leveling up</p>
        </div>

        {/* Preview card */}
        <div className="rounded-2xl bg-[#040c0a] border border-[rgba(74,222,128,0.12)] p-4">
          <div className="flex items-center gap-2 mb-3">
            <TradolingoLogo size={20} />
            <span className="text-[#4ade80] text-xs font-black">Tradolingo</span>
          </div>
          <p className="text-white/70 text-xs leading-relaxed whitespace-pre-line">{shareText}</p>
        </div>

        {/* Share buttons */}
        <div className="flex flex-col gap-2.5">
          <a
            href={twitterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1da1f2]/10 border border-[#1da1f2]/25 text-[#1da1f2] font-bold text-sm hover:bg-[#1da1f2]/15 transition-colors"
          >
            <Twitter className="w-4 h-4" fill="currentColor" strokeWidth={0} />
            Share on Twitter / X
          </a>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1877f2]/10 border border-[#1877f2]/25 text-[#1877f2] font-bold text-sm hover:bg-[#1877f2]/15 transition-colors"
          >
            <Facebook className="w-4 h-4" fill="currentColor" strokeWidth={0} />
            Share on Facebook
          </a>
          <button
            onClick={copyText}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[rgba(228,64,95,0.1)] border border-[rgba(228,64,95,0.25)] text-[#e4405f] font-bold text-sm hover:bg-[rgba(228,64,95,0.15)] transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Instagram className="w-4 h-4" />}
            {copied ? "Copied! Paste on Instagram" : "Copy for Instagram"}
          </button>
          <button
            onClick={copyText}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-white/55 font-bold text-sm hover:bg-white/[0.07] transition-colors"
          >
            <Copy className="w-4 h-4" />
            {copied ? "Copied!" : "Copy Text"}
          </button>
        </div>

        <button onClick={onClose} className="text-white/30 text-sm font-medium text-center hover:text-white/60 transition-colors">
          Cancel
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function Profile({ onBack }: { onBack: () => void }) {
  const [tab,        setTab]        = useState<Tab>("profile");
  const [username,   setUsername]   = useState(() => localStorage.getItem(NAME_KEY) ?? "Trader");
  const [editName,   setEditName]   = useState(false);
  const [nameInput,  setNameInput]  = useState(username);
  const [showShare,  setShowShare]  = useState(false);

  const begCompleted = loadCompleted(BEG_KEY);
  const proCompleted = loadCompleted(PRO_KEY);
  const streak       = getStreak();
  const stats        = getStats();
  const unlocked     = getUnlocked();
  const totalXP      = getTotalXP();
  const xpLevel      = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const xpProgress   = totalXP % XP_PER_LEVEL;
  const accuracy     = stats.totalAnswers > 0 ? Math.round((stats.correctAnswers / stats.totalAnswers) * 100) : 0;

  const saveName = useCallback(() => {
    const n = nameInput.trim() || "Trader";
    setUsername(n);
    try { localStorage.setItem(NAME_KEY, n); } catch (_) {}
    setEditName(false);
  }, [nameInput]);

  const sortedAchievements = [...ACHIEVEMENTS].sort((a, b) => {
    const ra = RARITY_ORDER.indexOf(a.rarity);
    const rb = RARITY_ORDER.indexOf(b.rarity);
    const ua = unlocked.has(a.id) ? 0 : 1;
    const ub = unlocked.has(b.id) ? 0 : 1;
    if (ua !== ub) return ua - ub;
    return ra - rb;
  });

  const unlockedCount = sortedAchievements.filter(a => unlocked.has(a.id)).length;

  const tabs: { id: Tab; label: string; Icon: typeof User }[] = [
    { id: "profile",      label: "Profile",      Icon: User       },
    { id: "progress",     label: "Progress",     Icon: TrendingUp },
    { id: "achievements", label: "Achievements", Icon: Award      },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#040c0a] overflow-x-hidden">
      <Fireflies count={35} />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3 px-4 pt-5 pb-3 max-w-md mx-auto w-full">
        <button
          onClick={onBack}
          className="text-white/30 hover:text-white/70 p-1 -ml-1 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-white font-black text-lg flex-1">My Profile</h1>
        <button
          onClick={() => setShowShare(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.2)] text-[#4ade80] text-xs font-bold hover:bg-[rgba(74,222,128,0.16)] transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          Share
        </button>
      </div>

      {/* Tab bar */}
      <div className="relative z-10 flex max-w-md mx-auto w-full px-4 gap-1 mb-2">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              tab === t.id
                ? "bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.25)] text-[#4ade80]"
                : "text-white/30 hover:text-white/55"
            }`}
          >
            <t.Icon className="w-3.5 h-3.5" strokeWidth={2} />
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ─── Profile Tab ─────────────────────────────────────────────────────── */}
        {tab === "profile" && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-4 max-w-md mx-auto w-full pb-12"
          >
            {/* Avatar + Name */}
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#4ade80] to-[#16a34a] flex items-center justify-center shadow-[0_0_30px_rgba(74,222,128,0.35)] text-[#051205] text-2xl font-black select-none">
                  {getInitials(username)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center shadow-[0_0_10px_rgba(74,222,128,0.4)] text-[#051205] text-[10px] font-black">
                  {xpLevel}
                </div>
              </div>

              {/* Editable name */}
              {editName ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditName(false); }}
                    className="bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.25)] rounded-xl px-3 py-1.5 text-white text-base font-black text-center outline-none focus:border-[rgba(74,222,128,0.55)] w-40"
                    maxLength={24}
                  />
                  <button onClick={saveName} className="w-7 h-7 rounded-full bg-[rgba(74,222,128,0.15)] border border-[rgba(74,222,128,0.3)] text-[#4ade80] flex items-center justify-center hover:bg-[rgba(74,222,128,0.25)] transition-colors">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setNameInput(username); setEditName(true); }}
                  className="flex items-center gap-2 group"
                >
                  <span className="text-white font-black text-xl">{username}</span>
                  <Edit3 className="w-3.5 h-3.5 text-white/25 group-hover:text-white/55 transition-colors" strokeWidth={2} />
                </button>
              )}

              <div className="flex items-center gap-3 text-xs text-white/35 font-medium">
                <span>Level {xpLevel}</span>
                <span>·</span>
                <span className="text-[#4ade80] font-bold">{totalXP} XP Total</span>
              </div>

              {/* XP progress */}
              <div className="w-full max-w-[260px]">
                <div className="flex justify-between text-[10px] text-white/30 mb-1.5 font-medium">
                  <span>Level {xpLevel}</span>
                  <span>{xpProgress}/{XP_PER_LEVEL} XP to Level {xpLevel + 1}</span>
                </div>
                <div className="w-full h-2.5 bg-white/[0.07] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(xpProgress / XP_PER_LEVEL) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full"
                  />
                </div>
              </div>
            </div>

            {/* Streak banner */}
            {streak.current > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[rgba(251,146,60,0.12)] to-[rgba(251,146,60,0.05)] border border-[rgba(251,146,60,0.25)]"
              >
                <div className="w-12 h-12 rounded-xl bg-[rgba(251,146,60,0.15)] flex items-center justify-center shrink-0">
                  <Flame className="w-6 h-6 text-orange-400" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <p className="text-white font-black text-lg leading-none">{streak.current} Day Streak</p>
                  <p className="text-orange-400/70 text-xs mt-0.5">
                    {streak.current >= 7 ? "You're absolutely on fire!" : streak.current >= 3 ? "Keep it up, you're building momentum!" : "Great start! Come back tomorrow!"}
                  </p>
                </div>
                {streak.longest > 1 && (
                  <div className="text-right shrink-0">
                    <div className="text-orange-400/50 text-[9px] font-semibold uppercase tracking-widest">Best</div>
                    <div className="text-orange-400 font-black text-sm">{streak.longest}</div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Beginner Levels",   value: `${begCompleted.size}/${BEG_TOTAL}`, color: "text-[#4ade80]",  icon: <Zap      className="w-4 h-4 text-[#4ade80]"   strokeWidth={1.5} /> },
                { label: "Pro Levels",        value: `${proCompleted.size}/${PRO_TOTAL}`, color: "text-[#22d3ee]",  icon: <Trophy   className="w-4 h-4 text-[#22d3ee]"   strokeWidth={1.5} /> },
                { label: "Quiz Accuracy",     value: `${accuracy}%`,                      color: "text-amber-400", icon: <Star     className="w-4 h-4 text-amber-400"    strokeWidth={1.5} /> },
                { label: "Achievements",      value: `${unlockedCount}/${ACHIEVEMENTS.length}`, color: "text-purple-400", icon: <Award className="w-4 h-4 text-purple-400" strokeWidth={1.5} /> },
              ].map(s => (
                <div key={s.label} className="glass rounded-2xl p-4 border border-white/[0.06]">
                  <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-white/35 text-[10px] font-semibold uppercase tracking-wider">{s.label}</span></div>
                  <div className={`text-2xl font-black tabular-nums ${s.color}`}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Extra stats */}
            <div className="glass rounded-2xl p-4 border border-white/[0.06]">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-3">Detailed Stats</p>
              <div className="flex flex-col gap-2.5">
                {[
                  { label: "Total Questions Answered", value: stats.totalAnswers },
                  { label: "Correct Answers",          value: stats.correctAnswers },
                  { label: "Best Quiz Streak",         value: stats.longestStreak },
                  { label: "Perfect Scores",           value: stats.perfectScores },
                  { label: "Days Active",              value: streak.totalDays },
                  { label: "Sim Trades Executed",      value: stats.tradesSimulated },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between">
                    <span className="text-white/45 text-xs">{r.label}</span>
                    <span className="text-white font-bold text-xs tabular-nums">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social share */}
            <div className="flex flex-col gap-2">
              <p className="text-white/25 text-[10px] font-semibold uppercase tracking-widest text-center">Share Your Progress</p>
              <div className="grid grid-cols-3 gap-2">
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`🎯 ${begCompleted.size} Beginner + ${proCompleted.size} Pro levels done on Tradolingo! 🔥 ${streak.current}-day streak\n\n#Tradolingo #ForexTrading`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#1da1f2]/10 border border-[#1da1f2]/20 text-[#1da1f2] hover:bg-[#1da1f2]/15 transition-colors"
                >
                  <Twitter className="w-5 h-5" strokeWidth={1.5} />
                  <span className="text-[10px] font-bold">Twitter</span>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(`🎯 Learning forex on Tradolingo! ${begCompleted.size} levels done. #ForexTrading`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#1877f2]/10 border border-[#1877f2]/20 text-[#1877f2] hover:bg-[#1877f2]/15 transition-colors"
                >
                  <Facebook className="w-5 h-5" strokeWidth={1.5} />
                  <span className="text-[10px] font-bold">Facebook</span>
                </a>
                <button
                  onClick={() => setShowShare(true)}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[rgba(228,64,95,0.1)] border border-[rgba(228,64,95,0.2)] text-[#e4405f] hover:bg-[rgba(228,64,95,0.15)] transition-colors"
                >
                  <Instagram className="w-5 h-5" strokeWidth={1.5} />
                  <span className="text-[10px] font-bold">Instagram</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── Progress Tab ─────────────────────────────────────────────────────── */}
        {tab === "progress" && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-4 max-w-md mx-auto w-full pb-12"
          >
            {/* Overall XP */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.12)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-white font-black text-lg">{totalXP} Total XP</p>
                  <p className="text-white/35 text-xs mt-0.5">Level {xpLevel} Trader</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] font-black text-lg shadow-[0_0_20px_rgba(74,222,128,0.35)]">
                  {xpLevel}
                </div>
              </div>
              <div className="w-full h-3 bg-white/[0.07] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(xpProgress / XP_PER_LEVEL) * 100}%` }}
                  transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
                  className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full relative"
                >
                  <div className="absolute right-0 top-0 h-full w-4 bg-white/30 rounded-full blur-sm" />
                </motion.div>
              </div>
              <div className="flex justify-between text-[10px] text-white/25 mt-1.5 font-medium">
                <span>{xpProgress} XP</span>
                <span>{XP_PER_LEVEL - xpProgress} XP to Level {xpLevel + 1}</span>
              </div>
            </div>

            {/* Beginner Path */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.12)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[rgba(74,222,128,0.12)] flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={2} />
                  </div>
                  <span className="text-white font-bold text-sm">Beginner Path</span>
                </div>
                <span className="text-[#4ade80] text-xs font-black">{begCompleted.size}/{BEG_TOTAL}</span>
              </div>
              <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(begCompleted.size / BEG_TOTAL) * 100}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
                  className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full"
                />
              </div>
              <div className="grid grid-cols-11 gap-1">
                {Array.from({ length: BEG_TOTAL }, (_, i) => (
                  <div
                    key={i}
                    className={`h-7 rounded-lg flex items-center justify-center text-[9px] font-black transition-all ${
                      begCompleted.has(i)
                        ? "bg-[rgba(74,222,128,0.2)] border border-[rgba(74,222,128,0.4)] text-[#4ade80]"
                        : "bg-white/[0.04] border border-white/[0.06] text-white/20"
                    }`}
                  >
                    {begCompleted.has(i) ? <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} /> : <span>{i + 1}</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Pro Mode */}
            <div className="glass rounded-2xl p-5 border border-[rgba(34,211,238,0.12)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[rgba(34,211,238,0.10)] flex items-center justify-center">
                    <Trophy className="w-3.5 h-3.5 text-[#22d3ee]" strokeWidth={2} />
                  </div>
                  <span className="text-white font-bold text-sm">Pro Mode</span>
                </div>
                <span className="text-[#22d3ee] text-xs font-black">{proCompleted.size}/{PRO_TOTAL}</span>
              </div>
              <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(proCompleted.size / PRO_TOTAL) * 100}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                  className="h-full bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] rounded-full"
                />
              </div>
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: PRO_TOTAL }, (_, i) => (
                  <div
                    key={i}
                    className={`h-7 rounded-lg flex items-center justify-center text-[9px] font-black transition-all ${
                      proCompleted.has(i)
                        ? "bg-[rgba(34,211,238,0.15)] border border-[rgba(34,211,238,0.35)] text-[#22d3ee]"
                        : "bg-white/[0.04] border border-white/[0.06] text-white/20"
                    }`}
                  >
                    {proCompleted.has(i) ? <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} /> : <span>{i + 1}</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Streak history */}
            <div className="glass rounded-2xl p-5 border border-[rgba(251,146,60,0.12)]">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-[rgba(251,146,60,0.12)] flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5 text-orange-400" strokeWidth={2} />
                </div>
                <span className="text-white font-bold text-sm">Streak Tracker</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Current Streak", value: `${streak.current} days`, color: "text-orange-400" },
                  { label: "Longest Streak", value: `${streak.longest} days`, color: "text-amber-400"  },
                  { label: "Days Active",    value: `${streak.totalDays}`,     color: "text-white"      },
                  { label: "Status",         value: streak.current > 0 ? "Active" : "Inactive", color: streak.current > 0 ? "text-[#4ade80]" : "text-white/40" },
                ].map(s => (
                  <div key={s.label} className="flex flex-col gap-0.5">
                    <span className="text-white/30 text-[10px] font-semibold uppercase tracking-wider">{s.label}</span>
                    <span className={`text-base font-black ${s.color}`}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── Achievements Tab ─────────────────────────────────────────────────── */}
        {tab === "achievements" && (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-4 max-w-md mx-auto w-full pb-12"
          >
            {/* Header stat */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-black text-base">{unlockedCount} / {ACHIEVEMENTS.length} Unlocked</p>
                <p className="text-white/35 text-xs mt-0.5">
                  {unlockedCount === 0 ? "Complete your first quiz to start earning!" :
                   unlockedCount < 5  ? "You're just getting started — keep going!" :
                   unlockedCount < 10 ? "Great progress! You're earning badges fast." :
                                        "Impressive collection! You're a real trader."}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[rgba(168,85,247,0.12)] border border-[rgba(168,85,247,0.25)] flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-400" strokeWidth={1.5} />
              </div>
            </div>

            {/* Overall progress bar */}
            <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full"
              />
            </div>

            {/* Rarity sections */}
            {RARITY_ORDER.map(rarity => {
              const group = sortedAchievements.filter(a => a.rarity === rarity);
              const groupUnlocked = group.filter(a => unlocked.has(a.id)).length;
              return (
                <div key={rarity}>
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                      rarity === "legendary" ? "text-amber-400" :
                      rarity === "epic"      ? "text-purple-400" :
                      rarity === "rare"      ? "text-blue-400" :
                                               "text-white/40"
                    }`}>{RARITY_LABELS[rarity]}</span>
                    <div className="flex-1 h-px bg-white/[0.06]" />
                    <span className="text-white/25 text-[10px] font-semibold">{groupUnlocked}/{group.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {group.map(ach => (
                      <AchievementCard key={ach.id} ach={ach} unlocked={unlocked.has(ach.id)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share modal */}
      <AnimatePresence>
        {showShare && (
          <ShareModal
            onClose={() => setShowShare(false)}
            username={username}
            begCompleted={begCompleted.size}
            proCompleted={proCompleted.size}
            streak={streak.current}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
