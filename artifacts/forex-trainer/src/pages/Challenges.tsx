import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Swords, ChevronLeft, Trophy, Zap, Flame, Brain, BarChart2,
  BookOpen, Shuffle, TrendingUp, Clock, Star, CheckCircle2, XCircle,
  Users, Bot, Target
} from "lucide-react";
import { Fireflies, Button, ProgressBar } from "../components/shared";
import { LEVELS } from "../data/questions";
import { playCorrect, playWrong, playLevelComplete } from "../utils/sounds";
import { getFriends, type FriendProfile, getInitials } from "../utils/friends";
import { incrementStats } from "../utils/achievements";

type ChallengeMode = "quiz" | "chart" | "blitz" | "fundamentals" | "technicals";
type Screen = "hub" | "setup" | "battle" | "result";

interface Mode {
  id:          ChallengeMode;
  Icon:        typeof Swords;
  label:       string;
  subtitle:    string;
  desc:        string;
  color:       string;
  bg:          string;
  border:      string;
  questions:   number;
  timePerQ:    number;
  xpReward:    number;
  levelFilter: (id: number) => boolean;
}

const MODES: Mode[] = [
  {
    id:          "quiz",
    Icon:        Brain,
    label:       "Knowledge Duel",
    subtitle:    "10 questions · Mixed topics",
    desc:        "Face off on core trading knowledge. Whoever answers more correctly wins.",
    color:       "text-[#4ade80]",
    bg:          "bg-[rgba(74,222,128,0.07)]",
    border:      "border-[rgba(74,222,128,0.2)]",
    questions:   10,
    timePerQ:    20,
    xpReward:    80,
    levelFilter: () => true,
  },
  {
    id:          "chart",
    Icon:        BarChart2,
    label:       "Chart Challenge",
    subtitle:    "8 candle patterns · Read price",
    desc:        "Can you read price action better than your opponent? Candle-based questions only.",
    color:       "text-[#22d3ee]",
    bg:          "bg-[rgba(34,211,238,0.07)]",
    border:      "border-[rgba(34,211,238,0.2)]",
    questions:   8,
    timePerQ:    25,
    xpReward:    100,
    levelFilter: (id) => id >= 3,
  },
  {
    id:          "blitz",
    Icon:        Shuffle,
    label:       "Blitz Mode",
    subtitle:    "15 questions · 15s each",
    desc:        "All categories mixed. Fast, ruthless, and rewarding. First to finish wins.",
    color:       "text-[#f87171]",
    bg:          "bg-[rgba(248,113,113,0.07)]",
    border:      "border-[rgba(248,113,113,0.2)]",
    questions:   15,
    timePerQ:    15,
    xpReward:    120,
    levelFilter: () => true,
  },
  {
    id:          "fundamentals",
    Icon:        BookOpen,
    label:       "Fundamentals Duel",
    subtitle:    "10 questions · Macro analysis",
    desc:        "Macro, economic data, news impact, central banks. The real game behind the charts.",
    color:       "text-[#fbbf24]",
    bg:          "bg-[rgba(251,191,36,0.07)]",
    border:      "border-[rgba(251,191,36,0.2)]",
    questions:   10,
    timePerQ:    20,
    xpReward:    90,
    levelFilter: (id) => id <= 5,
  },
  {
    id:          "technicals",
    Icon:        TrendingUp,
    label:       "Technical Showdown",
    subtitle:    "12 questions · Pure TA",
    desc:        "Fibonacci, structure, SMC, order blocks. Pure technical analysis. No fundamentals allowed.",
    color:       "text-[#a78bfa]",
    bg:          "bg-[rgba(167,139,250,0.07)]",
    border:      "border-[rgba(167,139,250,0.2)]",
    questions:   12,
    timePerQ:    20,
    xpReward:    110,
    levelFilter: (id) => id >= 5,
  },
];

interface Opponent {
  type: "bot" | "friend";
  name: string;
  avatarColor: string;
  accuracy: number;
  country?: string;
  profile?: FriendProfile;
}

const BOT_OPPONENTS: Opponent[] = [
  { type: "bot", name: "TradeBot Alpha",  avatarColor: "#22d3ee", accuracy: 68 },
  { type: "bot", name: "MarketBot X",     avatarColor: "#f87171", accuracy: 74 },
  { type: "bot", name: "InstBot Pro",     avatarColor: "#a78bfa", accuracy: 82 },
  { type: "bot", name: "SmartMoney Bot",  avatarColor: "#fbbf24", accuracy: 58 },
];

