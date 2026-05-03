import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, TrendingUp, Award, Flame, Zap, CheckCircle2, Lock,
  Share2, Copy, ChevronLeft, Star, Trophy, Edit3, Check,
  Instagram, Twitter, Facebook, Users, Gift, Search,
  UserPlus, UserMinus, ChevronRight, ExternalLink, X
} from "lucide-react";
import { Fireflies, TradolingoLogo } from "../components/shared";
import { getStreak } from "../utils/streak";
import {
  ACHIEVEMENTS, getUnlocked, getStats, RARITY_ORDER, RARITY_LABELS,
  type Achievement, type Rarity
} from "../utils/achievements";
import {
  getOrCreateReferral, recordReferralRegistration, getDiscountLabel,
  getReferralsNeededForFree, type ReferralData
} from "../utils/referral";
import {
  COMMUNITY_TRADERS, getFriends, addFriend, removeFriend, isFriend,
  searchCommunity, getInitials, type FriendProfile
} from "../utils/friends";
import { playClick, playUnlock } from "../utils/sounds";

const BEG_KEY     = "tradolingo_completed_levels";
const PRO_KEY     = "tradolingo_pro_completed";
const NAME_KEY    = "tradolingo_username";
const BEG_TOTAL   = 11;
const PRO_TOTAL   = 10;
const XP_PER_LEVEL= 100;
const XP_STATS_KEY= "tradolingo_total_xp";

function loadCompleted(key: string): Set<number> {
  try { const r = localStorage.getItem(key); return r ? new Set(JSON.parse(r) as number[]) : new Set(); }
  catch { return new Set(); }
}
function getTotalXP(): number {
  try { return parseInt(localStorage.getItem(XP_STATS_KEY) ?? "0", 10); } catch { return 0; }
}

type Tab = "profile" | "progress" | "achievements" | "friends" | "referral";

const rarityGlow: Record<Rarity, string> = {
  legendary: "shadow-[0_0_20px_rgba(251,191,36,0.4)]",
  epic:      "shadow-[0_0_16px_rgba(168,85,247,0.3)]",
  rare:      "shadow-[0_0_12px_rgba(59,130,246,0.3)]",
  common:    "",
};

// ─── Achievement Card ─────────────────────────────────────────────────────────
function AchievementCard({ ach, unlocked }: { ach: Achievement; unlocked: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative rounded-2xl p-4 flex flex-col items-center gap-2 text-center border transition-all ${
        unlocked ? `${ach.bgColor} ${ach.borderColor} ${rarityGlow[ach.rarity]}` : "bg-white/[0.03] border-white/[0.07] opacity-50"
      }`}
    >
      {unlocked && ach.rarity !== "common" && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2">
          <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
            ach.rarity === "legendary" ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" :
            ach.rarity === "epic"      ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" :
                                         "bg-blue-500/20 text-blue-400 border border-blue-500/30"
          }`}>{RARITY_LABELS[ach.rarity]}</span>
        </div>
      )}
      <div className={`text-2xl mt-1 ${!unlocked ? "grayscale" : ""}`}>{ach.icon}</div>
      <div>
        <p className={`text-xs font-black ${unlocked ? "text-white" : "text-white/30"}`}>{ach.title}</p>
        <p className={`text-[10px] leading-snug mt-0.5 ${unlocked ? "text-white/45" : "text-white/20"}`}>{ach.description}</p>
      </div>
      {!unlocked && <Lock className="w-3 h-3 text-white/20 absolute bottom-3" strokeWidth={2} />}
    </motion.div>
  );
}

