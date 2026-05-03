const KEY = "tradolingo_referral";

export interface ReferralData {
  code:              string;
  registeredCount:   number;
  discountPercent:   number;
  pendingEmails:     string[];
  referredBy?:       string;
}

function makeCode(name: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let h = 0;
  const seed = (name + "TRADO" + Date.now().toString().slice(-8)).toUpperCase();
  for (const c of seed) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return "TRADO-" + Array.from({ length: 6 }, (_, i) =>
    chars[Math.abs((h >> (i * 3)) ^ (h >>> (i * 5 + 1))) % chars.length]
  ).join("");
}

export function getOrCreateReferral(username = "Trader"): ReferralData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as ReferralData;
  } catch {}
  const data: ReferralData = {
    code:            makeCode(username),
    registeredCount: 0,
    discountPercent: 0,
    pendingEmails:   [],
  };
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  return data;
}

export function recordReferralRegistration(): ReferralData {
  const data = getOrCreateReferral();
  const next: ReferralData = {
    ...data,
    registeredCount: data.registeredCount + 1,
  };
  next.discountPercent = Math.min(next.registeredCount * 10, 100);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function setReferredBy(code: string): void {
  const data = getOrCreateReferral();
  if (!data.referredBy) {
    try { localStorage.setItem(KEY, JSON.stringify({ ...data, referredBy: code })); } catch {}
  }
}

export function getDiscountLabel(pct: number): string {
  if (pct >= 100) return "FREE — Advanced Mode Unlocked!";
  if (pct > 0)    return `${pct}% off Advanced Mode`;
  return "No discount yet — start referring!";
}

export function getReferralsNeededForFree(registeredCount: number): number {
  return Math.max(0, 5 - registeredCount);
}
