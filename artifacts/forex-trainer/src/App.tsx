import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────

type QuestionType = "text" | "candle-identify" | "candle-trend";

interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  candleData?: CandleSpec[];
}

interface CandleSpec {
  open: number;
  high: number;
  low: number;
  close: number;
}

type Screen = "home" | "quiz" | "level-complete" | "game-over";

const MAX_HEARTS = 3;
const QUESTIONS_PER_LEVEL = 6;

// ─── Question Bank ────────────────────────────────────────────────────────────

const LEVELS: { id: number; title: string; subtitle: string; icon: string; questions: Question[] }[] = [
  {
    id: 0,
    title: "Buy vs Sell",
    subtitle: "The basics of going long and short",
    icon: "↑↓",
    questions: [
      {
        id: "l0-q1",
        type: "text",
        prompt: "What does it mean to BUY in forex?",
        options: [
          "You expect the price to go UP",
          "You expect the price to go DOWN",
          "You are closing your position",
          "You are paying a fee to the broker",
        ],
        correctIndex: 0,
        explanation: "BUY (going long) means you expect the base currency to rise in value against the quote currency.",
      },
      {
        id: "l0-q2",
        type: "text",
        prompt: "What does it mean to SELL in forex?",
        options: [
          "You are done trading for the day",
          "You expect the price to go UP",
          "You expect the price to go DOWN",
          "You are buying the quote currency",
        ],
        correctIndex: 2,
        explanation: "SELL (going short) means you expect the base currency to fall in value — you profit when price drops.",
      },
      {
        id: "l0-q3",
        type: "text",
        prompt: "You think EUR will rise against USD. What do you do on EUR/USD?",
        options: ["SELL EUR/USD", "BUY EUR/USD", "Do nothing", "Buy USD/EUR instead"],
        correctIndex: 1,
        explanation: "If you think EUR strengthens against USD, you BUY EUR/USD — you're buying EUR and selling USD.",
      },
      {
        id: "l0-q4",
        type: "text",
        prompt: "EUR/USD is at 1.0900 and you BUY. Price moves to 1.0950. What happened?",
        options: [
          "You lost money — price went up",
          "You made money — price moved in your favor",
          "Nothing changed — you break even",
          "You need to SELL to confirm the profit",
        ],
        correctIndex: 1,
        explanation: "You bought at 1.0900 and price rose to 1.0950 — that's 50 pips in your favor. A BUY profits when price goes up.",
      },
      {
        id: "l0-q5",
        type: "text",
        prompt: "You SELL EUR/USD at 1.0800. Price drops to 1.0750. What is your result?",
        options: [
          "A loss of 50 pips",
          "Break even",
          "A profit of 50 pips",
          "A profit of 50 dollars",
        ],
        correctIndex: 2,
        explanation: "You shorted at 1.0800 and price fell 50 pips to 1.0750 — that's a profit of 50 pips for a SELL position.",
      },
      {
        id: "l0-q6",
        type: "text",
        prompt: "Which statement is TRUE about BUY and SELL?",
        options: [
          "You can only profit when price goes up",
          "BUY profits when price rises; SELL profits when price falls",
          "SELL means you own the currency",
          "You must BUY before you can SELL",
        ],
        correctIndex: 1,
        explanation: "Forex lets you profit in both directions — BUY (long) when bullish, SELL (short) when bearish.",
      },
    ],
  },
  {
    id: 1,
    title: "Candlestick Basics",
    subtitle: "Read bullish and bearish candles",
    icon: "🕯",
    questions: [
      {
        id: "l1-q1",
        type: "candle-identify",
        prompt: "Is this candle BULLISH or BEARISH?",
        options: ["Bullish (price went up)", "Bearish (price went down)"],
        correctIndex: 0,
        explanation: "A green/white candle closes HIGHER than it opens — that's bullish. Buyers were in control.",
        candleData: [{ open: 40, high: 80, low: 25, close: 75 }],
      },
      {
        id: "l1-q2",
        type: "candle-identify",
        prompt: "Is this candle BULLISH or BEARISH?",
        options: ["Bullish (price went up)", "Bearish (price went down)"],
        correctIndex: 1,
        explanation: "A red/dark candle closes LOWER than it opens — that's bearish. Sellers were in control.",
        candleData: [{ open: 75, high: 85, low: 20, close: 30 }],
      },
      {
        id: "l1-q3",
        type: "text",
        prompt: "What does the WICK (shadow) on a candle represent?",
        options: [
          "The opening and closing prices",
          "The highest and lowest prices reached during that period",
          "The volume of trades made",
          "The direction the price will move next",
        ],
        correctIndex: 1,
        explanation: "The wick (thin line) shows the full price range — the HIGH at the top and the LOW at the bottom — during that candle's period.",
      },
      {
        id: "l1-q4",
        type: "candle-trend",
        prompt: "What trend do these candles show?",
        options: ["Uptrend (bullish)", "Downtrend (bearish)", "Sideways (neutral)", "A reversal"],
        correctIndex: 0,
        explanation: "Three consecutive green candles, each closing higher than the last, form an uptrend — buyers are consistently in control.",
        candleData: [
          { open: 30, high: 50, low: 25, close: 45 },
          { open: 45, high: 65, low: 40, close: 60 },
          { open: 60, high: 82, low: 55, close: 78 },
        ],
      },
      {
        id: "l1-q5",
        type: "candle-trend",
        prompt: "What trend do these candles show?",
        options: ["Uptrend (bullish)", "Downtrend (bearish)", "Sideways (neutral)", "A reversal"],
        correctIndex: 1,
        explanation: "Three consecutive red candles, each closing lower than the last, form a downtrend — sellers are driving price lower.",
        candleData: [
          { open: 75, high: 80, low: 55, close: 60 },
          { open: 60, high: 65, low: 40, close: 45 },
          { open: 45, high: 48, low: 25, close: 30 },
        ],
      },
      {
        id: "l1-q6",
        type: "text",
        prompt: "A candle with a very long upper wick and small body suggests...",
        options: [
          "Strong buying pressure — go BUY",
          "Price tried to rally but sellers pushed it back down — potential bearish signal",
          "The market is closed",
          "Price will continue rising",
        ],
        correctIndex: 1,
        explanation: "A long upper wick means buyers pushed price high, but sellers rejected it and forced it back down — a sign of selling pressure.",
      },
    ],
  },
];

