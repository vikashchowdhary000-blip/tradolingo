import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, CandleChart, ProgressBar, FeedbackBox, XPBar, Button, Fireflies } from "../components/shared";
import { LEVELS } from "../data/questions";
import { playCorrect, playWrong, playLevelComplete, playClick } from "../utils/sounds";
import { submitAnswer } from "../lib/api";

const MAX_HEARTS = 3;
const QUESTIONS_PER_LEVEL = 6;
const XP_PER_CORRECT = 10;
const XP_PER_LEVEL = 100;

type FeedbackState = { chosen: number; correct: boolean } | null;
type SubScreen = "level-list" | "quiz" | "level-complete" | "game-over";

// ─── Level List ───────────────────────────────────────────────────────────────

function LevelList({ onSelect, onBack, xp, xpLevel }: { onSelect: (id: number) => void; onBack: () => void; xp: number; xpLevel: number }) {
  // A winding path through levels
  const nodePositions = [
    { id: 0, x: "50%", y: 60 },
    { id: 1, x: "20%", y: 160 },
    { id: 2, x: "80%", y: 260 },
    { id: 3, x: "20%", y: 360 },
    { id: 4, x: "80%", y: 460 },
    { id: 5, x: "50%", y: 560 },
    { id: 6, x: "20%", y: 660 },
    { id: 7, x: "80%", y: 760 },
    { id: 8, x: "20%", y: 860 },
    { id: 9, x: "80%", y: 960 },
    { id: 10, x: "50%", y: 1060 },
  ];
  const mapHeight = 1140;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#060D06] to-[#0a1a0a] overflow-x-hidden relative">
      <Fireflies />
      <div className="flex flex-col max-w-md mx-auto w-full px-4 py-6 gap-5 relative z-10 flex-1">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-white/30 hover:text-white/70 p-1 -ml-1 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <XPBar xp={xp % XP_PER_LEVEL} maxXp={XP_PER_LEVEL} level={xpLevel} />
          </div>
        </div>

        <div className="text-center py-4">
          <h2 className="text-2xl font-black text-white text-glow-accent">Jungle Path</h2>
          <p className="text-white/40 text-sm mt-1">Navigate the wilderness of trading</p>
        </div>

        {/* Map Area */}
        <div className="relative w-full max-w-[320px] mx-auto mt-4" style={{ height: mapHeight }}>
          {/* Path SVG */}
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" viewBox={`0 0 320 ${mapHeight}`}>
            {nodePositions.slice(0, -1).map((node, i) => {
              const next = nodePositions[i + 1];
              const x0 = node.x === "50%" ? 160 : node.x === "20%" ? 64 : 256;
              const x1 = next.x === "50%" ? 160 : next.x === "20%" ? 64 : 256;
              const y0 = node.y + 32; // from bottom of node
              const y1 = next.y - 32; // to top of next node
              const midY = (y0 + y1) / 2;
              return (
                <path
                  key={`path-${i}`}
                  d={`M ${x0},${y0} C ${x0},${midY} ${x1},${midY} ${x1},${y1}`}
                  fill="none"
                  stroke="#4ade80"
                  strokeWidth="4"
                  strokeDasharray="8 8"
                  opacity="0.3"
                  className="jungle-glow"
                />
              );
            })}
          </svg>

          {/* Nodes */}
          {nodePositions.map((pos, i) => {
            const level = LEVELS[i];
            if (!level) return null;
            return (
              <div
                key={level.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer"
                style={{ left: pos.x, top: pos.y }}
                onClick={() => onSelect(level.id)}
              >
                <div className="w-16 h-16 rounded-full bg-[#0D1F0D] border-2 border-[rgba(74,222,128,0.4)] flex items-center justify-center text-2xl group-hover:border-[rgba(74,222,128,0.8)] group-hover:shadow-[0_0_20px_rgba(74,222,128,0.3)] transition-all relative">
                  {level.icon}
                </div>
                <div className="absolute top-16 mt-2 w-32 text-center">
                  <div className="text-xs font-bold text-white">Lv.{level.id}</div>
                  <div className="text-[10px] text-white/50">{level.title}</div>
                </div>
              </div>
            );
          })}

          {/* Start / Goal */}
          <div className="absolute left-1/2 transform -translate-x-1/2 -top-12 text-center">
             <div className="text-3xl jungle-glow">⭐</div>
             <div className="text-[10px] font-black text-accent uppercase mt-1 tracking-widest">Start</div>
          </div>
          <div className="absolute left-1/2 transform -translate-x-1/2" style={{ top: mapHeight + 20 }}>
             <div className="text-4xl jungle-glow-lg">🏆</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Level Complete ───────────────────────────────────────────────────────────

function LevelComplete({ score, total, streak, xpEarned, onContinue }: { score: number; total: number; streak: number; xpEarned: number; onContinue: () => void }) {
  const pct = Math.round((score / total) * 100);
  const perfect = score === total;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-8 max-w-md mx-auto text-center"
    >
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", bounce: 0.5 }} className="text-7xl jungle-glow">
        {perfect ? "🏆" : pct >= 70 ? "🎉" : "📚"}
      </motion.div>
      <div>
        <h2 className="text-3xl font-black text-white text-glow-accent">{perfect ? "Perfect!" : pct >= 70 ? "Level Complete!" : "Keep Practicing!"}</h2>
        <p className="text-white/50 mt-2">{score} of {total} correct</p>
      </div>
      <div className="w-full grid grid-cols-3 gap-3">
        <div className="glass rounded-2xl p-4">
          <div className="text-2xl font-black text-success">{pct}%</div>
          <div className="text-white/40 text-xs mt-1">Accuracy</div>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="text-2xl font-black text-amber-400">{streak}🔥</div>
          <div className="text-white/40 text-xs mt-1">Best Streak</div>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="text-2xl font-black text-accent">+{xpEarned}</div>
          <div className="text-white/40 text-xs mt-1">XP Earned</div>
        </div>
      </div>
      <Button variant="success" size="lg" className="w-full" onClick={onContinue}>Back to Map</Button>
    </motion.div>
  );
}

// ─── Game Over ────────────────────────────────────────────────────────────────

function GameOver({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-8 max-w-md mx-auto text-center"
    >
      <div className="text-7xl drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]">💔</div>
      <div>
        <h2 className="text-3xl font-black text-danger">Out of Hearts</h2>
        <p className="text-white/50 mt-2">Review the explanations and try again.</p>
      </div>
      <Button variant="danger" size="lg" className="w-full" onClick={onRetry}>Try Again</Button>
    </motion.div>
  );
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

function Quiz({
  levelId,
  userId,
  onComplete,
  onGameOver,
  onBack,
  onXPEarned,
}: {
  levelId: number;
  userId?: number;
  onComplete: (score: number, total: number, bestStreak: number, xp: number) => void;
  onGameOver: () => void;
  onBack: () => void;
  onXPEarned: (xp: number) => void;
}) {
  const level = LEVELS[levelId];
  const questions = level.questions.slice(0, QUESTIONS_PER_LEVEL);
  const [qi, setQi] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [exiting, setExiting] = useState(false);
  const [dying, setDying] = useState(false);

  const q = questions[qi];

  const handleAnswer = useCallback((i: number) => {
    if (feedback || dying) return;
    const correct = i === q.correctIndex;
    setFeedback({ chosen: i, correct });
    if (correct) {
      playCorrect();
      const bonus = streak * 2;
      const earned = XP_PER_CORRECT + bonus;
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setBestStreak((b) => Math.max(b, streak + 1));
      setXpEarned((x) => x + earned);
      onXPEarned(earned);
    } else {
      playWrong();
      const nh = hearts - 1;
      setHearts(nh);
      setStreak(0);
      if (nh <= 0) {
        setDying(true);
        setTimeout(() => onGameOver(), 1400);
      }
    }
    // Persist to database in background (fire-and-forget)
    if (userId) {
      submitAnswer({
        userId,
        questionId: `level${levelId}_q${qi}`,
        selectedAnswer: i,
        correct: i === q.correctIndex,
      }).catch(() => {}); // silent — local state is the source of truth for UI
    }
  }, [feedback, dying, q, streak, hearts, onGameOver, onXPEarned, userId, levelId, qi]);

  const handleNext = useCallback(() => {
    if (dying) return;
    const next = qi + 1;
    if (next >= questions.length) {
      onComplete(score, questions.length, bestStreak, xpEarned);
    } else {
      setExiting(true);
      setTimeout(() => { setQi(next); setFeedback(null); setExiting(false); }, 250);
    }
  }, [qi, questions.length, onComplete, score, bestStreak, xpEarned, dying]);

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
    if (!feedback) return "glass hover:border-accent/40 text-white active:scale-[0.98]";
    if (i === q.correctIndex) return "bg-success/20 border-success text-green-300 jungle-glow";
    if (i === feedback.chosen && !feedback.correct) return "bg-danger/20 border-danger text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.3)]";
    return "bg-white/3 border-white/5 text-white/30";
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto px-4 py-6 gap-5 bg-gradient-to-b from-[#060D06] to-[#0a1a0a]">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="flex-1"><ProgressBar current={qi} total={questions.length} color="bg-accent" /></div>
        <div className="flex items-center gap-1 shrink-0">
          {Array.from({ length: MAX_HEARTS }).map((_, i) => <Heart key={i} filled={i < hearts} />)}
        </div>
      </div>

      <AnimatePresence>
        {streak >= 2 && (
          <motion.div key={streak} initial={{ opacity: 0, y: -8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2 self-start bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold text-sm px-3 py-1.5 rounded-full">
            🔥 {streak} in a row!
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!exiting && (
          <motion.div key={qi} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }} className="flex flex-col gap-5 flex-1">
            {q.candleData && (
              <div className="bg-[#060D06] border border-[rgba(74,222,128,0.1)] rounded-2xl p-5 flex items-center justify-center">
                <CandleChart candles={q.candleData} />
              </div>
            )}

            <div>
              <p className="text-accent text-xs font-bold uppercase tracking-widest mb-2">Level {levelId} • {LEVELS[levelId].title}</p>
              <h2 className="text-xl font-black text-white leading-snug">{q.prompt}</h2>
            </div>

            <div className="flex flex-col gap-3">
              {q.options.map((opt, i) => (
                <button key={i} onClick={() => handleAnswer(i)} disabled={!!feedback}
                  className={`w-full rounded-2xl px-5 py-4 text-left font-semibold text-base transition-all duration-200 flex items-center gap-3 ${optClass(i)}`}>
                  <span className="w-7 h-7 shrink-0 rounded-full border-2 border-current flex items-center justify-center text-xs font-black opacity-60">{i + 1}</span>
                  <span>{opt}</span>
                  {feedback && i === q.correctIndex && (
                    <svg className="w-5 h-5 ml-auto text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  )}
                  {feedback && i === feedback.chosen && !feedback.correct && (
                    <svg className="w-5 h-5 ml-auto text-danger shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence>
              {feedback && <FeedbackBox correct={feedback.correct} explanation={q.explanation} tip={q.tip} />}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto pt-2">
        <AnimatePresence>
          {feedback && !dying && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Button
                variant={feedback.correct ? "success" : "danger"}
                size="lg"
                className="w-full"
                onClick={handleNext}
              >
                {qi + 1 >= questions.length ? "See Results" : "Continue →"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-center text-white/25 text-xs mt-3">{qi + 1} / {questions.length}</p>
      </div>
    </div>
  );
}

// ─── Beginner Root ────────────────────────────────────────────────────────────

export default function Beginner({
  onBack,
  userId,
  initialXP = 0,
}: {
  onBack: () => void;
  userId?: number;
  initialXP?: number;
}) {
  const [subScreen, setSubScreen] = useState<SubScreen>("level-list");
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [results, setResults] = useState({ score: 0, total: 0, bestStreak: 0, xpEarned: 0 });
  const [totalXP, setTotalXP] = useState(initialXP);
  const xpLevel = Math.floor(totalXP / XP_PER_LEVEL) + 1;

  const handleXPEarned = useCallback((xp: number) => {
    setTotalXP((t) => t + xp);
  }, []);

  const handleComplete = (score: number, total: number, bestStreak: number, xpEarned: number) => {
    setResults({ score, total, bestStreak, xpEarned });
    setSubScreen("level-complete");
    playLevelComplete();
  };

  return (
    <>
      {subScreen === "level-list" && (
        <LevelList onSelect={(id) => { setSelectedLevel(id); setSubScreen("quiz"); }} onBack={onBack} xp={totalXP} xpLevel={xpLevel} />
      )}
      {subScreen === "quiz" && (
        <Quiz
          levelId={selectedLevel}
          userId={userId}
          onComplete={handleComplete}
          onGameOver={() => setSubScreen("game-over")}
          onBack={() => setSubScreen("level-list")}
          onXPEarned={handleXPEarned}
        />
      )}
      {subScreen === "level-complete" && (
        <LevelComplete score={results.score} total={results.total} streak={results.bestStreak} xpEarned={results.xpEarned} onContinue={() => setSubScreen("level-list")} />
      )}
      {subScreen === "game-over" && (
        <GameOver onRetry={() => setSubScreen("quiz")} />
      )}
    </>
  );
}
