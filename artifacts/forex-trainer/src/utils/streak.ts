const STREAK_KEY = "tradolingo_streak";

export interface StreakData {
  current:    number;
  longest:    number;
  lastDate:   string;
  totalDays:  number;
}

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

export function getStreak(): StreakData {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return { current: 0, longest: 0, lastDate: "", totalDays: 0 };
    return JSON.parse(raw) as StreakData;
  } catch { return { current: 0, longest: 0, lastDate: "", totalDays: 0 }; }
}

export function recordActivity(): { data: StreakData; isNewDay: boolean; isNewStreak: boolean } {
  const data = getStreak();
  const today = todayStr();

  if (data.lastDate === today) {
    return { data, isNewDay: false, isNewStreak: false };
  }

  const wasYesterday = data.lastDate === yesterdayStr();
  const newCurrent = wasYesterday ? data.current + 1 : 1;
  const isNewStreak = newCurrent > data.longest;

  const updated: StreakData = {
    current:   newCurrent,
    longest:   Math.max(data.longest, newCurrent),
    lastDate:  today,
    totalDays: data.totalDays + 1,
  };

  try { localStorage.setItem(STREAK_KEY, JSON.stringify(updated)); } catch (_) {}
  return { data: updated, isNewDay: true, isNewStreak };
}

export function isStreakAlive(): boolean {
  const { lastDate } = getStreak();
  return lastDate === todayStr() || lastDate === yesterdayStr();
}
