import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Phone, Heart, TrendingDown, Users, AlertTriangle, Zap } from "lucide-react";

// ─── Typewriter hook ──────────────────────────────────────────────────────────

function useTypewriter(text: string, speed = 26) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone]           = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    timer.current = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(timer.current!);
        setDone(true);
      }
    }, speed);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [text, speed]);

  return { displayed, done };
}

// ─── Animated wallet counter ──────────────────────────────────────────────────

function WalletHUD({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current === value) return;
    const from = prev.current;
    const to   = value;
    const dur  = 1100;
    const t0   = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    prev.current = value;
  }, [value]);

  const color = display === 0 ? "#f87171" : display < 400 ? "#fbbf24" : "#4ade80";

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="text-[9px] tracking-[0.3em] uppercase font-semibold text-white/25">WALLET</div>
      <motion.div
        className="font-orbitron text-2xl font-bold tabular-nums"
        style={{ color, textShadow: `0 0 18px ${color}55` }}
        animate={display < prev.current + 1 ? { scale: [1, 1.14, 1] } : {}}
        transition={{ duration: 0.35 }}
      >
        ${display.toLocaleString()}
      </motion.div>
    </div>
  );
}

// ─── Game data ────────────────────────────────────────────────────────────────

interface Choice {
  label: string;
  sub: string;
  cost: number | "ALL";
  marketBurn?: number | "ALL";
  consequence: string;
  consequenceSub: string;
}

interface Decision {
  id: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>;
  accent: string;
  bg: string;
  title: string;
  lines: string[];
  choices: Choice[];
}

const DECISIONS: Decision[] = [
  {
    id: "d1",
    Icon: Phone,
    accent: "#fb923c",
    bg: "from-[#140a00] to-[#040c0a]",
    title: "The Midnight Call",
    lines: [
      "Aryan messages at 2:17 AM.",
      '"Vikash bhai… I\'m completely ruined."',
      '"Sister\'s wedding. I have nothing left. Please."',
    ],
    choices: [
      {
        label: "Give him everything he needs",
        sub: "Transfer $600 immediately",
        cost: 600,
        consequence: "He sent it before she could protest.",
        consequenceSub: "His wallet bled. His conscience didn't.",
      },
      {
        label: "Give half — protect your capital",
        sub: "Transfer $300, keep $300",
        cost: 300,
        consequence: "Half a friend. That's what Vikash felt he became.",
        consequenceSub: "Aryan thanked him. Vikash couldn't meet his own eyes in the mirror.",
      },
      {
        label: "Promise to help tomorrow",
        sub: "Keep wallet intact. Lose trust.",
        cost: 0,
        consequence: "Aryan's reply came three days later.",
        consequenceSub: "One word: \"Fine.\" They never spoke again.",
      },
    ],
  },
  {
    id: "d2",
    Icon: Heart,
    accent: "#818cf8",
    bg: "from-[#07070f] to-[#040c0a]",
    title: "Family vs. The Market",
    lines: [
      "XAU/USD. A perfect 4R setup. Right now.",
      "His phone rings. His mother's voice.",
      '"Beta, those tests… I don\'t want to be a burden."',
    ],
    choices: [
      {
        label: "Family first. Always.",
        sub: "Close charts. Pay $350 for her treatment.",
        cost: 350,
        consequence: "He closed the charts. Some things matter more than pips.",
        consequenceSub: "She cried. He pretended he didn't.",
      },
      {
        label: "Take the trade — it'll be quick",
        sub: "5 minutes. What could go wrong?",
        cost: 0,
        marketBurn: 320,
        consequence: "Stop loss hit before he could even call her back.",
        consequenceSub: "Lost the trade. And her call went to voicemail.",
      },
      {
        label: "Try to manage both at once",
        sub: "Talk to her while trading",
        cost: 300,
        marketBurn: 220,
        consequence: "Distracted, he lost both.",
        consequenceSub: "The market took his focus. He missed what she was really saying.",
      },
    ],
  },
  {
    id: "d3",
    Icon: Users,
    accent: "#22d3ee",
    bg: "from-[#030e12] to-[#040c0a]",
    title: "The Last Stand",
    lines: [
      "A DM from a stranger at midnight.",
      '"Sir, your one post changed my entire life."',
      '"I just need a start. One chance. Please."',
    ],
    choices: [
      {
        label: "Give him everything I have left",
        sub: "All remaining funds",
        cost: "ALL",
        consequence: "He typed: \"Here's everything I have. Make it count.\"",
        consequenceSub: "Vikash closed the app. His own account read: $0.00.",
      },
      {
        label: "Give half — keep some for myself",
        sub: "Split it. Be responsible.",
        cost: 0,
        marketBurn: "ALL",
        consequence: "While helping, a news spike wiped what remained.",
        consequenceSub: "He tried to do right by everyone. The market had other plans.",
      },
      {
        label: "Focus on myself for once",
        sub: "Say no. Protect yourself.",
        cost: 0,
        marketBurn: "ALL",
        consequence: "He chose himself. A flash crash chose him back.",
        consequenceSub: "The market doesn't care about decisions. It never did.",
      },
    ],
  },
];

