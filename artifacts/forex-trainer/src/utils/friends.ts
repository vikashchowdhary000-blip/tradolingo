const FRIENDS_KEY = "tradolingo_friends";

export interface FriendProfile {
  id:              string;
  name:            string;
  code:            string;
  xp:              number;
  level:           number;
  accuracy:        number;
  streak:          number;
  begCompleted:    number;
  proCompleted:    number;
  avatarColor:     string;
  online:          boolean;
  country:         string;
  joinedDaysAgo:   number;
  totalQuestions:  number;
}

export const COMMUNITY_TRADERS: FriendProfile[] = [
  { id: "c01", name: "Alex Chen",       code: "TRADO-ALEX01", xp: 3420, level: 34, accuracy: 89, streak: 18, begCompleted: 11, proCompleted: 7,  avatarColor: "#22d3ee", online: true,  country: "🇨🇳", joinedDaysAgo: 42, totalQuestions: 312 },
  { id: "c02", name: "Maria Santos",    code: "TRADO-MSAN02", xp: 2890, level: 28, accuracy: 82, streak:  9, begCompleted: 10, proCompleted: 5,  avatarColor: "#e879f9", online: true,  country: "🇧🇷", joinedDaysAgo: 35, totalQuestions: 267 },
  { id: "c03", name: "James Okafor",    code: "TRADO-JOK003", xp: 4100, level: 41, accuracy: 91, streak: 24, begCompleted: 11, proCompleted: 9,  avatarColor: "#f59e0b", online: false, country: "🇳🇬", joinedDaysAgo: 60, totalQuestions: 401 },
  { id: "c04", name: "Priya Nair",      code: "TRADO-PNAI04", xp: 1980, level: 19, accuracy: 77, streak:  4, begCompleted:  7, proCompleted: 2,  avatarColor: "#fb7185", online: true,  country: "🇮🇳", joinedDaysAgo: 21, totalQuestions: 183 },
  { id: "c05", name: "Liam Murphy",     code: "TRADO-LMU005", xp: 3750, level: 37, accuracy: 85, streak: 12, begCompleted: 11, proCompleted: 8,  avatarColor: "#34d399", online: false, country: "🇮🇪", joinedDaysAgo: 55, totalQuestions: 350 },
  { id: "c06", name: "Yuki Tanaka",     code: "TRADO-YTAN06", xp: 5200, level: 52, accuracy: 94, streak: 31, begCompleted: 11, proCompleted: 10, avatarColor: "#a78bfa", online: true,  country: "🇯🇵", joinedDaysAgo: 90, totalQuestions: 518 },
  { id: "c07", name: "Omar Al-Rashid",  code: "TRADO-OMAR07", xp: 2340, level: 23, accuracy: 80, streak:  6, begCompleted:  9, proCompleted: 3,  avatarColor: "#fbbf24", online: true,  country: "🇦🇪", joinedDaysAgo: 28, totalQuestions: 219 },
  { id: "c08", name: "Sofia Petrov",    code: "TRADO-SPET08", xp: 1650, level: 16, accuracy: 73, streak:  2, begCompleted:  6, proCompleted: 1,  avatarColor: "#60a5fa", online: false, country: "🇷🇺", joinedDaysAgo: 14, totalQuestions: 155 },
  { id: "c09", name: "Carlos Rivera",   code: "TRADO-CRIV09", xp: 3100, level: 31, accuracy: 86, streak: 15, begCompleted: 11, proCompleted: 6,  avatarColor: "#f97316", online: true,  country: "🇲🇽", joinedDaysAgo: 47, totalQuestions: 288 },
  { id: "c10", name: "Aisha Kamara",    code: "TRADO-AKAM10", xp: 4800, level: 48, accuracy: 92, streak: 27, begCompleted: 11, proCompleted: 9,  avatarColor: "#10b981", online: true,  country: "🇬🇭", joinedDaysAgo: 72, totalQuestions: 462 },
  { id: "c11", name: "David Park",      code: "TRADO-DPAR11", xp: 2100, level: 21, accuracy: 79, streak:  7, begCompleted:  8, proCompleted: 3,  avatarColor: "#6366f1", online: false, country: "🇰🇷", joinedDaysAgo: 30, totalQuestions: 197 },
  { id: "c12", name: "Emma Williams",   code: "TRADO-EWIL12", xp: 1420, level: 14, accuracy: 71, streak:  1, begCompleted:  5, proCompleted: 0,  avatarColor: "#d946ef", online: false, country: "🇬🇧", joinedDaysAgo: 10, totalQuestions: 134 },
];

export function getFriends(): FriendProfile[] {
  try {
    const raw = localStorage.getItem(FRIENDS_KEY);
    return raw ? JSON.parse(raw) as FriendProfile[] : [];
  } catch { return []; }
}

export function addFriend(friend: FriendProfile): boolean {
  const friends = getFriends();
  if (friends.find(f => f.id === friend.id)) return false;
  friends.push(friend);
  try { localStorage.setItem(FRIENDS_KEY, JSON.stringify(friends)); } catch {}
  return true;
}

export function removeFriend(id: string): void {
  const friends = getFriends().filter(f => f.id !== id);
  try { localStorage.setItem(FRIENDS_KEY, JSON.stringify(friends)); } catch {}
}

export function isFriend(id: string): boolean {
  return getFriends().some(f => f.id === id);
}

export function searchCommunity(query: string): FriendProfile[] {
  if (!query.trim()) return COMMUNITY_TRADERS.slice(0, 6);
  const q = query.toLowerCase();
  return COMMUNITY_TRADERS.filter(f =>
    f.name.toLowerCase().includes(q) ||
    f.code.toLowerCase().includes(q) ||
    f.country.includes(q)
  );
}

export function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "T";
}
