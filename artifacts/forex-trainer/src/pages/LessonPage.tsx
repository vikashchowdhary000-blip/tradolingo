import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronDown, Check, Mic, Target, Bookmark,
  TrendingUp, BarChart2, BookOpen, Layers, Zap, ShieldCheck,
  LineChart, Brain, Compass, Scale, Clock
} from "lucide-react";
import { Fireflies, Button } from "../components/shared";
import { LESSONS, type LessonData } from "../data/lessons";
import { playClick } from "../utils/sounds";

// ─── Level icon map ───────────────────────────────────────────────────────────

const LEVEL_ICONS: Record<number, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  0:  TrendingUp,
  1:  BarChart2,
  2:  LineChart,
  3:  Layers,
  4:  BookOpen,
  5:  Brain,
  6:  ShieldCheck,
  7:  Compass,
  8:  Zap,
  9:  Scale,
  10: Clock,
};

// ─── Section card ─────────────────────────────────────────────────────────────

function SectionCard({ section, index, active, onClick }: {
  section: LessonData["sections"][0];
  index:   number;
  active:  boolean;
  onClick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      onClick={() => { playClick(); onClick(); }}
      className={`rounded-2xl border cursor-pointer transition-all duration-300 overflow-hidden ${
        active
          ? "bg-[#0D1F0D] border-[rgba(74,222,128,0.45)] shadow-[0_0_20px_rgba(74,222,128,0.08)]"
          : "bg-[#0a120a] border-[rgba(74,222,128,0.08)] hover:border-[rgba(74,222,128,0.22)] hover:bg-[#0D1F0D]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all tabular-nums ${
          active ? "bg-[rgba(74,222,128,0.12)] text-[#4ade80]" : "bg-[rgba(74,222,128,0.05)] text-white/30"
        }`}>
          {String(index + 1).padStart(2, "0")}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-sm leading-tight transition-colors ${active ? "text-white" : "text-white/65"}`}>
            {section.title}
          </h3>
        </div>
        <div className={`text-white/30 transition-transform duration-300 shrink-0 ${active ? "rotate-180" : ""}`}>
          <ChevronDown className="w-4 h-4" strokeWidth={2} />
        </div>
      </div>

      {/* Expanded content */}
      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 flex flex-col gap-3">
              <div className="h-px bg-[rgba(74,222,128,0.08)]" />
              <p className="text-white/70 text-sm leading-relaxed">{section.body}</p>
              {section.highlight && (
                <div className="flex gap-2 p-3 rounded-xl bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.18)]">
                  <div className="w-5 h-5 rounded-md bg-[rgba(74,222,128,0.15)] flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-3 h-3 text-[#4ade80]" strokeWidth={2} />
                  </div>
                  <p className="text-[#4ade80] font-semibold text-sm leading-snug">{section.highlight}</p>
                </div>
              )}
              {section.example && (
                <div className="flex gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <div className="w-5 h-5 rounded-md bg-amber-400/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Bookmark className="w-3 h-3 text-amber-400" strokeWidth={2} />
                  </div>
                  <div>
                    <span className="text-amber-400 text-[9px] font-semibold uppercase tracking-widest">Example</span>
                    <p className="text-white/50 text-sm leading-snug mt-0.5">{section.example}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  levelId:     number;
  onBack:      () => void;
  onStartQuiz: () => void;
}

export default function LessonPage({ levelId, onBack, onStartQuiz }: Props) {
  const lesson = LESSONS.find(l => l.levelId === levelId);
  const [activeSection, setActiveSection] = useState<number | null>(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  if (!lesson) {
    onStartQuiz();
    return null;
  }

  const LevelIcon = LEVEL_ICONS[levelId] ?? BookOpen;

  const toggleSection = (i: number) => {
    setActiveSection(prev => prev === i ? null : i);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#040c0a] relative overflow-x-hidden">
      <Fireflies count={35} />

      <div className="relative z-10 max-w-lg mx-auto w-full px-4 py-6 flex flex-col gap-5 pb-32">

        {/* Top bar */}
        <div className="flex items-center gap-3">
          <button onClick={() => { playClick(); onBack(); }}
            className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
            <ChevronLeft className="w-6 h-6" strokeWidth={2} />
          </button>
          <div className="flex-1">
            <div className="text-xs font-semibold text-[#4ade80] uppercase tracking-widest">Beginner · Level {levelId}</div>
          </div>
          <div className="text-xs text-white/30 font-medium">
            {lesson.sections.length} sections
          </div>
        </div>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center py-4"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.4, delay: 0.1 }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[rgba(74,222,128,0.15)] to-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.3)] flex items-center justify-center mx-auto mb-4 shadow-[0_0_30px_rgba(74,222,128,0.15)]"
          >
            <LevelIcon className="w-9 h-9 text-[#4ade80]" strokeWidth={1.5} />
          </motion.div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.22)] text-[#4ade80] text-[10px] font-semibold uppercase tracking-widest mb-2">
            <Zap className="w-3 h-3" strokeWidth={2} /> {lesson.xpReward} XP
          </div>
          <h1 className="text-3xl font-black text-white leading-tight">{lesson.title}</h1>
          <p className="text-white/40 mt-2 text-sm font-normal">{lesson.subtitle}</p>
        </motion.div>

        {/* Coach Quote */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.4 }}
          className="relative rounded-2xl bg-gradient-to-br from-[#0D1F0D]/80 to-[#060D06] border border-[rgba(74,222,128,0.18)] p-4 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#4ade80] to-[#22c55e] rounded-l-2xl" />
          <div className="pl-3">
            <div className="flex items-center gap-2 mb-2">
              <Mic className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={1.5} />
              <span className="text-[9px] font-semibold uppercase tracking-widest text-[#4ade80]">Coach Says</span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed italic font-normal">"{lesson.coachQuote}"</p>
            <p className="text-[#4ade80]/50 text-[10px] font-medium mt-2">— {lesson.coachAuthor}</p>
          </div>
        </motion.div>

        {/* What You'll Learn */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.4 }}
          className="bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.18)] rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-[rgba(74,222,128,0.10)] flex items-center justify-center">
              <Target className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={1.5} />
            </div>
            <h2 className="font-bold text-white text-sm">What you'll learn</h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {lesson.willLearn.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22 + i * 0.06 }}
                className="flex items-start gap-2.5"
              >
                <div className="w-4.5 h-4.5 rounded-full bg-[rgba(74,222,128,0.15)] border border-[rgba(74,222,128,0.35)] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5 text-[#4ade80]" strokeWidth={2.5} />
                </div>
                <span className="text-white/70 text-sm leading-snug">{item}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Sections */}
        <div className="flex flex-col gap-3">
          <h2 className="text-[10px] font-semibold uppercase tracking-widest text-white/25">Lesson Content</h2>
          {lesson.sections.map((section, i) => (
            <SectionCard
              key={i}
              section={section}
              index={i}
              active={activeSection === i}
              onClick={() => toggleSection(i)}
            />
          ))}
        </div>

        {/* Key Rules */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="bg-[#0D1F0D] border border-[rgba(74,222,128,0.12)] rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-[rgba(74,222,128,0.10)] flex items-center justify-center">
              <Bookmark className="w-3.5 h-3.5 text-[#4ade80]" strokeWidth={1.5} />
            </div>
            <h2 className="font-bold text-white text-sm">Key Rules to Remember</h2>
          </div>
          <div className="flex flex-col gap-3">
            {lesson.keyRules.map((rule, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.07 }}
                className="flex items-start gap-3"
              >
                <div className="w-5 h-5 rounded-md bg-[rgba(74,222,128,0.12)] flex items-center justify-center text-[10px] font-bold text-[#4ade80] shrink-0 mt-0.5 tabular-nums">
                  {i + 1}
                </div>
                <span className="text-white/60 text-sm leading-snug">{rule}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div ref={bottomRef} />
      </div>

      {/* Sticky CTA */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-[#040c0a] via-[#040c0a]/95 to-transparent"
      >
        <div className="max-w-lg mx-auto">
          <Button
            variant="success"
            size="lg"
            className="w-full text-base tracking-wide shadow-[0_0_30px_rgba(74,222,128,0.30)]"
            onClick={() => { playClick(); onStartQuiz(); }}
          >
            Start Quiz
          </Button>
          <p className="text-center text-white/20 text-xs mt-2 font-normal">
            {lesson.sections.length} sections covered · {Math.ceil(lesson.sections.length * 1.5)} min read
          </p>
        </div>
      </motion.div>
    </div>
  );
}