const GAMEOVER_LINES = [
  "He helped everyone…",
  "But when he needed help…",
  "There was nothing left.",
];

// ─── Scanline background ──────────────────────────────────────────────────────

function ACBackground({ accent }: { accent: string }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Deep ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-10"
        style={{ background: accent }} />
      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.028]"
        style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.6) 1px,transparent 1px),linear-gradient(90deg,rgba(74,222,128,0.6) 1px,transparent 1px)", backgroundSize: "36px 36px" }} />
      {/* Animus scan line */}
      <motion.div
        className="absolute left-0 right-0 h-[2px] pointer-events-none"
        style={{ background: `linear-gradient(90deg,transparent,${accent}30,transparent)` }}
        animate={{ y: ["-5vh", "110vh"] }}
        transition={{ duration: 7, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
      />
      {/* Corner brackets */}
      <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 rounded-tl" style={{ borderColor: accent + "40" }} />
      <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 rounded-tr" style={{ borderColor: accent + "40" }} />
      <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 rounded-bl" style={{ borderColor: accent + "40" }} />
      <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 rounded-br" style={{ borderColor: accent + "40" }} />
    </div>
  );
}

// ─── Typewriter line ──────────────────────────────────────────────────────────

function TWLine({ text, delay = 0, speed = 26, className = "" }: {
  text: string; delay?: number; speed?: number; className?: string;
}) {
  const [active, setActive] = useState(false);
  const { displayed, done } = useTypewriter(active ? text : "", speed);

  useEffect(() => {
    const t = setTimeout(() => setActive(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <span className={className}>
      {active ? displayed : ""}
      {active && !done && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="inline-block w-0.5 h-[1em] align-middle ml-0.5 rounded-sm"
          style={{ background: "currentColor" }}
        />
      )}
    </span>
  );
}

// ─── Choice button ────────────────────────────────────────────────────────────

function ChoiceBtn({ choice, accent, onClick, disabled }: {
  choice: Choice; accent: string; onClick: () => void; disabled: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className="w-full text-left p-4 rounded-xl transition-all group relative overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: `1px solid rgba(255,255,255,0.08)`,
      }}
      whileHover={{ scale: 1.01, borderColor: accent + "55" }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Hover sweep */}
      <motion.div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: `linear-gradient(90deg,${accent}08,${accent}04,transparent)` }}
      />
      {/* Corner accent */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t border-l transition-colors duration-200"
        style={{ borderColor: accent + "30" }} />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r transition-colors duration-200"
        style={{ borderColor: accent + "20" }} />

      <div className="font-semibold text-white/90 text-sm leading-snug mb-1 tracking-wide font-rajdhani">
        {choice.label}
      </div>
      <div className="text-white/35 text-xs tracking-wide">{choice.sub}</div>
    </motion.button>
  );
}

// ─── Decision scene ───────────────────────────────────────────────────────────