function buildQuestions(mode: Mode) {
  const allQ: { prompt: string; options: string[]; correctIndex: number; explanation: string }[] = [];
  LEVELS.forEach(lvl => {
    if (mode.levelFilter(lvl.id)) {
      lvl.questions.forEach(q => allQ.push({ prompt: q.prompt, options: q.options, correctIndex: q.correctIndex, explanation: q.explanation }));
    }
  });
  const shuffled = allQ.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, mode.questions);
}

// ─── Mode Card ────────────────────────────────────────────────────────────────
function ModeCard({ mode, onSelect }: { mode: Mode; onSelect: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className={`relative flex gap-4 p-4 rounded-2xl border cursor-pointer transition-all hover:-translate-y-0.5 ${mode.bg} ${mode.border} hover:brightness-110`}
    >
      <div className={`w-11 h-11 rounded-xl ${mode.bg} border ${mode.border} flex items-center justify-center shrink-0`}>
        <mode.Icon className={`w-5 h-5 ${mode.color}`} strokeWidth={1.5} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-white font-bold text-sm">{mode.label}</p>
          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${mode.bg} ${mode.color} border ${mode.border}`}>
            +{mode.xpReward} XP
          </span>
        </div>
        <p className={`text-[10px] font-semibold mt-0.5 ${mode.color} opacity-70`}>{mode.subtitle}</p>
        <p className="text-white/40 text-xs mt-1 leading-snug">{mode.desc}</p>
      </div>
      <div className={`self-center shrink-0 ${mode.color} opacity-50`}>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </motion.div>
  );
}

// ─── Setup Screen ─────────────────────────────────────────────────────────────
function SetupScreen({
  mode, onBack, onStart,
}: {
  mode:    Mode;
  onBack:  () => void;
  onStart: (opp: Opponent) => void;
}) {
  const friends  = getFriends();
  const bots     = BOT_OPPONENTS;
  const allOpps  = [...bots, ...friends.map(f => ({ type: "friend" as const, name: f.name, avatarColor: f.avatarColor, accuracy: f.accuracy, country: f.country, profile: f }))];
  const [selected, setSelected] = useState<Opponent>(bots[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-5 px-4 py-6 max-w-md mx-auto w-full"
    >
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-white font-black text-lg">{mode.label}</h2>
          <p className="text-white/40 text-xs">{mode.subtitle}</p>
        </div>
      </div>

      {/* Mode info */}
      <div className={`flex gap-4 p-4 rounded-2xl ${mode.bg} border ${mode.border}`}>
        <div className="grid grid-cols-3 gap-3 w-full">
          {[
            { label: "Questions",  value: `${mode.questions}` },
            { label: "Time / Q",   value: `${mode.timePerQ}s` },
            { label: "XP Reward",  value: `+${mode.xpReward}` },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className={`text-xl font-black ${mode.color}`}>{s.value}</div>
              <div className="text-white/35 text-[10px] font-semibold uppercase tracking-wider mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Opponent select */}
      <div>
        <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-2.5">Choose Opponent</p>
        <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
          {allOpps.map((opp, i) => (
            <button
              key={i}
              onClick={() => setSelected(opp)}
              className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                selected === opp
                  ? "bg-[rgba(74,222,128,0.1)] border-[rgba(74,222,128,0.35)]"
                  : "bg-white/[0.03] border-white/[0.07] hover:border-white/[0.15]"
              }`}
            >
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0" style={{ backgroundColor: opp.avatarColor + "30", border: `2px solid ${opp.avatarColor}60` }}>
                {opp.type === "bot"
                  ? <Bot className="w-4 h-4" style={{ color: opp.avatarColor }} strokeWidth={1.8} />
                  : <span style={{ color: opp.avatarColor }}>{getInitials(opp.name)}</span>}
              </div>
              <div className="flex-1 text-left">
                <div className="text-white text-sm font-bold flex items-center gap-1.5">
                  {opp.name}
                  {opp.country && <span>{opp.country}</span>}
                </div>
                <div className="text-white/35 text-[10px] mt-0.5">
                  {opp.type === "bot" ? "AI Trader" : "Friend"} · {opp.accuracy}% accuracy
                </div>
              </div>
              {selected === opp && <CheckCircle2 className="w-4 h-4 text-[#4ade80]" strokeWidth={2} />}
            </button>
          ))}
        </div>
      </div>

      <Button variant="primary" size="lg" className="w-full" onClick={() => onStart(selected)}>
        <Swords className="w-5 h-5 mr-2" strokeWidth={1.8} />
        Start Battle
      </Button>
    </motion.div>
  );
}

