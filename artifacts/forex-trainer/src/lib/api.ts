// ─── TradeTrainer API Client ──────────────────────────────────────────────────
// Talks to the Express API server at /api — no env vars needed (same origin proxy).

const BASE = "/api";

export interface UserProfile {
  id: number;
  email: string;
  xp: number;
  streak: number;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// Login / register — upserts the user by email, returns their profile
export async function loginUser(email: string): Promise<UserProfile> {
  const data = await request<{ user: UserProfile }>("/users", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return data.user;
}

// Save a quiz answer and receive the updated XP + streak
export async function submitAnswer(opts: {
  userId: number;
  questionId: string;
  selectedAnswer: number;
  correct: boolean;
}): Promise<{ xp: number; streak: number }> {
  const data = await request<{ user: { id: number; xp: number; streak: number } }>("/answers", {
    method: "POST",
    body: JSON.stringify({
      user_id: opts.userId,
      question_id: opts.questionId,
      selected_answer: opts.selectedAnswer,
      correct: opts.correct,
    }),
  });
  return { xp: data.user.xp, streak: data.user.streak };
}

// Fetch a user profile by id
export async function getUser(userId: number): Promise<UserProfile> {
  const data = await request<{ user: UserProfile }>(`/users/${userId}`);
  return data.user;
}