// ─── Mini Candlestick SVG ─────────────────────────────────────────────────────

function CandleChart({ candles }: { candles: CandleSpec[] }) {
  const padding = 12;
  const w = 200;
  const h = 120;
  const allPrices = candles.flatMap((c) => [c.high, c.low]);
  const minP = Math.min(...allPrices);
  const maxP = Math.max(...allPrices);
  const range = maxP - minP || 1;
  const toY = (p: number) => padding + ((maxP - p) / range) * (h - padding * 2);
  const colW = (w - padding * 2) / candles.length;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[200px] mx-auto">
      <rect width={w} height={h} rx="8" fill="#0d1520" />
      {candles.map((c, i) => {
        const cx = padding + i * colW + colW / 2;
        const bull = c.close >= c.open;
        const color = bull ? "#22c55e" : "#ef4444";
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyBot = toY(Math.min(c.open, c.close));
        const bodyH = Math.max(bodyBot - bodyTop, 2);
        const bw = colW * 0.55;
        return (
          <g key={i}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={color} strokeWidth="1.5" />
            <rect x={cx - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={color} rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

// ─── Heart Icon ────────────────────────────────────────────────────────────────

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-7 h-7 transition-all duration-300 ${filled ? "text-red-500" : "text-white/20"}`} fill="currentColor">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.min((current / total) * 100, 100);
  return (
    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-green-500 rounded-full"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      />
    </div>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────

function HomeScreen({ onSelectLevel }: { onSelectLevel: (levelId: number) => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-10 gap-8 max-w-md mx-auto">
      <div className="text-center">
        <div className="text-5xl mb-3">📈</div>
        <h1 className="text-3xl font-black text-white tracking-tight">ForexTrainer</h1>
        <p className="text-white/50 mt-2 text-sm">Master the basics, one question at a time</p>
      </div>

      <div className="w-full flex flex-col gap-4">
        <p className="text-white/40 text-xs font-bold uppercase tracking-widest text-center">Choose a level</p>
        {LEVELS.map((level) => (
          <button
            key={level.id}
            onClick={() => onSelectLevel(level.id)}
            className="group w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-5 text-left transition-all active:scale-[0.98] flex items-center gap-4"
          >
            <div className="text-3xl w-12 h-12 flex items-center justify-center bg-white/5 rounded-xl shrink-0">
              {level.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white text-base">Level {level.id}: {level.title}</div>
              <div className="text-white/40 text-sm mt-0.5 truncate">{level.subtitle}</div>
            </div>
            <svg className="w-5 h-5 text-white/30 group-hover:text-white/60 shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Level Complete Screen ────────────────────────────────────────────────────

function LevelCompleteScreen({
  score,
  total,
  streak,
  onContinue,
}: {
  score: number;
  total: number;
  streak: number;
  onContinue: () => void;
}) {
  const pct = Math.round((score / total) * 100);
  const perfect = score === total;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-8 max-w-md mx-auto text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
        className="text-7xl"
      >
        {perfect ? "🏆" : pct >= 70 ? "🎉" : "📚"}
      </motion.div>
      <div>
        <h2 className="text-3xl font-black text-white">{perfect ? "Perfect!" : pct >= 70 ? "Level Complete!" : "Keep Practicing!"}</h2>
        <p className="text-white/50 mt-2">
          You got {score} out of {total} correct
        </p>
      </div>

      <div className="w-full grid grid-cols-2 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <div className="text-3xl font-black text-green-400">{pct}%</div>
          <div className="text-white/40 text-sm mt-1">Accuracy</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <div className="text-3xl font-black text-amber-400">{streak} 🔥</div>
          <div className="text-white/40 text-sm mt-1">Best Streak</div>
        </div>
      </div>

      <button
        onClick={onContinue}
        className="w-full bg-green-500 hover:bg-green-400 text-white font-black text-lg py-4 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-green-500/20"
      >
        Back to Levels
      </button>
    </motion.div>
  );
}

// ─── Game Over Screen ─────────────────────────────────────────────────────────

function GameOverScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-8 max-w-md mx-auto text-center"
    >
      <div className="text-7xl">💔</div>
      <div>
        <h2 className="text-3xl font-black text-white">Out of Hearts</h2>
        <p className="text-white/50 mt-2">Don't give up — review the answers and try again.</p>
      </div>
      <button
        onClick={onRetry}
        className="w-full bg-red-500 hover:bg-red-400 text-white font-black text-lg py-4 rounded-2xl transition-all active:scale-[0.98]"
      >
        Try Again
      </button>
    </motion.div>
  );
}

// ─── Quiz Screen ──────────────────────────────────────────────────────────────

type FeedbackState = { chosen: number; correct: boolean } | null;

function QuizScreen({
  levelId,
  onComplete,
  onGameOver,
  onExit,
}: {
  levelId: number;
  onComplete: (score: number, total: number, bestStreak: number) => void;
  onGameOver: () => void;
  onExit: () => void;
}) {
  const level = LEVELS[levelId];
  const questions = level.questions.slice(0, QUESTIONS_PER_LEVEL);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [exiting, setExiting] = useState(false);

  const question = questions[questionIndex];

  const handleAnswer = useCallback(
    (index: number) => {
      if (feedback) return;
      const correct = index === question.correctIndex;
      setFeedback({ chosen: index, correct });

      if (correct) {
        const newStreak = streak + 1;
        setScore((s) => s + 1);
        setStreak(newStreak);
        setBestStreak((b) => Math.max(b, newStreak));
      } else {
        const newHearts = hearts - 1;
        setHearts(newHearts);
        setStreak(0);
        if (newHearts <= 0) {
          setTimeout(() => onGameOver(), 1200);
        }
      }
    },
    [feedback, question, streak, hearts, onGameOver]
  );

  const handleNext = useCallback(() => {
    if (hearts <= 0) return;
    const next = questionIndex + 1;
    if (next >= questions.length) {
      onComplete(score + (feedback?.correct ? 0 : 0), questions.length, bestStreak);
      // score already accumulated, pass through
      onComplete(score, questions.length, bestStreak);
    } else {
      setExiting(true);
      setTimeout(() => {
        setQuestionIndex(next);
        setFeedback(null);
        setExiting(false);
      }, 250);
    }
  }, [questionIndex, questions.length, onComplete, score, bestStreak, hearts, feedback]);

  // Keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (feedback) {
        if (e.key === "Enter" || e.key === " ") handleNext();
        return;
      }
      const num = parseInt(e.key);
      if (num >= 1 && num <= question.options.length) handleAnswer(num - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [feedback, handleNext, handleAnswer, question]);

  const optionColor = (i: number) => {
    if (!feedback) {
      return "bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/25 text-white active:scale-[0.98]";
    }
    if (i === question.correctIndex) return "bg-green-500/20 border-green-500 text-green-300";
    if (i === feedback.chosen && !feedback.correct) return "bg-red-500/20 border-red-500 text-red-300";
    return "bg-white/3 border-white/5 text-white/30";
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto px-4 py-6 gap-5">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button onClick={onExit} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="flex-1">
          <ProgressBar current={questionIndex} total={questions.length} />
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {Array.from({ length: MAX_HEARTS }).map((_, i) => (
            <Heart key={i} filled={i < hearts} />
          ))}
        </div>
      </div>

      {/* Streak badge */}
      <AnimatePresence>
        {streak >= 2 && (
          <motion.div
            key={streak}
            initial={{ opacity: 0, y: -8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 self-start bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold text-sm px-3 py-1.5 rounded-full"
          >
            🔥 {streak} in a row!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question card */}
      <AnimatePresence mode="wait">
        {!exiting && (
          <motion.div
            key={questionIndex}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col gap-5 flex-1"
          >
            {/* Candle visual */}
            {question.candleData && (
              <div className="bg-[#0d1520] border border-white/8 rounded-2xl p-5 flex items-center justify-center">
                <CandleChart candles={question.candleData} />
              </div>
            )}

            {/* Prompt */}
            <h2 className="text-xl font-black text-white leading-snug">{question.prompt}</h2>

            {/* Options */}
            <div className="flex flex-col gap-3">
              {question.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={!!feedback}
                  className={`w-full border-2 rounded-2xl px-5 py-4 text-left font-semibold text-base transition-all duration-200 flex items-center gap-3 ${optionColor(i)}`}
                >
                  <span className="w-7 h-7 shrink-0 rounded-full border-2 border-current flex items-center justify-center text-xs font-black opacity-60">
                    {i + 1}
                  </span>
                  <span>{opt}</span>
                  {feedback && i === question.correctIndex && (
                    <svg className="w-5 h-5 ml-auto text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                  {feedback && i === feedback.chosen && !feedback.correct && (
                    <svg className="w-5 h-5 ml-auto text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>

            {/* Feedback panel */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl p-4 border ${
                    feedback.correct
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-red-500/10 border-red-500/30"
                  }`}
                >
                  <p className={`font-black text-base mb-1 ${feedback.correct ? "text-green-400" : "text-red-400"}`}>
                    {feedback.correct ? "Correct!" : "Not quite"}
                  </p>
                  <p className="text-white/60 text-sm leading-relaxed">{question.explanation}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue button */}
      <div className="mt-auto pt-2">
        <AnimatePresence>
          {feedback && hearts > 0 && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleNext}
              className={`w-full font-black text-lg py-4 rounded-2xl transition-all active:scale-[0.98] shadow-lg ${
                feedback.correct
                  ? "bg-green-500 hover:bg-green-400 text-white shadow-green-500/20"
                  : "bg-red-500 hover:bg-red-400 text-white shadow-red-500/20"
              }`}
            >
              {questionIndex + 1 >= questions.length ? "See Results" : "Continue"}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Question counter */}
        <p className="text-center text-white/25 text-xs mt-3">
          {questionIndex + 1} / {questions.length}
        </p>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const [screen, setScreen] = useState<Screen>("home");
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [results, setResults] = useState({ score: 0, total: 0, bestStreak: 0 });

  const handleSelectLevel = (id: number) => {
    setSelectedLevel(id);
    setScreen("quiz");
  };

  const handleComplete = (score: number, total: number, bestStreak: number) => {
    setResults({ score, total, bestStreak });
    setScreen("level-complete");
  };

  const handleGameOver = () => {
    setScreen("game-over");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <AnimatePresence mode="wait">
        {screen === "home" && (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <HomeScreen onSelectLevel={handleSelectLevel} />
          </motion.div>
        )}
        {screen === "quiz" && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <QuizScreen
              levelId={selectedLevel}
              onComplete={handleComplete}
              onGameOver={handleGameOver}
              onExit={() => setScreen("home")}
            />
          </motion.div>
        )}
        {screen === "level-complete" && (
          <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LevelCompleteScreen
              score={results.score}
              total={results.total}
              streak={results.bestStreak}
              onContinue={() => setScreen("home")}
            />
          </motion.div>
        )}
        {screen === "game-over" && (
          <motion.div key="gameover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <GameOverScreen onRetry={() => setScreen("quiz")} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