// ─── Share Modal ──────────────────────────────────────────────────────────────
function ShareModal({ onClose, username, begCompleted, proCompleted, streak }: {
  onClose: () => void; username: string; begCompleted: number; proCompleted: number; streak: number;
}) {
  const [copied, setCopied] = useState(false);
  const shareText = `🎯 I'm crushing forex trading on Tradolingo!\n\n📚 ${begCompleted} Beginner levels done\n🏛️ ${proCompleted} Pro levels done\n🔥 ${streak}-day streak\n\nJoin me: #Tradolingo #ForexTrading`;
  const twitterUrl  = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(shareText)}`;
  const copy = () => { navigator.clipboard.writeText(shareText).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm px-4 pb-6"
      onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-[#0a1a0f] border border-[rgba(74,222,128,0.2)] rounded-3xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-black text-lg">Share Progress</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="rounded-2xl bg-[#040c0a] border border-[rgba(74,222,128,0.1)] p-4">
          <div className="flex items-center gap-2 mb-2"><TradolingoLogo size={18} /><span className="text-[#4ade80] text-xs font-black">Tradolingo</span></div>
          <p className="text-white/65 text-xs leading-relaxed whitespace-pre-line">{shareText}</p>
        </div>
        <div className="flex flex-col gap-2">
          <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1da1f2]/10 border border-[#1da1f2]/25 text-[#1da1f2] font-bold text-sm hover:bg-[#1da1f2]/15 transition-colors">
            <Twitter className="w-4 h-4" strokeWidth={1.5} /> Share on Twitter / X
          </a>
          <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1877f2]/10 border border-[#1877f2]/25 text-[#1877f2] font-bold text-sm hover:bg-[#1877f2]/15 transition-colors">
            <Facebook className="w-4 h-4" strokeWidth={1.5} /> Share on Facebook
          </a>
          <button onClick={copy} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[rgba(228,64,95,0.1)] border border-[rgba(228,64,95,0.25)] text-[#e4405f] font-bold text-sm hover:bg-[rgba(228,64,95,0.15)] transition-colors">
            {copied ? <Check className="w-4 h-4" /> : <Instagram className="w-4 h-4" />}
            {copied ? "Copied for Instagram!" : "Copy for Instagram"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Friend Row ───────────────────────────────────────────────────────────────
function FriendRow({
  friend, onView, isAdded, onToggle,
}: {
  friend:   FriendProfile;
  onView:   (f: FriendProfile) => void;
  isAdded:  boolean;
  onToggle: (f: FriendProfile) => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.12] transition-colors">
      <div className="relative shrink-0">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black"
          style={{ backgroundColor: friend.avatarColor + "25", border: `2px solid ${friend.avatarColor}60` }}>
          <span style={{ color: friend.avatarColor }}>{getInitials(friend.name)}</span>
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#040c0a] ${friend.online ? "bg-[#4ade80]" : "bg-white/20"}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-white font-bold text-sm truncate">{friend.name}</span>
          <span className="text-sm">{friend.country}</span>
        </div>
        <div className="text-white/35 text-[10px] mt-0.5">
          Lv {Math.floor(friend.xp / 100) + 1} · {friend.accuracy}% acc · {friend.streak}d streak
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={() => onView(friend)}
          className="w-8 h-8 rounded-xl bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.2)] flex items-center justify-center text-[#4ade80] hover:bg-[rgba(74,222,128,0.15)] transition-colors">
          <ChevronRight className="w-4 h-4" strokeWidth={2} />
        </button>
        <button onClick={() => onToggle(friend)}
          className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
            isAdded
              ? "bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.2)] text-[#f87171] hover:bg-[rgba(248,113,113,0.15)]"
              : "bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.2)] text-[#4ade80] hover:bg-[rgba(74,222,128,0.15)]"
          }`}>
          {isAdded ? <UserMinus className="w-3.5 h-3.5" strokeWidth={2} /> : <UserPlus className="w-3.5 h-3.5" strokeWidth={2} />}
        </button>
      </div>
    </div>
  );
}

