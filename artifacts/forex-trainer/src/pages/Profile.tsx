import React, { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, TrendingUp, Award, Flame, Zap, CheckCircle2, Lock,
  Share2, Copy, ChevronLeft, Star, Trophy, Edit3, Check,
  Instagram, Twitter, Settings, Users, UserPlus, UserMinus,
  ShieldOff, ShieldCheck, LogOut, Eye, EyeOff, Gift, ChevronRight, X, Globe, Bell, BellOff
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
  searchCommunity, getInitials as getFriendInitials, type FriendProfile
} from "../utils/friends";
import {
  LEAGUES, getLeague, getLeagueProgress, isPrivate, setPrivacy,
  getAvatarConfig, saveAvatarConfig, AVATAR_GRADIENTS, AVATAR_ICONS,
  getFollowing, follow, unfollow, isFollowing,
  blockUser, unblockUser, isBlocked, getBlocked, getTopicProgress,
  type AvatarConfig
} from "../utils/social";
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
function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "T";
}

type Tab      = "dashboard" | "social" | "progress" | "achievements" | "settings";
type SocialSub= "following" | "followers" | "blocked";

const rarityGlow: Record<Rarity, string> = {
  legendary: "shadow-[0_0_20px_rgba(251,191,36,0.4)]",
  epic:      "shadow-[0_0_16px_rgba(168,85,247,0.3)]",
  rare:      "shadow-[0_0_12px_rgba(59,130,246,0.3)]",
  common:    "",
};

// ─── Avatar display ───────────────────────────────────────────────────────────
function Avatar({ cfg, name, size = 80 }: { cfg: AvatarConfig; name: string; size?: number }) {
  const sz = `${size}px`;
  return (
    <div
      className="rounded-full flex items-center justify-center font-black select-none shrink-0"
      style={{
        width: sz, height: sz, fontSize: cfg.icon ? `${size * 0.42}px` : `${size * 0.28}px`,
        background: `linear-gradient(135deg, ${cfg.gradientFrom}, ${cfg.gradientTo})`,
        boxShadow: `0 0 ${size * 0.5}px ${cfg.gradientFrom}40`,
      }}
    >
      {cfg.icon ? cfg.icon : <span style={{ color: "rgba(0,0,0,0.6)" }}>{getInitials(name)}</span>}
    </div>
  );
}

