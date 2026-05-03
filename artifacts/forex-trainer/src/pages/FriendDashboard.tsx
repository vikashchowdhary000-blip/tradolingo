import React from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft, Zap, Flame, Trophy, Star, CheckCircle2, Swords,
  TrendingUp, Target, UserMinus, UserPlus
} from "lucide-react";
import { Fireflies, Button } from "../components/shared";
import { type FriendProfile, getInitials, addFriend, removeFriend, isFriend } from "../utils/friends";

const BEG_TOTAL = 11;
const PRO_TOTAL = 10;
const XP_PER_LEVEL = 100;

export default function FriendDashboard({
  friend,
  onBack,
  onChallenge,
  onBattle,
}: {
  friend:      FriendProfile;
  onBack:      () => void;
  onChallenge: (friend: FriendProfile) => void;
  onBattle:    (friend: FriendProfile) => void;
}) {
  const [isFrd, setIsFrd] = React.useState(() => isFriend(friend.id));
  const xpLevel = Math.floor(friend.xp / XP_PER_LEVEL) + 1;
  const xpProgress = friend.xp % XP_PER_LEVEL;

  const toggleFriend = () => {
    if (isFrd) { removeFriend(friend.id); setIsFrd(false); }
    else { addFriend(friend); setIsFrd(true); }
  };

  return (
    <div className="min-h-screen bg-[#040c0a] relative overflow-x-hidden">
      <Fireflies count={25} />

      <div className="relative z-10 flex flex-col gap-5 px-4 py-6 max-w-md mx-auto pb-12">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-white font-black text-lg flex-1">Trader Profile</h1>
          <button
            onClick={toggleFriend}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              isFrd
                ? "bg-[rgba(248,113,113,0.1)] border border-[rgba(248,113,113,0.25)] text-[#f87171] hover:bg-[rgba(248,113,113,0.16)]"
                : "bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.25)] text-[#4ade80] hover:bg-[rgba(74,222,128,0.16)]"
            }`}
          >
            {isFrd
              ? <><UserMinus className="w-3.5 h-3.5" />Remove</>
              : <><UserPlus className="w-3.5 h-3.5" />Add Friend</>}
          </button>
        </div>

        {/* Avatar + Name */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-3 py-4"
        >
          <div className="relative">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-black shadow-[0_0_30px_rgba(0,0,0,0.5)]"
              style={{ backgroundColor: friend.avatarColor + "30", border: `3px solid ${friend.avatarColor}80` }}
            >
              <span style={{ color: friend.avatarColor }}>{getInitials(friend.name)}</span>
            </div>
            <div
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-white font-black text-[10px] shadow-lg"
              style={{ backgroundColor: friend.avatarColor }}
            >
              {xpLevel}
            </div>
          </div>

          <div className="text-center">
            <div className="flex items-center gap-2 justify-center">
              <span className="text-white font-black text-xl">{friend.name}</span>
              <span className="text-lg">{friend.country}</span>
            </div>
            <div className="flex items-center gap-2 justify-center mt-1">
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: friend.online ? "#4ade80" : "#6b7280" }}
              />
              <span className="text-white/40 text-xs">{friend.online ? "Online now" : "Offline"}</span>
              <span className="text-white/20 text-xs">·</span>
              <span className="text-white/40 text-xs">Joined {friend.joinedDaysAgo}d ago</span>
            </div>
          </div>

          {/* XP bar */}
          <div className="w-full max-w-[260px]">
            <div className="flex justify-between text-[10px] text-white/25 mb-1.5 font-medium">
              <span>Level {xpLevel}</span>
              <span>{friend.xp} XP total</span>
            </div>
            <div className="w-full h-2.5 bg-white/[0.07] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(xpProgress / XP_PER_LEVEL) * 100}%` }}
                transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
                className="h-full rounded-full"
                style={{ backgroundColor: friend.avatarColor }}
              />
            </div>
          </div>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Total XP",        value: `${friend.xp.toLocaleString()}`,    color: "text-[#4ade80]",  icon: <Zap       className="w-4 h-4 text-[#4ade80]"   strokeWidth={1.5} /> },
            { label: "Quiz Accuracy",   value: `${friend.accuracy}%`,              color: "text-amber-400", icon: <Target    className="w-4 h-4 text-amber-400"    strokeWidth={1.5} /> },
            { label: "Day Streak",      value: `${friend.streak}`,                 color: "text-orange-400",icon: <Flame     className="w-4 h-4 text-orange-400"   strokeWidth={1.5} /> },
            { label: "Questions Ans.",  value: `${friend.totalQuestions}`,         color: "text-[#22d3ee]", icon: <Star      className="w-4 h-4 text-[#22d3ee]"    strokeWidth={1.5} /> },
          ].map(s => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass rounded-2xl p-4 border border-white/[0.06]"
            >
              <div className="flex items-center gap-2 mb-2">{s.icon}<span className="text-white/30 text-[10px] font-semibold uppercase tracking-wider">{s.label}</span></div>
              <div className={`text-2xl font-black tabular-nums ${s.color}`}>{s.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Level progress */}
        <div className="glass rounded-2xl p-5 border border-[rgba(74,222,128,0.1)]">
          <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest mb-4">Level Progress</p>
          {/* Beginner */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/55 text-xs font-bold">Beginner Path</span>
              <span className="text-[#4ade80] text-xs font-black">{friend.begCompleted}/{BEG_TOTAL}</span>
            </div>
            <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(friend.begCompleted / BEG_TOTAL) * 100}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                className="h-full bg-gradient-to-r from-[#4ade80] to-[#22c55e] rounded-full"
              />
            </div>
            <div className="grid grid-cols-11 gap-1">
              {Array.from({ length: BEG_TOTAL }, (_, i) => (
                <div key={i} className={`h-6 rounded-md flex items-center justify-center ${i < friend.begCompleted ? "bg-[rgba(74,222,128,0.2)] border border-[rgba(74,222,128,0.4)]" : "bg-white/[0.04] border border-white/[0.06]"}`}>
                  {i < friend.begCompleted && <CheckCircle2 className="w-3 h-3 text-[#4ade80]" strokeWidth={2.5} />}
                </div>
              ))}
            </div>
          </div>
          {/* Pro */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-white/55 text-xs font-bold">Pro Mode</span>
              <span className="text-[#22d3ee] text-xs font-black">{friend.proCompleted}/{PRO_TOTAL}</span>
            </div>
            <div className="w-full h-2 bg-white/[0.07] rounded-full overflow-hidden mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(friend.proCompleted / PRO_TOTAL) * 100}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                className="h-full bg-gradient-to-r from-[#22d3ee] to-[#0ea5e9] rounded-full"
              />
            </div>
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: PRO_TOTAL }, (_, i) => (
                <div key={i} className={`h-6 rounded-md flex items-center justify-center ${i < friend.proCompleted ? "bg-[rgba(34,211,238,0.15)] border border-[rgba(34,211,238,0.35)]" : "bg-white/[0.04] border border-white/[0.06]"}`}>
                  {i < friend.proCompleted && <CheckCircle2 className="w-3 h-3 text-[#22d3ee]" strokeWidth={2.5} />}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2.5">
          <Button variant="primary" size="lg" className="w-full" onClick={() => onChallenge(friend)}>
            <Swords className="w-5 h-5 mr-2" strokeWidth={1.8} />
            Challenge to Quiz Battle
          </Button>
          <Button variant="danger" size="lg" className="w-full" onClick={() => onBattle(friend)}>
            <TrendingUp className="w-5 h-5 mr-2" strokeWidth={1.8} />
            Start Trading Battle
          </Button>
        </div>
      </div>
    </div>
  );
}
