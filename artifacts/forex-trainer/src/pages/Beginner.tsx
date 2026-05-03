import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Lock, Flame, Zap, Award, BookOpen, Mic, Unlock,
  Star, AlertCircle, Trophy, Heart as HeartIcon
} from "lucide-react";
import { Heart, CandleChart, ProgressBar, FeedbackBox, XPBar, Button, Fireflies } from "../components/shared";
import LevelStory from "../components/LevelStory";
import { LEVELS } from "../data/questions";
import { LESSONS } from "../data/lessons";
import LessonPage from "./LessonPage";
import {
  playCorrect, playWrong, playLevelComplete, playClick,
  playXPGain, playStreak, playUnlock, playHeartLost
} from "../utils/sounds";
import { submitAnswer } from "../lib/api";
import { recordActivity } from "../utils/streak";
import { incrementStats, checkAndUnlock, getStats } from "../utils/achievements";
import { getStreak } from "../utils/streak";

const MAX_HEARTS          = 5;
const QUESTIONS_PER_LEVEL = 8;
const XP_PER_CORRECT      = 10;
const XP_PER_LEVEL        = 100;
const STORAGE_KEY         = "tradolingo_completed_levels";

// Migrate old key if needed
(function migrateStorage() {
  try {
    const OLD_KEY = "tradetrainer_completed_levels";
    const old = localStorage.getItem(OLD_KEY);
    if (old && !localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, old);
    }
  } catch (_) {}
})();

type FeedbackState = { chosen: number; correct: boolean } | null;
type SubScreen = "level-list" | "story-intro" | "lesson" | "quiz" | "level-complete" | "story-outro" | "game-over";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function loadCompleted(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch { return new Set(); }
}

function saveCompleted(s: Set<number>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(s)));
}

const ENCOURAGEMENTS_CORRECT = [
  "Excellent!", "Great work!", "You're on fire!", "Nailed it!",
  "That's right!", "Smart thinking!", "Keep going!", "Brilliant!",
];
const ENCOURAGEMENTS_WRONG = [
  "Not quite — learn and push on!", "Keep going, you've got this!",
  "That's how we learn!", "Review and try again!", "Every mistake is a lesson!",
];

// ─── Level List (Path Map) ────────────────────────────────────────────────────