// ─── Achievement Card ─────────────────────────────────────────────────────────
function AchievementCard({ ach, unlocked }: { ach: Achievement; unlocked: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative rounded-2xl p-4 flex flex-col items-center gap-2 text-center border ${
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

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
function ConfirmDialog({ title, desc, confirmLabel, onConfirm, onCancel }: {
  title: string; desc: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-6">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm bg-[#0a1a0f] border border-white/[0.1] rounded-3xl p-6 flex flex-col gap-4">
        <h3 className="text-white font-black text-lg">{title}</h3>
        <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border border-white/10 text-white/50 hover:text-white/70 text-sm font-bold transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-[rgba(248,113,113,0.15)] border border-[rgba(248,113,113,0.35)] text-[#f87171] font-bold text-sm hover:bg-[rgba(248,113,113,0.25)] transition-colors">{confirmLabel}</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Share Modal ──────────────────────────────────────────────────────────────
function ShareModal({ onClose, username, begCompleted, proCompleted, streak }: {
  onClose: () => void; username: string; begCompleted: number; proCompleted: number; streak: number;
}) {
  const [copied, setCopied] = useState(false);
  const shareText = `🎯 I'm crushing forex trading on Tradolingo!\n\n📚 ${begCompleted} Beginner levels\n🏛️ ${proCompleted} Pro levels\n🔥 ${streak}-day streak\n\nJoin me: #Tradolingo #ForexTrading`;
  const twitterUrl  = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(shareText)}`;
  const copy = () => { navigator.clipboard.writeText(shareText).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm px-4 pb-6" onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-[#0a1a0f] border border-[rgba(74,222,128,0.2)] rounded-3xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-black text-lg">Share Progress</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white/60"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex flex-col gap-2">
          <a href={twitterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1da1f2]/10 border border-[#1da1f2]/25 text-[#1da1f2] font-bold text-sm hover:bg-[#1da1f2]/15 transition-colors">
            <Twitter className="w-4 h-4" /> Share on Twitter / X
          </a>
          <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#1877f2]/10 border border-[#1877f2]/25 text-[#1877f2] font-bold text-sm hover:bg-[#1877f2]/15 transition-colors">
            <Share2 className="w-4 h-4" /> Share on Facebook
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

// ─── Social Row ───────────────────────────────────────────────────────────────
function SocialRow({ friend, onView, onFollowToggle, onBlock }: {
  friend: FriendProfile; onView: () => void; onFollowToggle: () => void; onBlock: () => void;
}) {
  const following = isFollowing(friend.id);
  const blocked   = isBlocked(friend.id);
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
      <div className="relative shrink-0 cursor-pointer" onClick={onView}>
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black"
          style={{ backgroundColor: friend.avatarColor + "25", border: `2px solid ${friend.avatarColor}60` }}>
          <span style={{ color: friend.avatarColor }}>{getFriendInitials(friend.name)}</span>
        </div>
        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#040c0a] ${friend.online ? "bg-[#4ade80]" : "bg-white/20"}`} />
      </div>
      <div className="flex-1 min-w-0 cursor-pointer" onClick={onView}>
        <div className="flex items-center gap-1.5">
          <span className="text-white font-bold text-sm truncate">{friend.name}</span>
          <span>{friend.country}</span>
        </div>
        <div className="text-white/35 text-[10px]">Lv {Math.floor(friend.xp / 100) + 1} · {friend.accuracy}% acc</div>
      </div>
      <div className="flex items-center gap-1.5">
        {!blocked && (
          <button onClick={onFollowToggle}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
              following
                ? "bg-white/[0.05] border border-white/[0.1] text-white/45 hover:border-red-400/30 hover:text-red-400"
                : "bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.25)] text-[#4ade80] hover:bg-[rgba(74,222,128,0.18)]"
            }`}>
            {following ? "Unfollow" : <><UserPlus className="w-3 h-3" />Follow</>}
          </button>
        )}
        <button onClick={onBlock}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
            blocked
              ? "bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.2)] text-[#4ade80]"
              : "bg-white/[0.04] border border-white/[0.08] text-white/25 hover:text-red-400 hover:border-red-400/25"
          }`}>
          {blocked ? <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} /> : <ShieldOff className="w-3.5 h-3.5" strokeWidth={2} />}
        </button>
      </div>
    </div>
  );
}

// ─── Main Profile Component ───────────────────────────────────────────────────
export default function Profile({
  onBack, onViewFriend, onLogout,
}: {
  onBack:       () => void;
  onViewFriend: (f: FriendProfile) => void;
  onLogout:     () => void;
}) {
  const [tab,          setTab]          = useState<Tab>("dashboard");
  const [socialSub,    setSocialSub]    = useState<SocialSub>("following");
  const [username,     setUsername]     = useState(() => localStorage.getItem(NAME_KEY) ?? "Trader");
  const [editName,     setEditName]     = useState(false);
  const [nameInput,    setNameInput]    = useState(username);
  const [showShare,    setShowShare]    = useState(false);
  const [showLogout,   setShowLogout]   = useState(false);
  const [avatarCfg,    setAvatarCfg]    = useState<AvatarConfig>(getAvatarConfig);
  const [privacyOn,    setPrivacyOn]    = useState(isPrivate);
  const [notifOn,      setNotifOn]      = useState(true);
  const [refData,      setRefData]      = useState<ReferralData>(() => getOrCreateReferral(localStorage.getItem(NAME_KEY) ?? "Trader"));
  const [copiedCode,   setCopiedCode]   = useState(false);
  const [simulating,   setSimulating]   = useState(false);
  const [, forceUpdate] = useState(0);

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
  const league       = getLeague(totalXP);
  const leagueProgress = getLeagueProgress(totalXP);
  const topics       = getTopicProgress(begCompleted);
  const friends      = getFriends();

  // Simulated followers based on XP (community traders who follow you)
  const simulatedFollowers = COMMUNITY_TRADERS.filter((_, i) => {
    const threshold = [500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000, 8000][i] ?? 9999;
    return totalXP >= threshold / 10;
  }).slice(0, Math.min(Math.floor(totalXP / 200) + 1, COMMUNITY_TRADERS.length));

  const following = COMMUNITY_TRADERS.filter(f => isFollowing(f.id));
  const blocked   = COMMUNITY_TRADERS.filter(f => isBlocked(f.id));

  const sortedAch = [...ACHIEVEMENTS].sort((a, b) => {
    const ra = RARITY_ORDER.indexOf(a.rarity); const rb = RARITY_ORDER.indexOf(b.rarity);
    const ua = unlocked.has(a.id) ? 0 : 1; const ub = unlocked.has(b.id) ? 0 : 1;
    return ua !== ub ? ua - ub : ra - rb;
  });

  const saveName = useCallback(() => {
    const n = nameInput.trim() || "Trader";
    setUsername(n); try { localStorage.setItem(NAME_KEY, n); } catch {}
    setEditName(false);
  }, [nameInput]);

  const handleAvatarChange = (patch: Partial<AvatarConfig>) => {
    const next = { ...avatarCfg, ...patch };
    setAvatarCfg(next); saveAvatarConfig(next);
  };

  const handlePrivacyToggle = () => {
    const next = !privacyOn; setPrivacyOn(next); setPrivacy(next);
  };

  const copyRefCode = () => {
    navigator.clipboard.writeText(refData.code).catch(() => {}); setCopiedCode(true); setTimeout(() => setCopiedCode(false), 2000);
  };

  const tabs: { id: Tab; label: string; Icon: typeof User }[] = [
    { id: "dashboard",    label: "Home",     Icon: User       },
    { id: "social",       label: "Social",   Icon: Users      },
    { id: "progress",     label: "Progress", Icon: TrendingUp },
    { id: "achievements", label: "Wins",     Icon: Award      },
    { id: "settings",     label: "Settings", Icon: Settings   },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#040c0a] overflow-x-hidden">
      <Fireflies count={25} />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3 px-4 pt-5 pb-2 max-w-md mx-auto w-full">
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
      <div className="relative z-10 flex max-w-md mx-auto w-full px-4 gap-0.5 mb-1">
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

        {/* ─── DASHBOARD ─────────────────────────────────────────────── */}
        {tab === "dashboard" && (
          <motion.div key="dashboard" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-3 max-w-md mx-auto w-full pb-12">

            {/* Avatar + identity */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <div className="relative cursor-pointer" onClick={() => setTab("settings")}>
                <Avatar cfg={avatarCfg} name={username} size={72} />
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#040c0a] border border-[rgba(74,222,128,0.3)] flex items-center justify-center">
                  <Edit3 className="w-3 h-3 text-[#4ade80]/60" strokeWidth={2} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                {editName ? (
                  <div className="flex items-center gap-2 mb-1">
                    <input autoFocus value={nameInput} onChange={e => setNameInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") saveName(); if (e.key === "Escape") setEditName(false); }}
                      className="flex-1 bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.25)] rounded-xl px-3 py-1.5 text-white text-sm font-black outline-none w-28"
                      maxLength={24} />
                    <button onClick={saveName} className="w-7 h-7 rounded-full bg-[rgba(74,222,128,0.15)] border border-[rgba(74,222,128,0.3)] text-[#4ade80] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => { setNameInput(username); setEditName(true); }} className="flex items-center gap-2 mb-1 group">
                    <span className="text-white font-black text-lg">{username}</span>
                    <Edit3 className="w-3 h-3 text-white/20 group-hover:text-white/50 transition-colors" />
                  </button>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* League badge */}
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-black"
                    style={{ backgroundColor: league.color + "18", border: `1px solid ${league.color}40`, color: league.color }}>
                    {league.emoji} {league.name}
                  </div>
                  {/* Privacy */}
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold ${
                    privacyOn ? "bg-white/[0.05] border border-white/[0.1] text-white/30" : "bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.2)] text-[#4ade80]/60"
                  }`}>
                    {privacyOn ? <EyeOff className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                    {privacyOn ? "Private" : "Public"}
                  </div>
                </div>
                <div className="text-white/30 text-[10px] mt-1 font-medium">{league.rank} · Level {xpLevel}</div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { val: `${totalXP}`, label: "XP",      color: "#4ade80"  },
                { val: `${streak.current}🔥`, label: "Streak",  color: "#fb923c"  },
                { val: `${accuracy}%`, label: "Accuracy", color: "#fbbf24"  },
                { val: `${friends.length}`, label: "Friends",  color: "#22d3ee"  },
              ].map(s => (
                <div key={s.label} className="flex flex-col items-center py-3 rounded-2xl bg-white/[0.03] border border-white/[0.05]">
                  <div className="text-base font-black" style={{ color: s.color }}>{s.val}</div>
                  <div className="text-white/30 text-[9px] font-semibold mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            {/* League progress */}
            <div className="p-4 rounded-2xl border" style={{ backgroundColor: league.color + "0a", borderColor: league.color + "30" }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{league.emoji}</span>
                  <div>
                    <p className="font-black text-sm" style={{ color: league.color }}>{league.name} League</p>
                    <p className="text-white/35 text-[10px] font-medium">{league.rank}</p>
                  </div>
                </div>
                {leagueProgress.next && (
                  <div className="text-right">
                    <p className="text-white/25 text-[10px]">Next: {leagueProgress.next.emoji} {leagueProgress.next.name}</p>
                    <p className="text-white/35 text-[10px] font-bold">{leagueProgress.xpNeeded} XP needed</p>
                  </div>
                )}
              </div>
              <div className="w-full h-2.5 bg-white/[0.07] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${leagueProgress.pct}%` }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${league.color}aa, ${league.color})` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-white/25 mt-1 font-medium">
                <span>{leagueProgress.xpIntoLeague} XP into {league.name}</span>
                <span>{leagueProgress.pct}%</span>
              </div>
            </div>

            {/* Topics mastery — Duolingo-style */}
            <div className="glass rounded-2xl p-4 border border-[rgba(74,222,128,0.1)]">
              <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest mb-3">Topics You're Mastering</p>
              <div className="flex flex-col gap-3">
                {topics.map(t => (
                  <div key={t.label}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{t.emoji}</span>
                        <span className="text-white/60 text-xs font-semibold">{t.label}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {t.total > 0 && <span className="text-[10px] font-black" style={{ color: t.color }}>{t.completed}/{t.total}</span>}
                        {t.pct === 100 && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: t.color }} strokeWidth={2.5} />}
                      </div>
                    </div>
                    {t.total > 0 ? (
                      <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${t.pct}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: t.color }}
                        />
                      </div>
                    ) : (
                      <div className="w-full h-2 bg-white/[0.04] rounded-full flex items-center">
                        <span className="text-white/20 text-[9px] ml-2">Coming soon</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Followers quick stats */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: simulatedFollowers.length, label: "Followers", onClick: () => { setTab("social"); setSocialSub("followers"); } },
                { val: following.length,          label: "Following", onClick: () => { setTab("social"); setSocialSub("following"); } },
                { val: friends.length,            label: "Friends",   onClick: () => { setTab("social"); setSocialSub("following"); } },
              ].map(s => (
                <button key={s.label} onClick={s.onClick}
                  className="flex flex-col items-center py-3 rounded-2xl bg-[rgba(34,211,238,0.05)] border border-[rgba(34,211,238,0.12)] hover:border-[rgba(34,211,238,0.3)] transition-colors">
                  <div className="text-xl font-black text-[#22d3ee]">{s.val}</div>
                  <div className="text-white/30 text-[10px] font-semibold mt-0.5">{s.label}</div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ─── SOCIAL ────────────────────────────────────────────────── */}
        {tab === "social" && (
          <motion.div key="social" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-3 max-w-md mx-auto w-full pb-12">
            {/* Sub tabs */}
            <div className="flex gap-1 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              {(["following", "followers", "blocked"] as SocialSub[]).map(s => (
                <button key={s} onClick={() => setSocialSub(s)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                    socialSub === s ? "bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.25)] text-[#4ade80]" : "text-white/30 hover:text-white/55"
                  }`}>
                  {s} {s === "following" ? `(${following.length})` : s === "followers" ? `(${simulatedFollowers.length})` : `(${blocked.length})`}
                </button>
              ))}
            </div>

            {/* Following */}
            {socialSub === "following" && (
              <div className="flex flex-col gap-2">
                {following.length === 0 ? (
                  <div className="text-center py-10 flex flex-col items-center gap-2">
                    <Users className="w-10 h-10 text-white/10" strokeWidth={1} />
                    <p className="text-white/25 text-sm">You're not following anyone yet.</p>
                    <p className="text-white/15 text-xs">Go to Progress → Friends to discover traders.</p>
                  </div>
                ) : following.map(f => (
                  <SocialRow key={f.id} friend={f}
                    onView={() => onViewFriend(f)}
                    onFollowToggle={() => { unfollow(f.id); forceUpdate(n => n + 1); playClick(); }}
                    onBlock={() => { blockUser(f.id); forceUpdate(n => n + 1); playClick(); }}
                  />
                ))}
                {/* Suggestions */}
                {COMMUNITY_TRADERS.filter(f => !isFollowing(f.id) && !isBlocked(f.id)).slice(0, 4).length > 0 && (
                  <div className="mt-2">
                    <p className="text-white/25 text-[10px] font-semibold uppercase tracking-widest mb-2">Suggested for you</p>
                    {COMMUNITY_TRADERS.filter(f => !isFollowing(f.id) && !isBlocked(f.id)).slice(0, 4).map(f => (
                      <div key={f.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-2">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0"
                          style={{ backgroundColor: f.avatarColor + "25", border: `2px solid ${f.avatarColor}60` }}>
                          <span style={{ color: f.avatarColor }}>{getFriendInitials(f.name)}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-white text-sm font-bold truncate">{f.name} {f.country}</div>
                          <div className="text-white/30 text-[10px]">Lv {Math.floor(f.xp / 100) + 1} · {f.accuracy}% acc</div>
                        </div>
                        <button onClick={() => { follow(f.id); forceUpdate(n => n + 1); playUnlock(); }}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.25)] text-[#4ade80] hover:bg-[rgba(74,222,128,0.18)] transition-colors">
                          <UserPlus className="w-3 h-3" /> Follow
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Followers */}
            {socialSub === "followers" && (
              <div className="flex flex-col gap-2">
                {simulatedFollowers.length === 0 ? (
                  <div className="text-center py-10 flex flex-col items-center gap-2">
                    <Users className="w-10 h-10 text-white/10" strokeWidth={1} />
                    <p className="text-white/25 text-sm">No followers yet.</p>
                    <p className="text-white/15 text-xs">Earn more XP to attract community traders.</p>
                  </div>
                ) : simulatedFollowers.map(f => (
                  <div key={f.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black"
                        style={{ backgroundColor: f.avatarColor + "25", border: `2px solid ${f.avatarColor}60` }}>
                        <span style={{ color: f.avatarColor }}>{getFriendInitials(f.name)}</span>
                      </div>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#040c0a] ${f.online ? "bg-[#4ade80]" : "bg-white/20"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-bold text-sm truncate">{f.name} {f.country}</div>
                      <div className="text-white/35 text-[10px]">Lv {Math.floor(f.xp / 100) + 1} · {f.xp.toLocaleString()} XP</div>
                    </div>
                    <button onClick={() => onViewFriend(f)}
                      className="w-8 h-8 rounded-xl bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.18)] flex items-center justify-center text-[#4ade80] hover:bg-[rgba(74,222,128,0.15)] transition-colors">
                      <ChevronRight className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                ))}
                {totalXP < 200 && (
                  <div className="mt-2 p-3 rounded-2xl bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.15)] text-center">
                    <p className="text-white/40 text-xs">Earn more XP to grow your followers!</p>
                    <p className="text-[#4ade80] text-xs font-bold mt-0.5">Every level completed builds your reputation.</p>
                  </div>
                )}
              </div>
            )}

            {/* Blocked */}
            {socialSub === "blocked" && (
              <div className="flex flex-col gap-2">
                {blocked.length === 0 ? (
                  <div className="text-center py-10 flex flex-col items-center gap-2">
                    <ShieldCheck className="w-10 h-10 text-white/10" strokeWidth={1} />
                    <p className="text-white/25 text-sm">No blocked users.</p>
                  </div>
                ) : blocked.map(f => (
                  <div key={f.id} className="flex items-center gap-3 p-3 rounded-2xl bg-[rgba(248,113,113,0.05)] border border-[rgba(248,113,113,0.15)]">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black opacity-40"
                      style={{ backgroundColor: f.avatarColor + "15", border: `2px solid ${f.avatarColor}30` }}>
                      <span style={{ color: f.avatarColor }}>{getFriendInitials(f.name)}</span>
                    </div>
                    <div className="flex-1 min-w-0 opacity-40">
                      <div className="text-white font-bold text-sm truncate">{f.name}</div>
                    </div>
                    <button onClick={() => { unblockUser(f.id); forceUpdate(n => n + 1); playClick(); }}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.2)] text-[#4ade80] hover:bg-[rgba(74,222,128,0.18)] transition-colors">
                      <ShieldCheck className="w-3.5 h-3.5" /> Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ─── PROGRESS ──────────────────────────────────────────────── */}
        {tab === "progress" && (
          <motion.div key="progress" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-3 max-w-md mx-auto w-full pb-12">
            {/* XP Level */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.12)]">
              <div className="flex items-center justify-between mb-3">
                <div><p className="text-white font-black text-lg">{totalXP} Total XP</p><p className="text-white/35 text-xs mt-0.5">Level {xpLevel} · {league.rank}</p></div>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-[#051205] font-black text-lg shadow-[0_0_20px_rgba(74,222,128,0.35)]"
                  style={{ background: `linear-gradient(135deg, ${avatarCfg.gradientFrom}, ${avatarCfg.gradientTo})` }}>{xpLevel}</div>
              </div>
              <div className="w-full h-3 bg-white/[0.07] rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(xpProgress / XP_PER_LEVEL) * 100}%` }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full" />
              </div>
              <div className="flex justify-between text-[10px] text-white/25 mt-1.5 font-medium">
                <span>{xpProgress} XP</span><span>{XP_PER_LEVEL - xpProgress} to Level {xpLevel + 1}</span>
              </div>
            </div>
            {/* Beginner */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.12)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2"><div className="w-7 h-7 rounded-lg bg-[rgba(74,222,128,0.12)] flex items-center justify-center"><Zap className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={2} /></div><span className="text-white font-bold text-sm">Beginner Path</span></div>
                <span className="text-[#4ade80] text-xs font-black">{begCompleted.size}/{BEG_TOTAL}</span>
              </div>
              <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-3">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(begCompleted.size / BEG_TOTAL) * 100}%` }} transition={{ duration: 0.8, ease: "easeOut" }} className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full" />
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
                <motion.div initial={{ width: 0 }} animate={{ width: `${(proCompleted.size / PRO_TOTAL) * 100}%` }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }} className="h-full bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] rounded-full" />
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
            <div className="glass rounded-2xl p-4 border border-[rgba(251,146,60,0.12)]">
              <div className="flex items-center gap-2 mb-3"><div className="w-7 h-7 rounded-lg bg-[rgba(251,146,60,0.12)] flex items-center justify-center"><Flame className="w-3.5 h-3.5 text-orange-400" strokeWidth={2} /></div><span className="text-white font-bold text-sm">Streak Tracker</span></div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Current", val: `${streak.current}d`,      color: "text-orange-400" },
                  { label: "Longest", val: `${streak.longest}d`,      color: "text-amber-400"  },
                  { label: "Days Active", val: `${streak.totalDays}`, color: "text-white"      },
                  { label: "Status",  val: streak.current > 0 ? "Active 🔥" : "Inactive", color: streak.current > 0 ? "text-[#4ade80]" : "text-white/35" },
                ].map(s => <div key={s.label}><span className="text-white/30 text-[10px] font-semibold uppercase tracking-wider block">{s.label}</span><span className={`font-black text-base ${s.color}`}>{s.val}</span></div>)}
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── ACHIEVEMENTS ──────────────────────────────────────────── */}
        {tab === "achievements" && (
          <motion.div key="achievements" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-4 px-4 py-3 max-w-md mx-auto w-full pb-12">
            <div className="flex items-center justify-between">
              <div><p className="text-white font-black text-base">{unlockedCount} / {ACHIEVEMENTS.length} Unlocked</p><p className="text-white/35 text-xs mt-0.5">{unlockedCount === 0 ? "Complete your first quiz!" : unlockedCount < 5 ? "Keep going!" : "Great collection!"}</p></div>
              <div className="w-12 h-12 rounded-xl bg-[rgba(168,85,247,0.12)] border border-[rgba(168,85,247,0.25)] flex items-center justify-center"><Award className="w-6 h-6 text-purple-400" strokeWidth={1.5} /></div>
            </div>
            <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }} transition={{ duration: 0.9 }} className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full" />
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

        {/* ─── SETTINGS ──────────────────────────────────────────────── */}
        {tab === "settings" && (
          <motion.div key="settings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-3 max-w-md mx-auto w-full pb-12">

            {/* Avatar Customizer */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.1)]">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-4">Customize Avatar</p>
              {/* Preview */}
              <div className="flex justify-center mb-4">
                <Avatar cfg={avatarCfg} name={username} size={80} />
              </div>
              {/* Gradient colors */}
              <p className="text-white/25 text-[10px] font-semibold mb-2">Color</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {AVATAR_GRADIENTS.map(g => (
                  <button key={g.label} onClick={() => handleAvatarChange({ gradientFrom: g.from, gradientTo: g.to })}
                    className={`w-8 h-8 rounded-full transition-all ${avatarCfg.gradientFrom === g.from ? "ring-2 ring-white/60 ring-offset-2 ring-offset-[#040c0a] scale-110" : "hover:scale-105"}`}
                    style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                    title={g.label}
                  />
                ))}
              </div>
              {/* Emoji icons */}
              <p className="text-white/25 text-[10px] font-semibold mb-2">Icon</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => handleAvatarChange({ icon: "" })}
                  className={`w-10 h-10 rounded-xl text-sm border flex items-center justify-center transition-all ${!avatarCfg.icon ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.4)]" : "bg-white/[0.04] border-white/[0.08] hover:border-white/20"}`}>
                  <span className="text-white/50 text-[10px] font-bold">ABC</span>
                </button>
                {AVATAR_ICONS.map(icon => (
                  <button key={icon} onClick={() => handleAvatarChange({ icon })}
                    className={`w-10 h-10 rounded-xl text-xl border flex items-center justify-center transition-all ${avatarCfg.icon === icon ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.4)]" : "bg-white/[0.04] border-white/[0.08] hover:border-white/20"}`}>
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Privacy */}
            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-4">Privacy Settings</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {privacyOn ? <EyeOff className="w-5 h-5 text-white/40" strokeWidth={1.5} /> : <Globe className="w-5 h-5 text-[#4ade80]" strokeWidth={1.5} />}
                  <div>
                    <p className="text-white font-bold text-sm">{privacyOn ? "Private Account" : "Public Account"}</p>
                    <p className="text-white/35 text-[10px] mt-0.5">{privacyOn ? "Only friends see your profile & stats" : "Anyone can view your profile and progress"}</p>
                  </div>
                </div>
                <button onClick={handlePrivacyToggle}
                  className={`w-12 h-6 rounded-full transition-all relative ${privacyOn ? "bg-white/[0.1]" : "bg-[rgba(74,222,128,0.3)]"}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full transition-all ${privacyOn ? "left-1 bg-white/40" : "left-7 bg-[#4ade80]"}`} />
                </button>
              </div>
            </div>

            {/* Notifications */}
            <div className="glass rounded-2xl p-5 border border-white/[0.06]">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-4">Notifications</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {notifOn ? <Bell className="w-5 h-5 text-[#4ade80]" strokeWidth={1.5} /> : <BellOff className="w-5 h-5 text-white/40" strokeWidth={1.5} />}
                  <div>
                    <p className="text-white font-bold text-sm">Streak Reminders</p>
                    <p className="text-white/35 text-[10px] mt-0.5">Daily reminder to maintain your streak</p>
                  </div>
                </div>
                <button onClick={() => setNotifOn(v => !v)}
                  className={`w-12 h-6 rounded-full transition-all relative ${!notifOn ? "bg-white/[0.1]" : "bg-[rgba(74,222,128,0.3)]"}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full transition-all ${!notifOn ? "left-1 bg-white/40" : "left-7 bg-[#4ade80]"}`} />
                </button>
              </div>
            </div>

            {/* Referral code */}
            <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.1)]">
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-3">Referral Program</p>
              <div className="flex items-center gap-2 p-3 rounded-xl bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.2)] mb-3">
                <span className="flex-1 font-mono text-[#4ade80] font-black tracking-[0.18em] text-sm">{refData.code}</span>
                <button onClick={copyRefCode} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.3)] text-[#4ade80] text-xs font-bold hover:bg-[rgba(74,222,128,0.2)] transition-colors">
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copiedCode ? "Copied!" : "Copy"}
                </button>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/40">{refData.registeredCount} referrals registered</span>
                <span className="font-bold" style={{ color: refData.discountPercent >= 100 ? "#fbbf24" : "#4ade80" }}>
                  {getDiscountLabel(refData.discountPercent)}
                </span>
              </div>
              {refData.discountPercent < 100 && (
                <div className="mt-2 w-full h-1.5 bg-white/[0.07] rounded-full overflow-hidden">
                  <div className="h-full bg-[#4ade80] rounded-full" style={{ width: `${(refData.registeredCount / 5) * 100}%` }} />
                </div>
              )}
              {refData.registeredCount < 5 && (
                <button onClick={() => { if (simulating) return; setSimulating(true); setTimeout(() => { const u = recordReferralRegistration(); setRefData(u); setSimulating(false); playUnlock(); }, 1200); }}
                  disabled={simulating}
                  className="mt-3 w-full py-2 rounded-xl bg-[rgba(168,85,247,0.07)] border border-[rgba(168,85,247,0.2)] text-purple-400 text-xs font-bold hover:bg-[rgba(168,85,247,0.12)] transition-colors disabled:opacity-50">
                  {simulating ? "Simulating..." : "Simulate Friend Registration (Demo)"}
                </button>
              )}
            </div>

            {/* Buy Me a Coffee */}
            <div className="glass rounded-2xl p-5 border border-[rgba(251,191,36,0.18)] bg-gradient-to-br from-[rgba(251,191,36,0.07)] to-[rgba(251,146,60,0.04)]">
              <p className="text-[#fbbf24]/60 text-[10px] font-semibold uppercase tracking-widest mb-3">Support Tradolingo</p>
              <div className="flex items-center gap-4 mb-4">
                <motion.div
                  animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
                  className="text-4xl shrink-0"
                >☕</motion.div>
                <div>
                  <p className="text-white font-bold text-sm leading-snug">Buy me a coffee</p>
                  <p className="text-white/40 text-[11px] mt-1 leading-snug">Tradolingo is 100% free. If it's helped you understand trading, a coffee keeps the servers running and new features coming.</p>
                </div>
              </div>
              <a
                href="https://buymeacoffee.com/tradolingo"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 w-full py-3 rounded-xl font-bold text-sm transition-all active:scale-[0.98]"
                style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)", color: "#1a0a00", boxShadow: "0 0 20px rgba(251,191,36,0.3)" }}
              >
                <span className="text-lg">☕</span>
                Buy me a coffee
                <span className="text-[11px] font-semibold opacity-70 ml-1">buymeacoffee.com</span>
              </a>
              <p className="text-white/20 text-[10px] text-center mt-2">Opens in a new tab · No account needed</p>
            </div>

            {/* Danger zone */}
            <div className="glass rounded-2xl p-5 border border-[rgba(248,113,113,0.15)]">
              <p className="text-[#f87171]/60 text-[10px] font-semibold uppercase tracking-widest mb-4">Account</p>
              <button onClick={() => setShowLogout(true)}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-[rgba(248,113,113,0.07)] border border-[rgba(248,113,113,0.2)] text-[#f87171] font-bold text-sm hover:bg-[rgba(248,113,113,0.12)] transition-colors">
                <LogOut className="w-4 h-4" strokeWidth={2} />
                Log Out
                <span className="text-white/20 text-xs font-normal ml-auto">Progress stays saved</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share modal */}
      <AnimatePresence>
        {showShare && (
          <ShareModal onClose={() => setShowShare(false)} username={username}
            begCompleted={begCompleted.size} proCompleted={proCompleted.size} streak={streak.current} />
        )}
        {showLogout && (
          <ConfirmDialog
            title="Log Out?"
            desc="Your progress, XP, and achievements are all saved locally. You can sign back in any time."
            confirmLabel="Log Out"
            onConfirm={() => { setShowLogout(false); onLogout(); }}
            onCancel={() => setShowLogout(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
