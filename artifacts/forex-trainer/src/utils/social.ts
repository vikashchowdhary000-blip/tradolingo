// ─── Social System ─────────────────────────────────────────────────────────────

const FOLLOWING_KEY = "tradolingo_following";
const BLOCKED_KEY   = "tradolingo_blocked";
const PRIVACY_KEY   = "tradolingo_privacy";
const AVATAR_KEY    = "tradolingo_avatar";

// ─── Leagues ──────────────────────────────────────────────────────────────────

export interface League {
  name:  string;
  xpMin: number;
  xpMax: number;
  emoji: string;
  color: string;
  glow:  string;
  rank:  string;
}

export const LEAGUES: League[] = [
  { name: "Bronze",   xpMin: 0,    xpMax: 499,      emoji: "🥉", color: "#cd7f32", glow: "rgba(205,127,50,0.35)",   rank: "Rookie Trader"          },
  { name: "Silver",   xpMin: 500,  xpMax: 1499,     emoji: "🥈", color: "#c0c0c0", glow: "rgba(192,192,192,0.35)",  rank: "Trainee Analyst"        },
  { name: "Gold",     xpMin: 1500, xpMax: 2999,     emoji: "🥇", color: "#ffd700", glow: "rgba(255,215,0,0.35)",    rank: "Senior Analyst"         },
  { name: "Platinum", xpMin: 3000, xpMax: 5999,     emoji: "💎", color: "#b9f2ff", glow: "rgba(185,242,255,0.35)",  rank: "Institutional Strategist"},
  { name: "Diamond",  xpMin: 6000, xpMax: Infinity, emoji: "👑", color: "#fbbf24", glow: "rgba(251,191,36,0.45)",   rank: "Master Trader"          },
];

export function getLeague(xp: number): League {
  for (let i = LEAGUES.length - 1; i >= 0; i--) {
    if (xp >= LEAGUES[i].xpMin) return LEAGUES[i];
  }
  return LEAGUES[0];
}

export function getLeagueProgress(xp: number): { pct: number; xpIntoLeague: number; xpNeeded: number; next: League | null } {
  const current = getLeague(xp);
  const idx = LEAGUES.indexOf(current);
  const next = idx < LEAGUES.length - 1 ? LEAGUES[idx + 1] : null;
  if (!next) return { pct: 100, xpIntoLeague: xp - current.xpMin, xpNeeded: 0, next: null };
  const range = current.xpMax - current.xpMin;
  const into  = xp - current.xpMin;
  return { pct: Math.round((into / range) * 100), xpIntoLeague: into, xpNeeded: current.xpMax - xp + 1, next };
}

// ─── Following / Followers ────────────────────────────────────────────────────

export function getFollowing(): string[] {
  try { return JSON.parse(localStorage.getItem(FOLLOWING_KEY) ?? "[]"); } catch { return []; }
}
export function isFollowing(id: string): boolean { return getFollowing().includes(id); }
export function follow(id: string): void {
  const list = getFollowing();
  if (!list.includes(id)) { list.push(id); localStorage.setItem(FOLLOWING_KEY, JSON.stringify(list)); }
}
export function unfollow(id: string): void {
  localStorage.setItem(FOLLOWING_KEY, JSON.stringify(getFollowing().filter(x => x !== id)));
}

// ─── Blocked ──────────────────────────────────────────────────────────────────

export function getBlocked(): string[] {
  try { return JSON.parse(localStorage.getItem(BLOCKED_KEY) ?? "[]"); } catch { return []; }
}
export function isBlocked(id: string): boolean { return getBlocked().includes(id); }
export function blockUser(id: string): void {
  unfollow(id);
  const list = getBlocked();
  if (!list.includes(id)) { list.push(id); localStorage.setItem(BLOCKED_KEY, JSON.stringify(list)); }
}
export function unblockUser(id: string): void {
  localStorage.setItem(BLOCKED_KEY, JSON.stringify(getBlocked().filter(x => x !== id)));
}

// ─── Privacy ──────────────────────────────────────────────────────────────────

export function isPrivate(): boolean {
  return localStorage.getItem(PRIVACY_KEY) === "true";
}
export function setPrivacy(priv: boolean): void {
  localStorage.setItem(PRIVACY_KEY, String(priv));
}

// ─── Avatar Config ────────────────────────────────────────────────────────────

export interface AvatarConfig {
  gradientFrom: string;
  gradientTo:   string;
  icon:         string;
}

export const AVATAR_GRADIENTS: { from: string; to: string; label: string }[] = [
  { from: "#4ade80", to: "#16a34a", label: "Forest"   },
  { from: "#22d3ee", to: "#0284c7", label: "Ocean"    },
  { from: "#a78bfa", to: "#7c3aed", label: "Violet"   },
  { from: "#f87171", to: "#dc2626", label: "Crimson"  },
  { from: "#fbbf24", to: "#d97706", label: "Gold"     },
  { from: "#fb923c", to: "#ea580c", label: "Ember"    },
  { from: "#e879f9", to: "#a21caf", label: "Orchid"   },
  { from: "#34d399", to: "#059669", label: "Jade"     },
  { from: "#60a5fa", to: "#2563eb", label: "Sapphire" },
  { from: "#f472b6", to: "#be185d", label: "Rose"     },
];

export const AVATAR_ICONS = ["📈","💹","🏦","⚡","🎯","🔥","💎","🦁","🚀","🧠"];

export function getAvatarConfig(): AvatarConfig {
  try {
    const raw = localStorage.getItem(AVATAR_KEY);
    if (raw) return JSON.parse(raw) as AvatarConfig;
  } catch {}
  return { gradientFrom: "#4ade80", gradientTo: "#16a34a", icon: "" };
}

export function saveAvatarConfig(cfg: AvatarConfig): void {
  try { localStorage.setItem(AVATAR_KEY, JSON.stringify(cfg)); } catch {}
}

// ─── Topic Mastery (Duolingo-style language progress) ─────────────────────────

export interface TopicProgress {
  label:     string;
  emoji:     string;
  color:     string;
  levels:    number[];
  completed: number;
  total:     number;
  pct:       number;
}

export function getTopicProgress(completedLevels: Set<number>): TopicProgress[] {
  const topics = [
    { label: "Forex Foundations",    emoji: "🌐", color: "#4ade80", levels: [0, 1, 2]     },
    { label: "Price Action & Charts",emoji: "📊", color: "#22d3ee", levels: [3, 4, 5]     },
    { label: "Technical Analysis",   emoji: "📐", color: "#a78bfa", levels: [6, 7, 8]     },
    { label: "Risk & Strategy",      emoji: "⚖️", color: "#fbbf24", levels: [9, 10]        },
    { label: "Smart Money Concepts", emoji: "🏦", color: "#f87171", levels: [] as number[] },
  ];
  return topics.map(t => {
    const done = t.levels.filter(l => completedLevels.has(l)).length;
    const total = t.levels.length || 1;
    return { ...t, completed: done, total, pct: Math.round((done / total) * 100) };
  });
}