function DecisionScene({ decision, wallet, onChoice }: {
  decision: Decision; wallet: number; onChoice: (idx: number) => void;
}) {
  const [linesVisible, setLinesVisible] = useState(false);
  const [choicesVisible, setChoicesVisible] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const totalDelay = decision.lines.reduce((acc, l) => acc + l.length * 26 + 400, 0);

  useEffect(() => {
    setLinesVisible(false);
    setChoicesVisible(false);
    setChosen(null);
    const t1 = setTimeout(() => setLinesVisible(true), 100);
    const t2 = setTimeout(() => setChoicesVisible(true), totalDelay + 300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [decision.id]);

  const handleChoice = (idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    setTimeout(() => onChoice(idx), 600);
  };

  let cumDelay = 0;

  return (
    <div className={`relative flex flex-col min-h-[92dvh] bg-gradient-to-b ${decision.bg} overflow-hidden`}>
      <ACBackground accent={decision.accent} />

      {/* HUD */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: decision.accent + "18", border: `1px solid ${decision.accent}35` }}>
            <decision.Icon className="w-4 h-4" style={{ color: decision.accent }} strokeWidth={1.8} />
          </div>
          <div>
            <div className="text-[9px] tracking-[0.25em] uppercase text-white/30 font-rajdhani">Mission</div>
            <div className="text-white/80 text-xs font-bold tracking-wider font-rajdhani">{decision.title}</div>
          </div>
        </div>
        <WalletHUD value={wallet} />
      </div>

      {/* Story lines */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-6 pb-4 gap-5">
        {linesVisible && (
          <div className="rounded-2xl p-5 flex flex-col gap-3"
            style={{ background: "rgba(255,255,255,0.025)", border: `1px solid ${decision.accent}18` }}>
            {decision.lines.map((line, i) => {
              const delay = cumDelay;
              cumDelay += line.length * 26 + 400;
              return (
                <p key={i} className="text-white/85 text-sm leading-relaxed tracking-wide font-rajdhani">
                  <TWLine text={line} delay={delay} />
                </p>
              );
            })}
          </div>
        )}

        {/* Choices */}
        <AnimatePresence>
          {choicesVisible && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-2.5"
            >
              <div className="text-[9px] tracking-[0.3em] uppercase text-white/30 mb-1 font-rajdhani">
                — Choose your path —
              </div>
              {decision.choices.map((choice, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.12 }}
                >
                  <ChoiceBtn
                    choice={choice}
                    accent={decision.accent}
                    onClick={() => handleChoice(i)}
                    disabled={chosen !== null}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div className="relative z-10 flex justify-center gap-2 pb-5">
        {DECISIONS.map((d, i) => {
          const thisIdx = DECISIONS.findIndex(x => x.id === decision.id);
          return (
            <div key={d.id} className="h-1 rounded-full transition-all duration-500"
              style={{
                width: i === thisIdx ? 20 : 8,
                background: i <= thisIdx ? decision.accent : "rgba(255,255,255,0.12)",
              }} />
          );
        })}
      </div>
    </div>
  );
}

// ─── Consequence interstitial ─────────────────────────────────────────────────

function ConsequenceScene({ text, sub, accent, bg }: {
  text: string; sub: string; accent: string; bg: string; onDone: () => void;
}) {
  const { displayed: t1, done: d1 } = useTypewriter(text, 30);
  const { displayed: t2 }           = useTypewriter(d1 ? sub : "", 22);

  return (
    <div className={`relative flex flex-col items-center justify-center min-h-[92dvh] bg-gradient-to-b ${bg} px-8`}>
      <ACBackground accent={accent} />
      <div className="relative z-10 text-center max-w-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
          style={{ background: accent + "15", border: `1px solid ${accent}30` }}
        >
          <AlertTriangle className="w-7 h-7" style={{ color: accent }} strokeWidth={1.5} />
        </motion.div>
        <p className="text-white font-bold text-lg leading-snug mb-3 font-rajdhani tracking-wide min-h-[2.5em]">{t1}</p>
        <p className="text-white/45 text-sm leading-relaxed font-rajdhani min-h-[3em]">{t2}</p>
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="mt-8 text-[10px] tracking-[0.3em] uppercase font-rajdhani"
          style={{ color: accent + "60" }}
        >
          Advancing…
        </motion.div>
      </div>
    </div>
  );
}

// ─── Cinematic Game Over ──────────────────────────────────────────────────────

function GameOverScene({ onClose }: { onClose: () => void }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [showCTA, setShowCTA]   = useState(false);

  const advanceLine = useCallback(() => {
    setLineIdx(i => {
      if (i < GAMEOVER_LINES.length - 1) return i + 1;
      return i;
    });
  }, []);

  // Auto-advance lines then show CTA
  useEffect(() => {
    const delays = [2600, 2600, 2800];
    let total = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < GAMEOVER_LINES.length - 1; i++) {
      total += delays[i];
      const t = setTimeout(() => advanceLine(), total);
      timers.push(t);
    }
    total += delays[GAMEOVER_LINES.length - 1] + 400;
    const t2 = setTimeout(() => setShowCTA(true), total);
    timers.push(t2);
    return () => timers.forEach(clearTimeout);
  }, [advanceLine]);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[92dvh] bg-gradient-to-b from-[#1a0303] to-[#040c0a] px-8 overflow-hidden">
      {/* Red ambient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-15"
          style={{ background: "#f87171" }} />
        <div className="absolute inset-0 opacity-[0.025]"
          style={{ backgroundImage: "linear-gradient(rgba(248,113,113,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(248,113,113,0.5) 1px,transparent 1px)", backgroundSize: "36px 36px" }} />
        <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-[rgba(248,113,113,0.3)] rounded-tl" />
        <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-[rgba(248,113,113,0.3)] rounded-tr" />
        <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-[rgba(248,113,113,0.3)] rounded-bl" />
        <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-[rgba(248,113,113,0.3)] rounded-br" />
      </div>

      <button onClick={onClose}
        className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-white/30 hover:text-white/70 transition-all">
        <X className="w-3.5 h-3.5" strokeWidth={2} />
      </button>

      <div className="relative z-10 flex flex-col items-center text-center max-w-xs gap-8">
        {/* GAME OVER title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="font-orbitron text-3xl font-black tracking-[0.2em] text-[#f87171]"
            animate={{ textShadow: ["0 0 20px rgba(248,113,113,0.4)", "0 0 45px rgba(248,113,113,0.7)", "0 0 20px rgba(248,113,113,0.4)"] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            GAME OVER
          </motion.div>
          <div className="mt-1.5 font-orbitron text-sm tracking-[0.25em] text-white/25">WALLET: $0.00</div>
        </motion.div>

        {/* Story lines */}
        <div className="flex flex-col gap-4 w-full">
          {GAMEOVER_LINES.map((line, i) => (
            <AnimatePresence key={i}>
              {lineIdx >= i && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="font-rajdhani tracking-widest font-semibold"
                  style={{
                    fontSize: i === 2 ? "1.3rem" : "1rem",
                    color: i === 2 ? "#fff" : "rgba(255,255,255,0.55)",
                    letterSpacing: "0.06em",
                  }}
                >
                  <TWLine text={line} speed={35} />
                </motion.p>
              )}
            </AnimatePresence>
          ))}
        </div>

        {/* CTA */}
        <AnimatePresence>
          {showCTA && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", bounce: 0.3 }}
              className="w-full flex flex-col gap-3"
            >
              <div className="h-px w-full" style={{ background: "linear-gradient(90deg,transparent,rgba(248,113,113,0.3),transparent)" }} />
              <p className="text-white/30 text-xs tracking-wide font-rajdhani">
                Tradolingo is free. Built with the same hustle Vikash had.
              </p>
              <a
                href="https://buymeacoffee.com/tradolingo"
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center justify-center gap-3 w-full py-4 rounded-xl font-black tracking-wide overflow-hidden transition-all active:scale-[0.97]"
                style={{
                  background: "linear-gradient(135deg,#fbbf24,#f59e0b)",
                  color: "#1a0a00",
                  boxShadow: "0 0 35px rgba(251,191,36,0.4)",
                  fontFamily: "'Rajdhani', sans-serif",
                  letterSpacing: "0.08em",
                }}
              >
                {/* Sweep */}
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent)", x: "-100%" }}
                  animate={{ x: ["−100%", "200%"] }}
                  transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
                />
                <CoffeeSVG size={20} />
                <span className="text-base">BUY VIKASH A COFFEE</span>
              </a>
              <button onClick={onClose}
                className="text-white/20 text-xs tracking-widest uppercase font-rajdhani hover:text-white/40 transition-colors py-1">
                Close
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Intro scene ──────────────────────────────────────────────────────────────

function IntroScene({ onStart }: { onStart: () => void }) {
  const [ready, setReady] = useState(false);
  const INTRO = "Vikash was not just a trader…";
  const INTRO2 = "He was the one everyone called in trouble.";
  const { done: d1 } = useTypewriter(INTRO, 40);
  const { done: d2 } = useTypewriter(d1 ? INTRO2 : "", 35);

  useEffect(() => { if (d2) setTimeout(() => setReady(true), 600); }, [d2]);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[92dvh] bg-gradient-to-b from-[#060f09] to-[#040c0a] px-8 overflow-hidden">
      <ACBackground accent="#4ade80" />
      <div className="relative z-10 flex flex-col items-center text-center max-w-xs gap-6">
        {/* Logo-ish icon */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.4, delay: 0.2 }}
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(74,222,128,0.08)", border: "1px solid rgba(74,222,128,0.25)" }}
        >
          <Zap className="w-9 h-9 text-[#4ade80]" strokeWidth={1.5} />
        </motion.div>

        <div className="flex flex-col gap-2">
          <p className="text-[10px] tracking-[0.35em] uppercase text-[#4ade80]/50 font-rajdhani">
            — The Hustle of Vikash —
          </p>
          <p className="text-white/80 text-base leading-relaxed font-rajdhani tracking-wide min-h-[1.5em]">
            <TWLine text={INTRO} delay={300} speed={40} />
          </p>
          <p className="text-white/50 text-sm leading-relaxed font-rajdhani tracking-wide min-h-[1.5em]">
            <TWLine text={d1 ? INTRO2 : ""} speed={35} />
          </p>
        </div>

        <AnimatePresence>
          {ready && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={onStart}
              className="relative px-8 py-3.5 font-bold tracking-[0.18em] uppercase text-sm overflow-hidden group"
              style={{
                background: "rgba(74,222,128,0.07)",
                border: "1px solid rgba(74,222,128,0.4)",
                borderRadius: "8px",
                color: "#4ade80",
                fontFamily: "'Rajdhani',sans-serif",
              }}
              whileHover={{ scale: 1.03, boxShadow: "0 0 22px rgba(74,222,128,0.3)" }}
              whileTap={{ scale: 0.97 }}
            >
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{ background: "linear-gradient(90deg,transparent,rgba(74,222,128,0.15),transparent)", x: "-100%" }}
                animate={{ x: ["−100%", "200%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[rgba(74,222,128,0.6)]" />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[rgba(74,222,128,0.6)]" />
              Enter his world
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Coffee SVG ───────────────────────────────────────────────────────────────

export function CoffeeSVGInline({ size = 20 }: { size?: number }) {
  return <CoffeeSVG size={size} />;
}

function CoffeeSVG({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 8h1a4 4 0 010 8h-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M6 1v3M10 1v3M14 1v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── Main game controller ─────────────────────────────────────────────────────

type Phase =
  | "intro"
  | "d1" | "d1_result"
  | "d2" | "d2_result"
  | "d3" | "d3_result"
  | "gameover";

export default function CoffeeGame({ onClose }: { onClose: () => void }) {
  const [phase,  setPhase]  = useState<Phase>("intro");
  const [wallet, setWallet] = useState(1200);
  const [result, setResult] = useState<{ text: string; sub: string; accent: string; bg: string } | null>(null);
  const dIdx = useRef(0);

  const handleChoice = useCallback((choiceIdx: number) => {
    const decision = DECISIONS[dIdx.current];
    const choice   = decision.choices[choiceIdx];

    // Compute new wallet
    let newWallet = wallet;
    const directCost = choice.cost === "ALL" ? wallet : choice.cost;
    newWallet -= directCost;
    const burn = choice.marketBurn === "ALL" ? newWallet : (choice.marketBurn ?? 0);
    newWallet -= burn;
    newWallet = Math.max(0, newWallet);
    setWallet(newWallet);

    // Show consequence
    setResult({ text: choice.consequence, sub: choice.consequenceSub, accent: decision.accent, bg: decision.bg });
    const next: Phase = dIdx.current === 0 ? "d1_result" : dIdx.current === 1 ? "d2_result" : "d3_result";
    setPhase(next);
    dIdx.current++;

    // Auto-advance after 3.5 seconds
    setTimeout(() => {
      if (next === "d1_result") setPhase("d2");
      else if (next === "d2_result") setPhase("d3");
      else setPhase("gameover");
    }, 3500);
  }, [wallet]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center"
      style={{ backdropFilter: "blur(12px)", background: "rgba(2,6,4,0.8)" }}
    >
      <motion.div
        initial={{ y: "100%", scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: "100%", scale: 0.97 }}
        transition={{ type: "spring", stiffness: 270, damping: 30 }}
        className="w-full max-w-sm mx-auto overflow-hidden rounded-t-3xl sm:rounded-3xl overflow-y-auto"
        style={{ maxHeight: "96dvh" }}
      >
        {/* Close button (always visible) */}
        {phase !== "gameover" && (
          <button onClick={onClose}
            className="absolute top-5 right-5 z-[100] w-8 h-8 rounded-full bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white/30 hover:text-white/70 transition-all">
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        )}

        <AnimatePresence mode="wait">
          {phase === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <IntroScene onStart={() => setPhase("d1")} />
            </motion.div>
          )}

          {(phase === "d1" || phase === "d2" || phase === "d3") && (
            <motion.div key={phase} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
              <DecisionScene
                decision={DECISIONS[phase === "d1" ? 0 : phase === "d2" ? 1 : 2]}
                wallet={wallet}
                onChoice={handleChoice}
              />
            </motion.div>
          )}

          {(phase === "d1_result" || phase === "d2_result" || phase === "d3_result") && result && (
            <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ConsequenceScene
                text={result.text}
                sub={result.sub}
                accent={result.accent}
                bg={result.bg}
                onDone={() => {}}
              />
            </motion.div>
          )}

          {phase === "gameover" && (
            <motion.div key="gameover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <GameOverScene onClose={onClose} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