// ─── Profile Root ─────────────────────────────────────────────────────────────
export default function Profile({
  onBack,
  onViewFriend,
}: {
  onBack:        () => void;
  onViewFriend:  (f: FriendProfile) => void;
}) {
  const [tab,         setTab]         = useState<Tab>("profile");
  const [username,    setUsername]    = useState(() => localStorage.getItem(NAME_KEY) ?? "Trader");
  const [editName,    setEditName]    = useState(false);
  const [nameInput,   setNameInput]   = useState(username);
  const [showShare,   setShowShare]   = useState(false);
  const [searchQ,     setSearchQ]     = useState("");
  const [friends,     setFriends]     = useState<FriendProfile[]>(() => getFriends());
  const [refData,     setRefData]     = useState<ReferralData>(() => getOrCreateReferral(localStorage.getItem(NAME_KEY) ?? "Trader"));
  const [copiedCode,  setCopiedCode]  = useState(false);
  const [copiedLink,  setCopiedLink]  = useState(false);
  const [simulating,  setSimulating]  = useState(false);

  const begCompleted = loadCompleted(BEG_KEY);
  const proCompleted = loadCompleted(PRO_KEY);
  const streak       = getStreak();
  const stats        = getStats();
  const unlocked     = getUnlocked();
  const totalXP      = getTotalXP();
  const xpLevel      = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const xpProgress   = totalXP % XP_PER_LEVEL;
  const accuracy     = stats.totalAnswers > 0 ? Math.round((stats.correctAnswers / stats.totalAnswers) * 100) : 0;
  const unlockedCount= ACHIEVEMENTS.filter(a => unlocked.has(a.id)).length;

  const sortedAch = [...ACHIEVEMENTS].sort((a, b) => {
    const ra = RARITY_ORDER.indexOf(a.rarity); const rb = RARITY_ORDER.indexOf(b.rarity);
    const ua = unlocked.has(a.id) ? 0 : 1; const ub = unlocked.has(b.id) ? 0 : 1;
    return ua !== ub ? ua - ub : ra - rb;
  });

  const saveName = useCallback(() => {
    const n = nameInput.trim() || "Trader";
    setUsername(n);
    try { localStorage.setItem(NAME_KEY, n); } catch {}
    setEditName(false);
  }, [nameInput]);

  const searchResults = searchCommunity(searchQ);

  const handleToggleFriend = (f: FriendProfile) => {
    if (isFriend(f.id)) { removeFriend(f.id); setFriends(getFriends()); playClick(); }
    else { addFriend(f); setFriends(getFriends()); playUnlock(); }
  };

  const copyReferralCode = () => {
    navigator.clipboard.writeText(refData.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyReferralLink = () => {
    const link = `https://tradolingo.app/join?ref=${refData.code}`;
    navigator.clipboard.writeText(link).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const simulateReferral = () => {
    if (simulating || refData.registeredCount >= 5) return;
    setSimulating(true);
    setTimeout(() => {
      const updated = recordReferralRegistration();
      setRefData(updated);
      setSimulating(false);
      playUnlock();
    }, 1200);
  };

  const tabs: { id: Tab; label: string; Icon: typeof User }[] = [
    { id: "profile",      label: "Profile",  Icon: User       },
    { id: "progress",     label: "Progress", Icon: TrendingUp },
    { id: "achievements", label: "Wins",     Icon: Award      },
    { id: "friends",      label: "Friends",  Icon: Users      },
    { id: "referral",     label: "Refer",    Icon: Gift       },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#040c0a] overflow-x-hidden">
      <Fireflies count={30} />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3 px-4 pt-5 pb-3 max-w-md mx-auto w-full">
        <button onClick={onBack} className="text-white/30 hover:text-white/70 p-1 -ml-1 transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-white font-black text-lg flex-1">My Profile</h1>
        <button onClick={() => setShowShare(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.2)] text-[#4ade80] text-xs font-bold hover:bg-[rgba(74,222,128,0.16)] transition-colors">
          <Share2 className="w-3.5 h-3.5" /> Share
        </button>
      </div>

      {/* Tab bar */}
      <div className="relative z-10 flex max-w-md mx-auto w-full px-4 gap-0.5 mb-2">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl text-[9px] font-bold transition-all ${
              tab === t.id
                ? "bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.25)] text-[#4ade80]"
                : "text-white/25 hover:text-white/45"
            }`}>
            <t.Icon className="w-3.5 h-3.5" strokeWidth={2} />
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ─── Profile Tab ─────────────────────────────────────────────── */}
        {tab === "profile" && (
          <motion.div key="profile" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-4 max-w-md mx-auto w-full pb-12">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#4ade80] to-[#16a34a] flex items-center justify-center shadow-[0_0_30px_rgba(74,222,128,0.35)] text-[#051205] text-2xl font-black select-none">
                  {getInitials(username)}
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-[10px] font-black shadow-[0_0_10px_rgba(74,222,128,0.4)]">
                  {xpLevel}
                </div>
              </div>
              {editName ? (
                <div className="flex items-center gap-2">
                  <input autoFocus value={nameInput} onChange={e => setNameInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditName(false); }}
                    className="bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.25)] rounded-xl px-3 py-1.5 text-white text-base font-black text-center outline-none focus:border-[rgba(74,222,128,0.55)] w-40"
                    maxLength={24} />
                  <button onClick={saveName} className="w-7 h-7 rounded-full bg-[rgba(74,222,128,0.15)] border border-[rgba(74,222,128,0.3)] text-[#4ade80] flex items-center justify-center hover:bg-[rgba(74,222,128,0.25)] transition-colors">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              ) : (
                <button onClick={() => { setNameInput(username); setEditName(true); }} className="flex items-center gap-2 group">
                  <span className="text-white font-black text-xl">{username}</span>
                  <Edit3 className="w-3.5 h-3.5 text-white/25 group-hover:text-white/55 transition-colors" strokeWidth={2} />
                </button>
              )}
              <div className="flex items-center gap-3 text-xs text-white/35 font-medium">
                <span>Level {xpLevel}</span><span>·</span>
                <span className="text-[#4ade80] font-bold">{totalXP} XP Total</span>
              </div>
              <div className="w-full max-w-[260px]">
                <div className="flex justify-between text-[10px] text-white/25 mb-1.5 font-medium">
                  <span>Level {xpLevel}</span>
                  <span>{xpProgress}/{XP_PER_LEVEL} XP to {xpLevel + 1}</span>
                </div>
                <div className="w-full h-2.5 bg-white/[0.07] rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(xpProgress / XP_PER_LEVEL) * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                    className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full" />
                </div>
              </div>
            </div>
            {/* Streak */}
            {streak.current > 0 && (
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[rgba(251,146,60,0.12)] to-[rgba(251,146,60,0.05)] border border-[rgba(251,146,60,0.25)]">
                <div className="w-12 h-12 rounded-xl bg-[rgba(251,146,60,0.15)] flex items-center justify-center shrink-0">
                  <Flame className="w-6 h-6 text-orange-400" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <p className="text-white font-black text-lg leading-none">{streak.current} Day Streak</p>
                  <p className="text-orange-400/70 text-xs mt-0.5">{streak.current >= 7 ? "You're on fire!" : "Keep the streak alive — come back tomorrow!"}</p>
                </div>
                {streak.longest > 1 && <div className="text-right shrink-0"><div className="text-orange-400/50 text-[9px] font-semibold uppercase tracking-widest">Best</div><div className="text-orange-400 font-black text-sm">{streak.longest}</div></div>}
              </div>
            )}
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Beginner Levels", value: `${begCompleted.size}/${BEG_TOTAL}`, color: "text-[#4ade80]",  icon: <Zap   className="w-4 h-4 text-[#4ade80]"   strokeWidth={1.5} /> },
                { label: "Pro Levels",      value: `${proCompleted.size}/${PRO_TOTAL}`, color: "text-[#22d3ee]",  icon: <Trophy className="w-4 h-4 text-[#22d3ee]"  strokeWidth={1.5} /> },
                { label: "Quiz Accuracy",   value: `${accuracy}%`,                     color: "text-amber-400", icon: <Star  className="w-4 h-4 text-amber-400"    strokeWidth={1.5} /> },
                { label: "Achievements",    value: `${unlockedCount}/${ACHIEVEMENTS.length}`, color: "text-purple-400", icon: <Award className="w-4 h-4 text-purple-400" strokeWidth={1.5} /> },
              ].map(s => (
                <div key={s.label} className="glass rounded-2xl p-4 border border-white/[0.06]">
                  <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-white/35 text-[10px] font-semibold uppercase tracking-wider">{s.label}</span></div>
                  <div className={`text-2xl font-black tabular-nums ${s.color}`}>{s.value}</div>
                </div>
              ))}
            </div>
            {/* Social share */}
            <div className="flex flex-col gap-2">
              <p className="text-white/25 text-[10px] font-semibold uppercase tracking-widest text-center">Share Your Progress</p>
              <div className="grid grid-cols-3 gap-2">
                <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`🎯 ${begCompleted.size} Beginner + ${proCompleted.size} Pro levels on Tradolingo! 🔥 #ForexTrading`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#1da1f2]/10 border border-[#1da1f2]/20 text-[#1da1f2] hover:bg-[#1da1f2]/15 transition-colors">
                  <Twitter className="w-5 h-5" strokeWidth={1.5} /><span className="text-[10px] font-bold">Twitter</span>
                </a>
                <a href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent("Learning forex on Tradolingo! #ForexTrading")}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[#1877f2]/10 border border-[#1877f2]/20 text-[#1877f2] hover:bg-[#1877f2]/15 transition-colors">
                  <Facebook className="w-5 h-5" strokeWidth={1.5} /><span className="text-[10px] font-bold">Facebook</span>
                </a>
                <button onClick={() => setShowShare(true)}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-2xl bg-[rgba(228,64,95,0.1)] border border-[rgba(228,64,95,0.2)] text-[#e4405f] hover:bg-[rgba(228,64,95,0.15)] transition-colors">
                  <Instagram className="w-5 h-5" strokeWidth={1.5} /><span className="text-[10px] font-bold">Instagram</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── Progress Tab ─────────────────────────────────────────────── */}
        {tab === "progress" && (
          <motion.div key="progress" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-4 max-w-md mx-auto w-full pb-12">
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.12)]">
              <div className="flex items-center justify-between mb-4">
                <div><p className="text-white font-black text-lg">{totalXP} Total XP</p><p className="text-white/35 text-xs mt-0.5">Level {xpLevel} Trader</p></div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] font-black text-lg shadow-[0_0_20px_rgba(74,222,128,0.35)]">{xpLevel}</div>
              </div>
              <div className="w-full h-3 bg-white/[0.07] rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(xpProgress / XP_PER_LEVEL) * 100}%` }}
                  transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
                  className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full relative">
                  <div className="absolute right-0 top-0 h-full w-4 bg-white/30 rounded-full blur-sm" />
                </motion.div>
              </div>
              <div className="flex justify-between text-[10px] text-white/25 mt-1.5 font-medium">
                <span>{xpProgress} XP</span><span>{XP_PER_LEVEL - xpProgress} XP to Level {xpLevel + 1}</span>
              </div>
            </div>
            {/* Beginner */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.12)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-[rgba(74,222,128,0.12)] flex items-center justify-center"><Zap className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={2} /></div><span className="text-white font-bold text-sm">Beginner Path</span></div>
                <span className="text-[#4ade80] text-xs font-black">{begCompleted.size}/{BEG_TOTAL}</span>
              </div>
              <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-3">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(begCompleted.size / BEG_TOTAL) * 100}%` }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }} className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full" />
              </div>
              <div className="grid grid-cols-11 gap-1">
                {Array.from({ length: BEG_TOTAL }, (_, i) => (
                  <div key={i} className={`h-7 rounded-lg flex items-center justify-center ${begCompleted.has(i) ? "bg-[rgba(74,222,128,0.2)] border border-[rgba(74,222,128,0.4)] text-[#4ade80]" : "bg-white/[0.04] border border-white/[0.06] text-white/20"}`}>
                    {begCompleted.has(i) ? <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} /> : <span className="text-[9px] font-black">{i + 1}</span>}
                  </div>
                ))}
              </div>
            </div>
            {/* Pro */}
            <div className="glass rounded-2xl p-5 border border-[rgba(34,211,238,0.12)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-[rgba(34,211,238,0.10)] flex items-center justify-center"><Trophy className="w-3.5 h-3.5 text-[#22d3ee]" strokeWidth={2} /></div><span className="text-white font-bold text-sm">Pro Mode</span></div>
                <span className="text-[#22d3ee] text-xs font-black">{proCompleted.size}/{PRO_TOTAL}</span>
              </div>
              <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-3">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(proCompleted.size / PRO_TOTAL) * 100}%` }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }} className="h-full bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] rounded-full" />
              </div>
              <div className="grid grid-cols-10 gap-1">
                {Array.from({ length: PRO_TOTAL }, (_, i) => (
                  <div key={i} className={`h-7 rounded-lg flex items-center justify-center ${proCompleted.has(i) ? "bg-[rgba(34,211,238,0.15)] border border-[rgba(34,211,238,0.35)] text-[#22d3ee]" : "bg-white/[0.04] border border-white/[0.06] text-white/20"}`}>
                    {proCompleted.has(i) ? <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} /> : <span className="text-[9px] font-black">{i + 1}</span>}
                  </div>
                ))}
              </div>
            </div>
            {/* Streak */}
            <div className="glass rounded-2xl p-5 border border-[rgba(251,146,60,0.12)]">
              <div className="flex items-center gap-2 mb-4"><div className="w-7 h-7 rounded-lg bg-[rgba(251,146,60,0.12)] flex items-center justify-center"><Flame className="w-3.5 h-3.5 text-orange-400" strokeWidth={2} /></div><span className="text-white font-bold text-sm">Streak Tracker</span></div>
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

        {/* ─── Achievements Tab ─────────────────────────────────────────── */}
        {tab === "achievements" && (
          <motion.div key="achievements" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-4 max-w-md mx-auto w-full pb-12">
            <div className="flex items-center justify-between">
              <div><p className="text-white font-black text-base">{unlockedCount} / {ACHIEVEMENTS.length} Unlocked</p><p className="text-white/35 text-xs mt-0.5">{unlockedCount === 0 ? "Complete your first quiz!" : unlockedCount < 5 ? "You're just warming up!" : "Great collection — keep earning!"}</p></div>
              <div className="w-12 h-12 rounded-xl bg-[rgba(168,85,247,0.12)] border border-[rgba(168,85,247,0.25)] flex items-center justify-center"><Award className="w-6 h-6 text-purple-400" strokeWidth={1.5} /></div>
            </div>
            <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }} transition={{ duration: 0.9, ease: "easeOut" }} className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full" />
            </div>
            {RARITY_ORDER.map(rarity => {
              const group = sortedAch.filter(a => a.rarity === rarity);
              const gUnlocked = group.filter(a => unlocked.has(a.id)).length;
              return (
                <div key={rarity}>
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className={`text-[10px] font-black uppercase tracking-widest ${rarity === "legendary" ? "text-amber-400" : rarity === "epic" ? "text-purple-400" : rarity === "rare" ? "text-blue-400" : "text-white/40"}`}>{RARITY_LABELS[rarity]}</span>
                    <div className="flex-1 h-px bg-white/[0.06]" />
                    <span className="text-white/25 text-[10px] font-semibold">{gUnlocked}/{group.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {group.map(ach => <AchievementCard key={ach.id} ach={ach} unlocked={unlocked.has(ach.id)} />)}
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}

        {/* ─── Friends Tab ─────────────────────────────────────────────── */}
        {tab === "friends" && (
          <motion.div key="friends" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-4 max-w-md mx-auto w-full pb-12">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div><p className="text-white font-black text-base">Find Traders</p><p className="text-white/35 text-xs mt-0.5">{friends.length} friend{friends.length !== 1 ? "s" : ""} added</p></div>
              <div className="w-10 h-10 rounded-xl bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.2)] flex items-center justify-center"><Users className="w-5 h-5 text-[#22d3ee]" strokeWidth={1.5} /></div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" strokeWidth={1.8} />
              <input
                type="text"
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                placeholder="Search by name or code (TRADO-...)"
                className="w-full bg-[rgba(34,211,238,0.04)] border border-[rgba(34,211,238,0.15)] rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/15 focus:outline-none focus:border-[rgba(34,211,238,0.4)] transition-all text-sm"
              />
            </div>

            {/* Search results */}
            {searchQ && (
              <div className="flex flex-col gap-2">
                <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest">Results</p>
                {searchResults.length === 0
                  ? <p className="text-white/30 text-sm text-center py-4">No traders found</p>
                  : searchResults.map(f => (
                    <FriendRow key={f.id} friend={f} isAdded={isFriend(f.id)} onView={() => onViewFriend(f)} onToggle={handleToggleFriend} />
                  ))}
              </div>
            )}

            {/* Your Friends */}
            {friends.length > 0 && !searchQ && (
              <div className="flex flex-col gap-2">
                <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest">Your Friends</p>
                {friends.map(f => (
                  <FriendRow key={f.id} friend={f} isAdded={true} onView={() => onViewFriend(f)} onToggle={handleToggleFriend} />
                ))}
              </div>
            )}

            {/* Community traders suggestion */}
            {!searchQ && (
              <div className="flex flex-col gap-2">
                <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest">Suggested Traders</p>
                {COMMUNITY_TRADERS.slice(0, 5).filter(f => !isFriend(f.id)).map(f => (
                  <FriendRow key={f.id} friend={f} isAdded={false} onView={() => onViewFriend(f)} onToggle={handleToggleFriend} />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ─── Referral Tab ────────────────────────────────────────────── */}
        {tab === "referral" && (
          <motion.div key="referral" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-4 max-w-md mx-auto w-full pb-12">
            {/* Discount status */}
            <motion.div
              className={`p-5 rounded-2xl border ${refData.discountPercent >= 100 ? "bg-gradient-to-br from-[rgba(251,191,36,0.15)] to-[rgba(251,191,36,0.05)] border-[rgba(251,191,36,0.4)] shadow-[0_0_30px_rgba(251,191,36,0.2)]" : "bg-[rgba(74,222,128,0.07)] border-[rgba(74,222,128,0.2)]"}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${refData.discountPercent >= 100 ? "bg-[rgba(251,191,36,0.2)]" : "bg-[rgba(74,222,128,0.12)]"}`}>
                  <Gift className={`w-6 h-6 ${refData.discountPercent >= 100 ? "text-[#fbbf24]" : "text-[#4ade80]"}`} strokeWidth={1.5} />
                </div>
                <div>
                  <p className={`font-black text-base ${refData.discountPercent >= 100 ? "text-[#fbbf24]" : "text-white"}`}>
                    {getDiscountLabel(refData.discountPercent)}
                  </p>
                  <p className="text-white/40 text-xs mt-0.5">
                    {refData.registeredCount} friend{refData.registeredCount !== 1 ? "s" : ""} registered using your code
                  </p>
                </div>
              </div>
              {/* Progress to free */}
              {refData.discountPercent < 100 && (
                <>
                  <div className="flex justify-between text-[10px] text-white/30 mb-1.5 font-medium">
                    <span>{refData.registeredCount} / 5 referrals for FREE access</span>
                    <span>{getReferralsNeededForFree(refData.registeredCount)} more to go</span>
                  </div>
                  <div className="w-full h-3 bg-white/[0.07] rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: `${(refData.registeredCount / 5) * 100}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] relative"
                    >
                      {refData.registeredCount > 0 && <div className="absolute right-0 top-0 h-full w-4 bg-white/30 rounded-full blur-sm" />}
                    </motion.div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {Array.from({ length: 5 }, (_, i) => (
                      <div key={i} className={`flex-1 h-1.5 rounded-full ${i < refData.registeredCount ? "bg-[#4ade80]" : "bg-white/[0.08]"}`} />
                    ))}
                  </div>
                </>
              )}
            </motion.div>

            {/* Referral code */}
            <div className="flex flex-col gap-2">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest">Your Referral Code</p>
              <div className="flex items-center gap-2 p-4 rounded-2xl bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.2)]">
                <div className="flex-1 font-mono text-[#4ade80] text-xl font-black tracking-[0.2em]">
                  {refData.code}
                </div>
                <button onClick={copyReferralCode}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.3)] text-[#4ade80] text-xs font-bold hover:bg-[rgba(74,222,128,0.2)] transition-colors">
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            {/* Share buttons */}
            <div className="flex flex-col gap-2.5">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest">Share Your Code</p>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Join me on Tradolingo — the best gamified forex learning platform! Use my code ${refData.code} to get 10% off Advanced Mode 🎯 #Tradolingo #ForexTrading`)}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1da1f2]/10 border border-[#1da1f2]/25 text-[#1da1f2] font-bold text-sm hover:bg-[#1da1f2]/15 transition-colors">
                <Twitter className="w-4 h-4" strokeWidth={1.5} /> Share on Twitter / X
                <ExternalLink className="w-3.5 h-3.5 ml-auto opacity-50" strokeWidth={1.5} />
              </a>
              <button onClick={copyReferralLink}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.2)] text-[#4ade80] font-bold text-sm hover:bg-[rgba(74,222,128,0.12)] transition-colors">
                {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedLink ? "Link Copied!" : "Copy Referral Link"}
              </button>
            </div>

            {/* How it works */}
            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-4">How It Works</p>
              <div className="flex flex-col gap-3">
                {[
                  { step: "1", text: "Share your code with a friend",                   color: "text-[#4ade80]", bg: "bg-[rgba(74,222,128,0.1)] border-[rgba(74,222,128,0.25)]" },
                  { step: "2", text: "They register using your code",                   color: "text-[#22d3ee]", bg: "bg-[rgba(34,211,238,0.1)] border-[rgba(34,211,238,0.25)]" },
                  { step: "3", text: "Both of you get 10% off Advanced Mode",           color: "text-amber-400", bg: "bg-[rgba(251,191,36,0.1)] border-[rgba(251,191,36,0.25)]" },
                  { step: "★", text: "Refer 5 friends = 100% FREE Advanced Mode forever",color: "text-purple-400",bg: "bg-[rgba(168,85,247,0.1)] border-[rgba(168,85,247,0.25)]" },
                ].map(s => (
                  <div key={s.step} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-black shrink-0 ${s.bg} ${s.color}`}>{s.step}</div>
                    <p className="text-white/55 text-xs leading-snug">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Demo simulation */}
            {refData.registeredCount < 5 && (
              <div className="flex flex-col gap-2">
                <p className="text-white/20 text-[10px] font-semibold uppercase tracking-widest text-center">Demo Only</p>
                <button
                  onClick={simulateReferral}
                  disabled={simulating}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[rgba(168,85,247,0.07)] border border-[rgba(168,85,247,0.2)] text-purple-400 font-bold text-sm hover:bg-[rgba(168,85,247,0.12)] transition-colors disabled:opacity-50"
                >
                  {simulating ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  ) : <Users className="w-4 h-4" />}
                  Simulate Friend Registration (+10% discount)
                </button>
                <p className="text-white/15 text-[10px] text-center">In production, discounts are validated server-side on actual registration</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share modal */}
      <AnimatePresence>
        {showShare && (
          <ShareModal onClose={() => setShowShare(false)} username={username}
            begCompleted={begCompleted.size} proCompleted={proCompleted.size} streak={streak.current} />
        )}
      </AnimatePresence>
    </div>
  );
}