function LevelList({
  onSelect, onBack, xp, xpLevel, completed,
}: {
  onSelect:  (id: number) => void;
  onBack:    () => void;
  xp:        number;
  xpLevel:   number;
  completed: Set<number>;
}) {
  const streak = getStreak();

  const nodePositions = [
    { id: 0,  x: "50%", y: 60   },
    { id: 1,  x: "20%", y: 160  },
    { id: 2,  x: "80%", y: 260  },
    { id: 3,  x: "20%", y: 360  },
    { id: 4,  x: "80%", y: 460  },
    { id: 5,  x: "50%", y: 560  },
    { id: 6,  x: "20%", y: 660  },
    { id: 7,  x: "80%", y: 760  },
    { id: 8,  x: "20%", y: 860  },
    { id: 9,  x: "80%", y: 960  },
    { id: 10, x: "50%", y: 1060 },
  ];
  const mapHeight = 1140;

  const isUnlocked = (id: number) => id === 0 || completed.has(id - 1);

  const totalXPEarned = Array.from(completed).reduce((sum, id) => {
    const lesson = LESSONS.find(l => l.levelId === id);
    return sum + (lesson?.xpReward ?? XP_PER_CORRECT);
  }, 0);

  return (
    <div className="flex flex-col min-h-screen bg-[#040c0a] overflow-x-hidden relative">
      <Fireflies />
      <div className="flex flex-col max-w-md mx-auto w-full px-4 py-6 gap-5 relative z-10 flex-1">

        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-white/30 hover:text-white/70 p-1 -ml-1 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <XPBar xp={xp % XP_PER_LEVEL} maxXp={XP_PER_LEVEL} level={xpLevel} />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {streak.current > 0 && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[rgba(251,146,60,0.12)] border border-[rgba(251,146,60,0.25)]">
                <Flame className="w-3.5 h-3.5 text-orange-400" strokeWidth={2} />
                <span className="text-orange-400 font-black text-xs">{streak.current}</span>
              </div>
            )}
            <div className="text-right">
              <div className="text-[#4ade80] font-bold text-sm flex items-center gap-1 justify-end">
                <Zap className="w-3.5 h-3.5" strokeWidth={2} />{totalXPEarned} XP
              </div>
              <div className="text-white/30 text-[10px] mt-0.5">{completed.size}/{LEVELS.length} done</div>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center py-3">
          <h2 className="text-2xl font-black text-white text-glow-accent">Beginner Path</h2>
          <p className="text-white/40 text-sm mt-1">Build your trading foundation — one level at a time</p>
        </div>

        {/* Streak motivator */}
        {streak.current >= 2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(251,146,60,0.08)] border border-[rgba(251,146,60,0.2)]"
          >
            <Flame className="w-5 h-5 text-orange-400 shrink-0" strokeWidth={1.5} />
            <p className="text-orange-400/80 text-xs font-semibold">
              {streak.current >= 7
                ? `${streak.current}-day streak — you're absolutely unstoppable! 🔥`
                : streak.current >= 3
                  ? `${streak.current}-day streak — you're building real momentum!`
                  : `${streak.current}-day streak — come back tomorrow to keep it alive!`}
            </p>
          </motion.div>
        )}

        {/* Info banner */}
        <div className="flex gap-3 p-3 rounded-xl bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.15)]">
          <div className="w-8 h-8 rounded-lg bg-[rgba(74,222,128,0.10)] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-[#4ade80]" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#4ade80]">11 Foundation Levels · {MAX_HEARTS} Hearts Each</p>
            <p className="text-xs text-white/40 mt-0.5 leading-relaxed">Lesson → Quiz → XP. Lose all hearts and the level resets — protect them!</p>
          </div>
        </div>

        {/* Map */}
        <div className="relative w-full max-w-[320px] mx-auto mt-4" style={{ height: mapHeight }}>
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" viewBox={`0 0 320 ${mapHeight}`}>
            {nodePositions.slice(0, -1).map((node, i) => {
              const next = nodePositions[i + 1];
              const x0   = node.x === "50%" ? 160 : node.x === "20%" ? 64 : 256;
              const x1   = next.x === "50%"  ? 160 : next.x === "20%"  ? 64 : 256;
              const y0   = node.y + 32;
              const y1   = next.y - 32;
              const midY = (y0 + y1) / 2;
              const done = completed.has(i);
              return (
                <path
                  key={`path-${i}`}
                  d={`M ${x0},${y0} C ${x0},${midY} ${x1},${midY} ${x1},${y1}`}
                  fill="none"
                  stroke={done ? "#4ade80" : "#1a3a1a"}
                  strokeWidth="4"
                  strokeDasharray={done ? "none" : "8 8"}
                  opacity={done ? 0.6 : 0.4}
                />
              );
            })}
          </svg>

          {nodePositions.map((pos, i) => {
            const level    = LEVELS[i];
            if (!level) return null;
            const unlocked = isUnlocked(level.id);
            const done     = completed.has(level.id);
            const lesson   = LESSONS.find(l => l.levelId === level.id);

            return (
              <div
                key={level.id}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group ${unlocked ? "cursor-pointer" : "cursor-not-allowed"}`}
                style={{ left: pos.x, top: pos.y }}
                onClick={() => { if (unlocked) onSelect(level.id); else playClick(); }}
              >
                <motion.div
                  whileTap={unlocked ? { scale: 0.92 } : {}}
                  className={`w-16 h-16 rounded-full flex items-center justify-center relative transition-all duration-300 ${
                    done
                      ? "bg-[#0D2A0D] border-2 border-[#4ade80] shadow-[0_0_20px_rgba(74,222,128,0.4)]"
                      : unlocked
                        ? "bg-[#0D1F0D] border-2 border-[rgba(74,222,128,0.4)] group-hover:border-[rgba(74,222,128,0.8)] group-hover:shadow-[0_0_20px_rgba(74,222,128,0.3)]"
                        : "bg-[#0a0f0a] border-2 border-white/10 opacity-50"
                  }`}
                >
                  {done
                    ? <CheckCircle2 className="w-7 h-7 text-[#4ade80]" strokeWidth={2} />
                    : unlocked
                      ? <span className="text-white font-black text-xl">{level.id}</span>
                      : <Lock className="w-5 h-5 text-white/25" strokeWidth={2} />}
                </motion.div>

                <div className="absolute top-16 mt-2 w-36 text-center pointer-events-none">
                  <div className={`text-xs font-bold ${done ? "text-[#4ade80]" : unlocked ? "text-white" : "text-white/25"}`}>
                    {level.title}
                  </div>
                  <div className={`text-[10px] leading-snug mt-0.5 ${done ? "text-[#4ade80]/60" : unlocked ? "text-white/40" : "text-white/20"}`}>
                    {level.subtitle}
                  </div>
                  {done
                    ? <div className="text-[9px] text-[#4ade80]/50 mt-0.5 flex items-center gap-0.5 justify-center"><CheckCircle2 className="w-2.5 h-2.5" strokeWidth={2.5} /> +{lesson?.xpReward ?? XP_PER_CORRECT} XP</div>
                    : unlocked
                      ? <div className="text-[9px] text-[#4ade80]/40 mt-0.5 flex items-center gap-0.5 justify-center"><Zap className="w-2.5 h-2.5" strokeWidth={2.5} /> {lesson?.xpReward ?? XP_PER_CORRECT} XP</div>
                      : null}
                </div>
              </div>
            );
          })}

          <div className="absolute left-1/2 transform -translate-x-1/2 -top-12 text-center">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[rgba(74,222,128,0.2)] to-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.4)] flex items-center justify-center mx-auto shadow-[0_0_16px_rgba(74,222,128,0.35)]">
              <Star className="w-5 h-5 text-[#4ade80]" strokeWidth={1.5} />
            </div>
            <div className="text-[10px] font-semibold text-[#4ade80] uppercase mt-1.5 tracking-widest">Start</div>
          </div>
          <div className="absolute left-1/2 transform -translate-x-1/2 flex flex-col items-center" style={{ top: mapHeight + 20 }}>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[rgba(251,191,36,0.15)] to-[rgba(251,191,36,0.04)] border border-[rgba(251,191,36,0.35)] flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.25)]">
              <Trophy className="w-6 h-6 text-[#fbbf24]" strokeWidth={1.5} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Level Complete ───────────────────────────────────────────────────────────

function LevelComplete({
  score, total, streak, xpEarned, levelId, onContinue, isPerfect,
}: {
  score:      number;
  total:      number;
  streak:     number;
  xpEarned:   number;
  levelId:    number;
  onContinue: () => void;
  isPerfect:  boolean;
}) {
  const pct      = Math.round((score / total) * 100);
  const passed   = pct >= 60;
  const nextLesson = LESSONS.find(l => l.levelId === levelId + 1);

  // Confetti-style dots for perfect scores
  const confettiColors = ["#4ade80", "#22d3ee", "#fbbf24", "#f87171", "#a78bfa"];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-6 max-w-md mx-auto text-center relative overflow-hidden"
    >
      {/* Confetti particles on perfect/pass */}
      {passed && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 18 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: -20, x: `${10 + (i * 5.5) % 80}%` }}
              animate={{ opacity: [0, 1, 1, 0], y: "110vh", rotate: Math.random() * 720 }}
              transition={{ delay: i * 0.06, duration: 2.2 + Math.random() * 0.8, ease: "easeIn" }}
              className="absolute top-0 w-2 h-2 rounded-sm"
              style={{ backgroundColor: confettiColors[i % confettiColors.length], left: `${5 + (i * 5.5) % 90}%` }}
            />
          ))}
        </div>
      )}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
        className={`w-24 h-24 rounded-2xl flex items-center justify-center ${
          isPerfect
            ? "bg-gradient-to-br from-[rgba(251,191,36,0.2)] to-[rgba(251,191,36,0.06)] border border-[rgba(251,191,36,0.4)] shadow-[0_0_40px_rgba(251,191,36,0.35)]"
            : passed
              ? "bg-gradient-to-br from-[rgba(74,222,128,0.2)] to-[rgba(74,222,128,0.06)] border border-[rgba(74,222,128,0.4)] shadow-[0_0_40px_rgba(74,222,128,0.3)]"
              : "bg-gradient-to-br from-[rgba(255,255,255,0.08)] to-transparent border border-white/10"
        }`}
      >
        {isPerfect
          ? <Trophy className="w-12 h-12 text-[#fbbf24]" strokeWidth={1.5} />
          : passed
            ? <Award className="w-12 h-12 text-[#4ade80]" strokeWidth={1.5} />
            : <BookOpen className="w-12 h-12 text-white/50" strokeWidth={1.5} />}
      </motion.div>

      <div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl font-black text-white"
        >
          {isPerfect ? "Perfect Score!" : passed ? "Level Complete!" : "Keep Practicing"}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-white/50 mt-2 font-normal"
        >
          {isPerfect
            ? "Flawless! You didn't miss a single answer."
            : passed
              ? `${score} of ${total} correct — well done!`
              : `${score} of ${total} correct — review and try again!`}
        </motion.p>
        {passed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-3 flex flex-col gap-2 items-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.3)]">
              <Zap className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={2} />
              <span className="text-[#4ade80] text-sm font-bold">+{xpEarned} XP Earned</span>
            </div>
            {nextLesson && (
              <div className="flex items-center gap-1.5 text-[#4ade80]/60 text-xs">
                <Unlock className="w-3 h-3" strokeWidth={2} />
                <span>{nextLesson.title} unlocked</span>
              </div>
            )}
          </motion.div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full grid grid-cols-3 gap-3"
      >
        {[
          { val: `${pct}%`,      label: "Accuracy",    color: "text-success"   },
          { val: `${streak}`,    label: "Best Streak", color: "text-amber-400" },
          { val: `+${xpEarned}`, label: "XP Earned",   color: "text-accent"    },
        ].map(s => (
          <div key={s.label} className="glass rounded-2xl p-4">
            <div className={`text-2xl font-black tabular-nums ${s.color}`}>{s.val}</div>
            <div className="text-white/40 text-xs mt-1 font-medium">{s.label}</div>
          </div>
        ))}
      </motion.div>

      {passed && (() => {
        const lesson = LESSONS.find(l => l.levelId === levelId);
        if (!lesson) return null;
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="w-full relative rounded-2xl bg-gradient-to-br from-[#0D1F0D]/80 to-[#060D06] border border-[rgba(74,222,128,0.2)] p-4 overflow-hidden text-left"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#4ade80] to-[#22c55e] rounded-l-2xl" />
            <div className="pl-3">
              <div className="flex items-center gap-2 mb-1.5">
                <Mic className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={1.5} />
                <span className="text-[9px] font-semibold uppercase tracking-widest text-[#4ade80]">Coach Insight</span>
              </div>
              <p className="text-white/70 text-xs leading-relaxed italic">"{lesson.coachQuote}"</p>
              <p className="text-[#4ade80]/40 text-[10px] font-bold mt-1.5">— {lesson.coachAuthor}</p>
            </div>
          </motion.div>
        );
      })()}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="w-full"
      >
        <Button variant="success" size="lg" className="w-full" onClick={onContinue}>
          {passed ? "Continue →" : "Try Again →"}
        </Button>
      </motion.div>
    </motion.div>
  );
}

// ─── Game Over ────────────────────────────────────────────────────────────────

function GameOver({ onRetry, onLesson }: { onRetry: () => void; onLesson: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-6 max-w-md mx-auto text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", bounce: 0.4 }}
        className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[rgba(239,68,68,0.15)] to-[rgba(239,68,68,0.04)] border border-[rgba(239,68,68,0.35)] flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)]"
      >
        <HeartIcon className="w-12 h-12 text-[#f87171]/60" strokeWidth={1.5} />
      </motion.div>
      <div>
        <h2 className="text-3xl font-black text-danger">Out of Hearts</h2>
        <p className="text-white/50 mt-2 font-normal">All 5 hearts lost. Review the lesson first, then try again.</p>
        <p className="text-white/30 text-sm mt-1 font-normal">Every mistake is data — use it.</p>
      </div>
      <div className="flex flex-col gap-3 w-full">
        <Button variant="ghost" size="lg" className="w-full" onClick={onLesson}>
          Review Lesson First
        </Button>
        <Button variant="danger" size="lg" className="w-full" onClick={onRetry}>
          Try Again →
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

function Quiz({
  levelId, userId, onComplete, onGameOver, onBack, onXPEarned,
}: {
  levelId:    number;
  userId?:    number;
  onComplete: (score: number, total: number, bestStreak: number, xp: number, isPerfect: boolean) => void;
  onGameOver: () => void;
  onBack:     () => void;
  onXPEarned: (xp: number) => void;
}) {
  const level     = LEVELS[levelId];
  const questions = level.questions.slice(0, QUESTIONS_PER_LEVEL);
  const lesson    = LESSONS.find(l => l.levelId === levelId);

  const [qi,         setQi]         = useState(0);
  const [hearts,     setHearts]     = useState(MAX_HEARTS);
  const [score,      setScore]      = useState(0);
  const [streak,     setStreak]     = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [xpEarned,   setXpEarned]   = useState(0);
  const [feedback,   setFeedback]   = useState<FeedbackState>(null);
  const [exiting,    setExiting]    = useState(false);
  const [dying,      setDying]      = useState(false);
  const [shakeHeart, setShakeHeart] = useState(false);
  const [praise,     setPraise]     = useState<string | null>(null);

  const q = questions[qi];

  const handleAnswer = useCallback((i: number) => {
    if (feedback || dying) return;
    const correct = i === q.correctIndex;
    setFeedback({ chosen: i, correct });

    if (correct) {
      playCorrect();
      const newStreak = streak + 1;
      const bonus     = streak * 2;
      const earned    = XP_PER_CORRECT + bonus;
      setScore(s => s + 1);
      setStreak(newStreak);
      setBestStreak(b => Math.max(b, newStreak));
      setXpEarned(x => x + earned);
      onXPEarned(earned);
      incrementStats("totalAnswers");
      incrementStats("correctAnswers");
      if (newStreak >= 3) {
        setTimeout(() => playStreak(), 350);
        setPraise(newStreak >= 5 ? "You're on fire! 🔥" : "Streak bonus! 🔥");
      } else {
        if (bonus > 0) setTimeout(() => playXPGain(), 350);
        setPraise(ENCOURAGEMENTS_CORRECT[Math.floor(Math.random() * ENCOURAGEMENTS_CORRECT.length)]);
      }
      setTimeout(() => setPraise(null), 1600);
    } else {
      playWrong();
      const nh = hearts - 1;
      setHearts(nh);
      setStreak(0);
      setShakeHeart(true);
      incrementStats("totalAnswers");
      setTimeout(() => setShakeHeart(false), 600);
      if (nh <= 0) {
        playHeartLost();
        setDying(true);
        setTimeout(() => onGameOver(), 1400);
      } else {
        setTimeout(() => playHeartLost(), 80);
      }
    }
    if (userId) {
      submitAnswer({ userId, questionId: `level${levelId}_q${qi}`, selectedAnswer: i, correct: i === q.correctIndex }).catch(() => {});
    }
  }, [feedback, dying, q, streak, hearts, onGameOver, onXPEarned, userId, levelId, qi]);

  const handleNext = useCallback(() => {
    if (dying) return;
    const next = qi + 1;
    if (next >= questions.length) {
      const isPerfect = score + (feedback?.correct ? 1 : 0) === questions.length || score === questions.length;
      onComplete(score, questions.length, bestStreak, xpEarned + (lesson?.xpReward ?? 0), isPerfect);
    } else {
      setExiting(true);
      setTimeout(() => { setQi(next); setFeedback(null); setExiting(false); }, 250);
    }
  }, [qi, questions.length, onComplete, score, bestStreak, xpEarned, dying, lesson, feedback]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (feedback) { if (e.key === "Enter" || e.key === " ") handleNext(); return; }
      const n = parseInt(e.key);
      if (n >= 1 && n <= q.options.length) handleAnswer(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [feedback, handleNext, handleAnswer, q]);

  const optClass = (i: number) => {
    if (!feedback) return "glass hover:border-accent/40 text-white active:scale-[0.98] hover:bg-[rgba(74,222,128,0.04)]";
    if (i === q.correctIndex) return "bg-success/20 border-success text-green-300 jungle-glow scale-[1.01]";
    if (i === feedback.chosen && !feedback.correct) return "bg-danger/20 border-danger text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)]";
    return "bg-white/3 border-white/5 text-white/30";
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto px-4 py-6 gap-5 bg-[#040c0a]">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="flex-1"><ProgressBar current={qi} total={questions.length} color="bg-accent" /></div>
        {/* Hearts row */}
        <motion.div
          animate={shakeHeart ? { x: [-4, 4, -3, 3, 0] } : {}}
          transition={{ duration: 0.35 }}
          className="flex items-center gap-0.5 shrink-0"
        >
          {Array.from({ length: MAX_HEARTS }).map((_, i) => <Heart key={i} filled={i < hearts} />)}
        </motion.div>
      </div>

      {/* Level / streak label */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-accent text-xs font-bold uppercase tracking-widest">Level {levelId} · {LEVELS[levelId].title}</p>
          <p className="text-white/30 text-[10px] mt-0.5">Question {qi + 1} of {questions.length}</p>
        </div>
        <AnimatePresence>
          {streak >= 2 && (
            <motion.div key={streak} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 text-amber-400 font-semibold text-sm px-3 py-1 rounded-full">
              <Flame className="w-3.5 h-3.5" strokeWidth={2} /> {streak} streak!
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        {!exiting && (
          <motion.div key={qi}
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.22 }} className="flex flex-col gap-5 flex-1"
          >
            {q.candleData && (
              <div className="bg-[#060D06] border border-[rgba(74,222,128,0.1)] rounded-2xl p-5 flex items-center justify-center">
                <CandleChart candles={q.candleData} />
              </div>
            )}

            <h2 className="text-xl font-black text-white leading-snug">{q.prompt}</h2>

            <div className="flex flex-col gap-3">
              {q.options.map((opt, i) => (
                <motion.button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={!!feedback}
                  whileTap={!feedback ? { scale: 0.97 } : {}}
                  className={`w-full rounded-2xl px-5 py-4 text-left font-semibold text-base transition-all duration-200 flex items-center gap-3 border ${optClass(i)}`}
                >
                  <span className="w-7 h-7 shrink-0 rounded-full border-2 border-current flex items-center justify-center text-xs font-black opacity-60">{i + 1}</span>
                  <span>{opt}</span>
                  {feedback && i === q.correctIndex && (
                    <svg className="w-5 h-5 ml-auto text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  )}
                  {feedback && i === feedback.chosen && !feedback.correct && (
                    <svg className="w-5 h-5 ml-auto text-danger shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Praise pop */}
            <AnimatePresence>
              {praise && feedback?.correct && (
                <motion.div
                  key="praise"
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -5 }}
                  className="text-center text-[#4ade80] font-black text-lg drop-shadow-[0_0_10px_rgba(74,222,128,0.6)]"
                >
                  {praise}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {feedback && <FeedbackBox correct={feedback.correct} explanation={q.explanation} tip={q.tip} />}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue button — always shown after answering, Duolingo style */}
      <div className="mt-auto pt-2">
        <AnimatePresence>
          {feedback && !dying && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              <Button
                variant={feedback.correct ? "success" : "danger"}
                size="lg"
                className="w-full text-lg font-black"
                onClick={handleNext}
              >
                {qi + 1 >= questions.length
                  ? "See Results →"
                  : feedback.correct
                    ? "Continue →"
                    : "Got it, Continue →"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-center text-white/25 text-xs mt-3">{qi + 1} / {questions.length} · {hearts} ♥ remaining</p>
      </div>
    </div>
  );
}

// ─── Beginner Root ────────────────────────────────────────────────────────────

export default function Beginner({
  onBack, userId, initialXP = 0,
}: {
  onBack: () => void; userId?: number; initialXP?: number;
}) {
  const [subScreen,     setSubScreen]     = useState<SubScreen>("level-list");
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [results,       setResults]       = useState({ score: 0, total: 0, bestStreak: 0, xpEarned: 0, isPerfect: false });
  const [totalXP,       setTotalXP]       = useState(initialXP);
  const [completed,     setCompleted]     = useState<Set<number>>(loadCompleted);

  const xpLevel = Math.floor(totalXP / XP_PER_LEVEL) + 1;

  const handleXPEarned = useCallback((xp: number) => {
    setTotalXP(t => {
      const updated = t + xp;
      try { localStorage.setItem("tradolingo_total_xp", String(updated)); } catch (_) {}
      return updated;
    });
  }, []);

  const handleComplete = (score: number, total: number, bestStreak: number, xpEarned: number, isPerfect: boolean) => {
    const passed = (score / total) >= 0.6;
    if (passed) {
      setCompleted(prev => {
        const next  = new Set(prev);
        const isNew = !prev.has(selectedLevel);
        next.add(selectedLevel);
        saveCompleted(next);
        if (isNew) {
          setTimeout(() => playUnlock(), 800);
          // Record streak + update stats
          const { data: streakData } = recordActivity();
          const stats = incrementStats("beginnerCompleted");
          checkAndUnlock(stats, streakData.current);
        }
        return next;
      });
    }
    if (isPerfect) incrementStats("perfectScores");
    // Update longest quiz streak stat
    const stats = getStats();
    if (bestStreak > stats.longestStreak) {
      incrementStats("longestStreak", bestStreak - stats.longestStreak);
    }
    setResults({ score, total, bestStreak, xpEarned, isPerfect });
    setSubScreen("level-complete");
    if (passed) playLevelComplete();
  };

  const hasLesson = (levelId: number) => LESSONS.some(l => l.levelId === levelId);

  const handleSelectLevel = (id: number) => {
    setSelectedLevel(id);
    setSubScreen("story-intro");
  };

  return (
    <>
      {subScreen === "level-list" && (
        <LevelList
          onSelect={handleSelectLevel}
          onBack={onBack}
          xp={totalXP}
          xpLevel={xpLevel}
          completed={completed}
        />
      )}
      {subScreen === "lesson" && (
        <LessonPage
          levelId={selectedLevel}
          onBack={() => setSubScreen("level-list")}
          onStartQuiz={() => setSubScreen("quiz")}
        />
      )}
      {subScreen === "quiz" && (
        <Quiz
          levelId={selectedLevel}
          userId={userId}
          onComplete={handleComplete}
          onGameOver={() => setSubScreen("game-over")}
          onBack={() => setSubScreen(hasLesson(selectedLevel) ? "lesson" : "level-list")}
          onXPEarned={handleXPEarned}
        />
      )}
      {subScreen === "level-complete" && (
        <LevelComplete
          score={results.score}
          total={results.total}
          streak={results.bestStreak}
          xpEarned={results.xpEarned}
          levelId={selectedLevel}
          isPerfect={results.isPerfect}
          onContinue={() => {
            if ((results.score / results.total) >= 0.6) {
              setSubScreen("story-outro");
            } else {
              setSubScreen("quiz");
            }
          }}
        />
      )}
      {subScreen === "story-intro" && (
        <LevelStory
          mode="intro"
          levelId={selectedLevel}
          onContinue={() => {
            if (hasLesson(selectedLevel)) {
              setSubScreen("lesson");
            } else {
              setSubScreen("quiz");
            }
          }}
        />
      )}
      {subScreen === "story-outro" && (
        <LevelStory
          mode="outro"
          levelId={selectedLevel}
          score={results.score}
          total={results.total}
          xpEarned={results.xpEarned}
          isPerfect={results.isPerfect}
          onContinue={() => setSubScreen("level-list")}
        />
      )}
      {subScreen === "game-over" && (
        <GameOver
          onRetry={() => setSubScreen("quiz")}
          onLesson={() => hasLesson(selectedLevel) ? setSubScreen("lesson") : setSubScreen("level-list")}
        />
      )}
    </>
  );
}
