import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fireflies, Button } from "../components/shared";
import { LESSONS, type LessonData } from "../data/lessons";
import { playClick } from "../utils/sounds";

// ─── Icons ────────────────────────────────────────────────────────────────────
function IconBack() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  );
}
function IconCheck() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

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
          ? "bg-[#0D1F0D] border-[rgba(74,222,128,0.5)] shadow-[0_0_20px_rgba(74,222,128,0.1)]"
          : "bg-[#0a120a] border-[rgba(74,222,128,0.1)] hover:border-[rgba(74,222,128,0.25)] hover:bg-[#0D1F0D]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-all ${
          active ? "bg-[rgba(74,222,128,0.15)] shadow-[0_0_12px_rgba(74,222,128,0.2)]" : "bg-[rgba(74,222,128,0.06)]"
        }`}>
          {section.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-black text-base leading-tight transition-colors ${active ? "text-white" : "text-white/70"}`}>
            {section.title}
          </h3>
        </div>
        <div className={`text-white/30 transition-transform duration-300 ${active ? "rotate-180" : ""}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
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
              <div className="h-px bg-[rgba(74,222,128,0.1)]" />
              <p className="text-white/70 text-sm leading-relaxed">{section.body}</p>
              {section.highlight && (
                <div className="flex gap-2 p-3 rounded-xl bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.2)]">
                  <span className="text-[#4ade80] text-lg shrink-0">💡</span>
                  <p className="text-[#4ade80] font-bold text-sm leading-snug">{section.highlight}</p>
                </div>
              )}
              {section.example && (
                <div className="flex gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/10">
                  <span className="text-amber-400 text-base shrink-0">📌</span>
                  <div>
                    <span className="text-amber-400 text-[10px] font-black uppercase tracking-widest">Example</span>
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

  const toggleSection = (i: number) => {
    setActiveSection(prev => prev === i ? null : i);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#060D06] via-[#071007] to-[#0a1a0a] relative overflow-x-hidden">
      <Fireflies />

      <div className="relative z-10 max-w-lg mx-auto w-full px-4 py-6 flex flex-col gap-5 pb-32">

        {/* Top bar */}
        <div className="flex items-center gap-3">
          <button onClick={() => { playClick(); onBack(); }}
            className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
            <IconBack />
          </button>
          <div className="flex-1">
            <div className="text-xs font-bold text-[#4ade80] uppercase tracking-widest">Beginner · Level {levelId}</div>
          </div>
          <div className="text-xs text-white/30 font-semibold">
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
            transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
            className="text-7xl mb-4 jungle-glow"
          >
            {lesson.emoji}
          </motion.div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.25)] text-[#4ade80] text-[10px] font-black uppercase tracking-widest mb-2">
            ⚡ {lesson.xpReward} XP
          </div>
          <h1 className="text-3xl font-black text-white text-glow-accent leading-tight">{lesson.title}</h1>
          <p className="text-white/40 mt-2 text-sm">{lesson.subtitle}</p>
        </motion.div>

        {/* Coach Quote */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.4 }}
          className="relative rounded-2xl bg-gradient-to-br from-[#0D1F0D]/80 to-[#060D06] border border-[rgba(74,222,128,0.2)] p-4 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#4ade80] to-[#22c55e] rounded-l-2xl" />
          <div className="pl-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-base">🎙️</span>
              <span className="text-[9px] font-black uppercase tracking-widest text-[#4ade80]">Coach Says</span>
            </div>
            <p className="text-white/80 text-sm leading-relaxed italic">"{lesson.coachQuote}"</p>
            <p className="text-[#4ade80]/50 text-[10px] font-bold mt-2">— {lesson.coachAuthor}</p>
          </div>
        </motion.div>

        {/* What You'll Learn */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.4 }}
          className="bg-[rgba(74,222,128,0.06)] border border-[rgba(74,222,128,0.2)] rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🎯</span>
            <h2 className="font-black text-white text-base">What you'll learn</h2>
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
                <div className="w-5 h-5 rounded-full bg-[rgba(74,222,128,0.2)] border border-[rgba(74,222,128,0.4)] flex items-center justify-center shrink-0 mt-0.5 text-[#4ade80]">
                  <IconCheck />
                </div>
                <span className="text-white/75 text-sm leading-snug">{item}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Sections */}
        <div className="flex flex-col gap-3">
          <h2 className="text-xs font-black uppercase tracking-widest text-white/30">Lesson Content</h2>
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
          className="bg-[#0D1F0D] border border-[rgba(74,222,128,0.15)] rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">📌</span>
            <h2 className="font-black text-white text-base">Key Rules to Remember</h2>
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
                <div className="w-5 h-5 rounded-full bg-[rgba(74,222,128,0.15)] flex items-center justify-center text-xs font-black text-[#4ade80] shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <span className="text-white/65 text-sm leading-snug">{rule}</span>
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
        className="fixed bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-[#060D06] via-[#060D06]/95 to-transparent"
      >
        <div className="max-w-lg mx-auto">
          <Button
            variant="success"
            size="lg"
            className="w-full text-lg tracking-wide shadow-[0_0_30px_rgba(74,222,128,0.35)]"
            onClick={() => { playClick(); onStartQuiz(); }}
          >
            Start Quiz →
          </Button>
          <p className="text-center text-white/25 text-xs mt-2">
            {lesson.sections.length} sections covered · {Math.ceil(lesson.sections.length * 1.5)} min read
          </p>
        </div>
      </motion.div>
    </div>
  );
}
