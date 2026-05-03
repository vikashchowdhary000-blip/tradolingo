const KEY = "tradolingo_achievements";
const STATS_KEY = "tradolingo_stats";

export type Rarity = "common" | "rare" | "epic" | "legendary";

export interface Achievement {
  id:          string;
  title:       string;
  description: string;
  rarity:      Rarity;
  color:       string;
  bgColor:     string;
  borderColor: string;
  icon:        string;
}

export interface UserStats {
  totalAnswers:       number;
  correctAnswers:     number;
  beginnerCompleted:  number;
  proCompleted:       number;
  perfectScores:      number;
  longestStreak:      number;
  tradesSimulated:    number;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_answer",
    title: "First Steps",
    description: "Answer your first quiz question",
    rarity: "common",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    icon: "⭐",
  },
  {
    id: "first_level",
    title: "Level Up",
    description: "Complete your first Beginner level",
    rarity: "common",
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: "🎯",
  },
  {
    id: "three_levels",
    title: "Quick Learner",
    description: "Complete 3 Beginner levels",
    rarity: "common",
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: "📚",
  },
  {
    id: "halfway",
    title: "Halfway Hero",
    description: "Complete 5 Beginner levels",
    rarity: "rare",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    icon: "🔵",
  },
  {
    id: "beginner_master",
    title: "Foundation Master",
    description: "Complete all 11 Beginner levels",
    rarity: "epic",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    icon: "👑",
  },
  {
    id: "first_pro",
    title: "Going Pro",
    description: "Complete your first Pro scenario",
    rarity: "rare",
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/30",
    icon: "🏛️",
  },
  {
    id: "five_pro",
    title: "Smart Money",
    description: "Complete 5 Pro Mode levels",
    rarity: "epic",
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/30",
    icon: "💎",
  },
  {
    id: "all_pro",
    title: "Institutional Trader",
    description: "Complete all 10 Pro Mode levels",
    rarity: "legendary",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    icon: "🏆",
  },
  {
    id: "streak_3",
    title: "On Fire",
    description: "Reach a 3-day learning streak",
    rarity: "common",
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
    icon: "🔥",
  },
  {
    id: "streak_7",
    title: "Dedicated",
    description: "Reach a 7-day learning streak",
    rarity: "rare",
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/30",
    icon: "⚡",
  },
  {
    id: "perfect_score",
    title: "Perfect Score",
    description: "Get 100% accuracy on any quiz",
    rarity: "rare",
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/30",
    icon: "✨",
  },
  {
    id: "fifty_answers",
    title: "Knowledge Seeker",
    description: "Answer 50 quiz questions",
    rarity: "common",
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: "📖",
  },
  {
    id: "centurion",
    title: "Centurion",
    description: "Answer 100 quiz questions",
    rarity: "epic",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    icon: "💯",
  },
  {
    id: "first_trade",
    title: "Sim Trader",
    description: "Execute your first simulated trade",
    rarity: "common",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    icon: "📈",
  },
];

export const RARITY_ORDER: Rarity[] = ["legendary", "epic", "rare", "common"];
export const RARITY_LABELS: Record<Rarity, string> = {
  legendary: "Legendary",
  epic:      "Epic",
  rare:      "Rare",
  common:    "Common",
};

export function getUnlocked(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch { return new Set(); }
}

export function unlockAchievement(id: string): boolean {
  const current = getUnlocked();
  if (current.has(id)) return false;
  current.add(id);
  try { localStorage.setItem(KEY, JSON.stringify(Array.from(current))); } catch (_) {}
  return true;
}

export function getStats(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { totalAnswers: 0, correctAnswers: 0, beginnerCompleted: 0, proCompleted: 0, perfectScores: 0, longestStreak: 0, tradesSimulated: 0 };
    return JSON.parse(raw) as UserStats;
  } catch { return { totalAnswers: 0, correctAnswers: 0, beginnerCompleted: 0, proCompleted: 0, perfectScores: 0, longestStreak: 0, tradesSimulated: 0 }; }
}

export function updateStats(patch: Partial<UserStats>): UserStats {
  const current = getStats();
  const updated = { ...current, ...patch };
  try { localStorage.setItem(STATS_KEY, JSON.stringify(updated)); } catch (_) {}
  return updated;
}

export function incrementStats(key: keyof UserStats, by = 1): UserStats {
  const current = getStats();
  const updated = { ...current, [key]: (current[key] ?? 0) + by };
  try { localStorage.setItem(STATS_KEY, JSON.stringify(updated)); } catch (_) {}
  return updated;
}

export function checkAndUnlock(stats: UserStats, streak: number): string[] {
  const unlocked = getUnlocked();
  const newlyUnlocked: string[] = [];

  const checks: [string, boolean][] = [
    ["first_answer",    stats.totalAnswers >= 1],
    ["first_level",     stats.beginnerCompleted >= 1],
    ["three_levels",    stats.beginnerCompleted >= 3],
    ["halfway",         stats.beginnerCompleted >= 5],
    ["beginner_master", stats.beginnerCompleted >= 11],
    ["first_pro",       stats.proCompleted >= 1],
    ["five_pro",        stats.proCompleted >= 5],
    ["all_pro",         stats.proCompleted >= 10],
    ["streak_3",        streak >= 3],
    ["streak_7",        streak >= 7],
    ["perfect_score",   stats.perfectScores >= 1],
    ["fifty_answers",   stats.totalAnswers >= 50],
    ["centurion",       stats.totalAnswers >= 100],
    ["first_trade",     stats.tradesSimulated >= 1],
  ];

  for (const [id, met] of checks) {
    if (met && !unlocked.has(id)) {
      if (unlockAchievement(id)) newlyUnlocked.push(id);
    }
  }

  return newlyUnlocked;
}