// ─── Battle Screen ────────────────────────────────────────────────────────────
function BattleScreen({
  mode, opponent, onDone,
}: {
  mode:     Mode;
  opponent: Opponent;
  onDone:   (myScore: number, oppScore: number, questions: number, xp: number) => void;
}) {
  const questions = useRef(buildQuestions(mode)).current;
  const [qi,         setQi]         = useState(0);
  const [myScore,    setMyScore]    = useState(0);
  const [oppScore,   setOppScore]   = useState(0);
  const [feedback,   setFeedback]   = useState<{ chosen: number; correct: boolean } | null>(null);
  const [timeLeft,   setTimeLeft]   = useState(mode.timePerQ);
  const [exiting,    setExiting]    = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const q = questions[qi];

  const advance = useCallback(() => {
    const next = qi + 1;
    if (next >= questions.length) {
      const xp = Math.round((myScore / questions.length) * mode.xpReward);
      onDone(myScore, oppScore, questions.length, xp);
    } else {
      setExiting(true);
      setTimeout(() => {
        setQi(next);
        setFeedback(null);
        setTimeLeft(mode.timePerQ);
        setExiting(false);
      }, 280);
    }
  }, [qi, questions.length, myScore, oppScore, mode, onDone]);

  const handleAnswer = useCallback((i: number) => {
    if (feedback) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const correct = i === q.correctIndex;
    setFeedback({ chosen: i, correct });
    if (correct) {
      playCorrect();
      setMyScore(s => s + 1);
      incrementStats("totalAnswers");
      incrementStats("correctAnswers");
    } else {
      playWrong();
      incrementStats("totalAnswers");
    }
    // Bot answers based on its accuracy
    const botCorrect = Math.random() * 100 < opponent.accuracy;
    if (botCorrect) setOppScore(s => s + 1);
  }, [feedback, q, opponent.accuracy]);

  // Timer
  useEffect(() => {
    if (feedback) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleAnswer(-1);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [qi, feedback, handleAnswer]);

  const timerPct = (timeLeft / mode.timePerQ) * 100;

  const optClass = (i: number) => {
    if (!feedback) return "glass text-white hover:border-accent/40 active:scale-[0.98] cursor-pointer";
    if (i === q.correctIndex) return "bg-success/20 border-success text-green-300";
    if (i === feedback.chosen && !feedback.correct) return "bg-danger/20 border-danger text-red-300";
    return "bg-white/[0.03] border-white/[0.05] text-white/30";
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto px-4 py-5 gap-4 bg-[#040c0a]">
      {/* Scoreboard */}
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-[rgba(255,255,255,0.03)] border border-white/[0.07]">
        {/* You */}
        <div className="flex-1 text-center">
          <div className="text-[#4ade80] text-2xl font-black">{myScore}</div>
          <div className="text-white/40 text-[10px] font-semibold">You</div>
        </div>
        {/* VS + timer */}
        <div className="flex flex-col items-center gap-1">
          <div className="text-white/30 font-black text-xs uppercase">VS</div>
          <div className={`text-lg font-black tabular-nums ${timeLeft <= 5 ? "text-[#f87171]" : "text-white"}`}>
            {timeLeft}s
          </div>
          <div className="w-12 h-1.5 bg-white/[0.07] rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${timerPct}%` }}
              transition={{ duration: 0.3 }}
              className={`h-full rounded-full ${timerPct > 50 ? "bg-[#4ade80]" : timerPct > 20 ? "bg-amber-400" : "bg-[#f87171]"}`}
            />
          </div>
        </div>
        {/* Opponent */}
        <div className="flex-1 text-center">
          <div style={{ color: opponent.avatarColor }} className="text-2xl font-black">{oppScore}</div>
          <div className="text-white/40 text-[10px] font-semibold truncate max-w-[80px] mx-auto">{opponent.name.split(" ")[0]}</div>
        </div>
      </div>

      {/* Progress */}
      <ProgressBar current={qi} total={questions.length} color={`bg-[${mode.color}]`} />
      <div className="text-white/25 text-xs text-center -mt-2">Question {qi + 1} of {questions.length}</div>

      {/* Question */}
      <AnimatePresence mode="wait">
        {!exiting && (
          <motion.div
            key={qi}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col gap-4 flex-1"
          >
            <h2 className="text-lg font-black text-white leading-snug">{q.prompt}</h2>
            <div className="flex flex-col gap-2.5">
              {q.options.map((opt, i) => (
                <motion.button
                  key={i}
                  whileTap={!feedback ? { scale: 0.97 } : {}}
                  onClick={() => handleAnswer(i)}
                  disabled={!!feedback}
                  className={`w-full rounded-2xl px-4 py-3.5 text-left font-semibold text-sm transition-all duration-200 flex items-center gap-3 border ${optClass(i)}`}
                >
                  <span className="w-6 h-6 shrink-0 rounded-full border-2 border-current flex items-center justify-center text-[10px] font-black opacity-60">{i + 1}</span>
                  <span>{opt}</span>
                  {feedback && i === q.correctIndex && <CheckCircle2 className="w-4 h-4 ml-auto text-success shrink-0" strokeWidth={2.5} />}
                  {feedback && i === feedback.chosen && !feedback.correct && <XCircle className="w-4 h-4 ml-auto text-danger shrink-0" strokeWidth={2.5} />}
                </motion.button>
              ))}
            </div>
            {feedback && (
              <div className={`p-3 rounded-xl border text-xs leading-relaxed ${feedback.correct ? "bg-success/10 border-success/30 text-green-300" : "bg-danger/10 border-danger/30 text-red-300"}`}>
                {q.explanation}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue */}
      <div className="mt-auto">
        <AnimatePresence>
          {feedback && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Button variant={feedback.correct ? "success" : "danger"} size="lg" className="w-full" onClick={advance}>
                {qi + 1 >= questions.length ? "See Results →" : "Continue →"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Result Screen ────────────────────────────────────────────────────────────
function ResultScreen({
  myScore, oppScore, total, xpEarned, opponent, mode, onRematch, onHub,
}: {
  myScore:   number;
  oppScore:  number;
  total:     number;
  xpEarned:  number;
  opponent:  Opponent;
  mode:      Mode;
  onRematch: () => void;
  onHub:     () => void;
}) {
  const won  = myScore > oppScore;
  const draw = myScore === oppScore;
  useEffect(() => { if (won) { playLevelComplete(); } }, [won]);

  const confettiColors = ["#4ade80", "#22d3ee", "#fbbf24", "#a78bfa"];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center min-h-screen px-6 gap-5 max-w-md mx-auto text-center relative"
    >
      {won && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: -10, x: `${5 + i * 6.5}%` }}
              animate={{ opacity: [0, 1, 0], y: "100vh", rotate: Math.random() * 540 }}
              transition={{ delay: i * 0.07, duration: 2, ease: "easeIn" }}
              className="absolute top-0 w-2 h-2 rounded-sm"
              style={{ backgroundColor: confettiColors[i % 4] }}
            />
          ))}
        </div>
      )}

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
        className={`w-24 h-24 rounded-2xl flex items-center justify-center text-5xl ${
          won  ? "bg-[rgba(74,222,128,0.15)] border border-[rgba(74,222,128,0.4)] shadow-[0_0_40px_rgba(74,222,128,0.3)]" :
          draw ? "bg-[rgba(251,191,36,0.12)] border border-[rgba(251,191,36,0.35)]" :
                 "bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)]"
        }`}
      >
        {won ? <Trophy className="w-12 h-12 text-[#4ade80]" strokeWidth={1.5} /> : draw ? <Star className="w-12 h-12 text-amber-400" strokeWidth={1.5} /> : <Swords className="w-12 h-12 text-[#f87171]" strokeWidth={1.5} />}
      </motion.div>

      <div>
        <h2 className={`text-3xl font-black ${won ? "text-[#4ade80]" : draw ? "text-amber-400" : "text-[#f87171]"}`}>
          {won ? "Victory!" : draw ? "Draw!" : "Defeat"}
        </h2>
        <p className="text-white/50 mt-1 text-sm font-normal">
          {won ? "You outtraded the opponent!" : draw ? "An even match — well fought!" : "Learn, adapt, come back stronger."}
        </p>
      </div>

      {/* Score comparison */}
      <div className="w-full flex items-center gap-4 p-4 rounded-2xl glass border border-white/[0.07]">
        <div className="flex-1 text-center">
          <div className="text-3xl font-black text-[#4ade80]">{myScore}/{total}</div>
          <div className="text-white/40 text-xs mt-1">You</div>
        </div>
        <div className="text-white/20 font-black text-sm">VS</div>
        <div className="flex-1 text-center">
          <div className="text-3xl font-black" style={{ color: opponent.avatarColor }}>{oppScore}/{total}</div>
          <div className="text-white/40 text-xs mt-1">{opponent.name.split(" ")[0]}</div>
        </div>
      </div>

      {/* Stats */}
      <div className="w-full grid grid-cols-3 gap-3">
        {[
          { val: `${Math.round((myScore/total)*100)}%`, label: "Accuracy",   color: "text-accent" },
          { val: `${Math.abs(myScore - oppScore)}`,     label: "Margin",     color: "text-amber-400" },
          { val: `+${xpEarned}`,                        label: "XP Earned",  color: "text-[#22d3ee]" },
        ].map(s => (
          <div key={s.label} className="glass rounded-2xl p-4">
            <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
            <div className="text-white/35 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="w-full flex flex-col gap-2.5">
        <Button variant="success" size="lg" className="w-full" onClick={onRematch}>
          Rematch →
        </Button>
        <Button variant="ghost" size="lg" className="w-full" onClick={onHub}>
          Back to Battle Arena
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Challenges Root ──────────────────────────────────────────────────────────
export default function Challenges({ onBack }: { onBack: () => void }) {
  const [screen,   setScreen]   = useState<Screen>("hub");
  const [selMode,  setSelMode]  = useState<Mode>(MODES[0]);
  const [opponent, setOpponent] = useState<Opponent | null>(null);
  const [result,   setResult]   = useState({ myScore: 0, oppScore: 0, total: 0, xpEarned: 0 });
  const [battleKey, setBattleKey] = useState(0);

  const handleStart = (opp: Opponent) => { setOpponent(opp); setScreen("battle"); };
  const handleDone = (my: number, opp: number, total: number, xp: number) => {
    setResult({ myScore: my, oppScore: opp, total, xpEarned: xp });
    setScreen("result");
  };
  const handleRematch = () => { setBattleKey(k => k + 1); setScreen("battle"); };

  return (
    <div className="min-h-screen bg-[#040c0a] relative overflow-x-hidden">
      <Fireflies count={35} />

      <AnimatePresence mode="wait">
        {/* ─── Hub ────────────────────────────────────────────────── */}
        {screen === "hub" && (
          <motion.div
            key="hub"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-6 max-w-md mx-auto"
          >
            {/* Header */}
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-white font-black text-xl">Battle Arena</h1>
                <p className="text-white/35 text-xs">Compete · Learn · Dominate</p>
              </div>
              <div className="ml-auto w-10 h-10 rounded-xl bg-[rgba(167,139,250,0.1)] border border-[rgba(167,139,250,0.25)] flex items-center justify-center">
                <Swords className="w-5 h-5 text-purple-400" strokeWidth={1.5} />
              </div>
            </div>

            {/* Active battles notice */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.14)]">
              <div className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
              <p className="text-white/50 text-xs">
                <span className="text-[#4ade80] font-bold">{Math.floor(Math.random() * 40) + 12} traders</span> currently in battles worldwide
              </p>
            </div>

            {/* Mode list */}
            <div>
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-3">Choose Your Battle Mode</p>
              <div className="flex flex-col gap-3">
                {MODES.map((mode, i) => (
                  <motion.div key={mode.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                    <ModeCard mode={mode} onSelect={() => { setSelMode(mode); setScreen("setup"); }} />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Quick stats */}
            <div className="glass rounded-2xl p-4 border border-white/[0.06]">
              <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest mb-3">Your Battle Stats</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { val: "—", label: "Battles Won",  color: "text-[#4ade80]" },
                  { val: "—", label: "Win Rate",     color: "text-amber-400" },
                  { val: "—", label: "Best Streak",  color: "text-[#22d3ee]" },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <div className={`text-xl font-black ${s.color}`}>{s.val}</div>
                    <div className="text-white/30 text-[10px] mt-0.5 font-medium">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── Setup ──────────────────────────────────────────────── */}
        {screen === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-10">
            <SetupScreen mode={selMode} onBack={() => setScreen("hub")} onStart={handleStart} />
          </motion.div>
        )}

        {/* ─── Battle ─────────────────────────────────────────────── */}
        {screen === "battle" && opponent && (
          <motion.div key={`battle-${battleKey}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-10">
            <BattleScreen mode={selMode} opponent={opponent} onDone={handleDone} />
          </motion.div>
        )}

        {/* ─── Result ─────────────────────────────────────────────── */}
        {screen === "result" && opponent && (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative z-10">
            <ResultScreen
              myScore={result.myScore}
              oppScore={result.oppScore}
              total={result.total}
              xpEarned={result.xpEarned}
              opponent={opponent}
              mode={selMode}
              onRematch={handleRematch}
              onHub={() => setScreen("hub")}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
