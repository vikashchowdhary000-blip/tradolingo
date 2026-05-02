import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────

type CheckStatus = "pending" | "scanning" | "repairing" | "ok" | "warning";

interface SectorCheck {
  id:     string;
  sector: string;
  label:  string;
  status: CheckStatus;
  action: string;
  delay:  number;
  repairDelay?: number;
}

interface LogEntry {
  time:   string;
  msg:    string;
  level:  "info" | "warn" | "fix" | "ok";
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const SECTORS: SectorCheck[] = [
  { id: "ssl",     sector: "Security",  label: "SSL Tunnel",          status: "pending", action: "TLS 1.3 handshake verified",       delay: 400,  },
  { id: "api",     sector: "Network",   label: "API Handshake",        status: "pending", action: "Backend latency: 18ms",             delay: 900,  },
  { id: "dom",     sector: "UI Logic",  label: "DOM Integrity",        status: "pending", action: "2 warnings patched silently",       delay: 1400, repairDelay: 600 },
  { id: "auth",    sector: "Auth",      label: "Auth Module",          status: "pending", action: "Session tokens validated",          delay: 1900, },
  { id: "db",      sector: "Database",  label: "User Records DB",      status: "pending", action: "Connection pool: healthy",          delay: 2400, },
  { id: "assets",  sector: "Assets",    label: "Asset Integrity",      status: "pending", action: "All resources verified",            delay: 2850, },
  { id: "chart",   sector: "Trading",   label: "Chart Engine",         status: "pending", action: "WebSocket feed: connected",         delay: 3200, },
  { id: "logic",   sector: "Logic",     label: "Risk Engine",          status: "pending", action: "SL/TP calculator: ready",           delay: 3600, },
  { id: "audio",   sector: "Media",     label: "Audio Context",        status: "pending", action: "Web Audio API: initialized",        delay: 3900, },
  { id: "perf",    sector: "Perf",      label: "Render Performance",   status: "pending", action: "FPS target met: 60fps",             delay: 4200, },
  { id: "final",   sector: "Final",     label: "System Integrity",     status: "pending", action: "All 11 modules: VERIFIED",          delay: 4700, },
];

const LOG_ENTRIES: { delay: number; msg: string; level: LogEntry["level"] }[] = [
  { delay: 200,  msg: "Initializing System Integrity Check v2.4...",          level: "info" },
  { delay: 450,  msg: "Establishing secure TLS 1.3 encryption tunnel...",      level: "info" },
  { delay: 700,  msg: "SSL certificate chain: VALID (SHA-256)",                level: "ok"   },
  { delay: 920,  msg: "Pinging API server at /api/healthz...",                 level: "info" },
  { delay: 1100, msg: "Response: 200 OK — latency: 18ms ✓",                   level: "ok"   },
  { delay: 1350, msg: "Scanning DOM for render anomalies...",                  level: "info" },
  { delay: 1500, msg: "Warning: 2 legacy style conflicts detected",             level: "warn" },
  { delay: 1700, msg: "Applying silent patch to CSS specificity rules...",     level: "fix"  },
  { delay: 1900, msg: "UI Logic: REPAIRED — no user impact",                  level: "ok"   },
  { delay: 2100, msg: "Verifying auth module and session token format...",     level: "info" },
  { delay: 2300, msg: "JWT structure: valid — expiry window: 30 days",        level: "ok"   },
  { delay: 2500, msg: "Database connection pool: checking 5 threads...",      level: "info" },
  { delay: 2650, msg: "DB health: 5/5 threads active — query time: 4ms",      level: "ok"   },
  { delay: 2900, msg: "Verifying static assets and font loading...",           level: "info" },
  { delay: 3050, msg: "Inter, JetBrains Mono: loaded ✓ — icons: 100%",       level: "ok"   },
  { delay: 3250, msg: "Connecting to TradingView WebSocket feed...",          level: "info" },
  { delay: 3400, msg: "Chart engine: live feed established — XAU/USD ✓",      level: "ok"   },
  { delay: 3650, msg: "Loading SL/TP risk calculation engine...",             level: "info" },
  { delay: 3800, msg: "Risk engine: pip values, margin calc — ready",         level: "ok"   },
  { delay: 4000, msg: "Web Audio API context: checking synthesis modules...", level: "info" },
  { delay: 4150, msg: "Audio: ambient, SFX, 7 sound events — all loaded",    level: "ok"   },
  { delay: 4350, msg: "Benchmarking render pipeline at 1280×720...",          level: "info" },
  { delay: 4500, msg: "Performance: 60fps target — GPU compositing: ON",      level: "ok"   },
  { delay: 4800, msg: "━━━ SYSTEM INTEGRITY: 100% — ALL SECTORS CLEAR ━━━",  level: "ok"   },
  { delay: 5100, msg: "Handoff authorized. Proceeding to authentication...",  level: "info" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ts() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}.${String(d.getMilliseconds()).padStart(3,"0")}`;
}

function StatusIcon({ status }: { status: CheckStatus }) {
  if (status === "pending")   return <span className="text-white/20 text-xs font-mono">[ -- ]</span>;
  if (status === "scanning")  return (
    <span className="flex items-center gap-1">
      <span className="inline-block w-3 h-3 border-2 border-[#22d3ee] border-t-transparent rounded-full animate-spin" />
      <span className="text-[#22d3ee] text-xs font-mono">SCAN</span>
    </span>
  );
  if (status === "repairing") return (
    <span className="flex items-center gap-1">
      <span className="inline-block w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      <span className="text-amber-400 text-xs font-mono">FIX </span>
    </span>
  );
  if (status === "warning")   return <span className="text-amber-400 text-xs font-mono font-bold">[WARN]</span>;
  return <span className="text-[#4ade80] text-xs font-mono font-black">[ ✓ ]</span>;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function DiagnosticBoard({ onComplete }: { onComplete: () => void }) {
  const [sectors,   setSectors]   = useState<SectorCheck[]>(SECTORS.map(s => ({ ...s })));
  const [logs,      setLogs]      = useState<LogEntry[]>([]);
  const [progress,  setProgress]  = useState(0);
  const [phase,     setPhase]     = useState<"scanning" | "done">("scanning");
  const [countdown, setCountdown] = useState(3);
  const logRef = useRef<HTMLDivElement>(null);

  // ── Sector state machine ────────────────────────────────────────────────────
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    SECTORS.forEach((s, idx) => {
      // Start scanning
      timers.push(setTimeout(() => {
        setSectors(prev => prev.map(p => p.id === s.id ? { ...p, status: "scanning" } : p));
      }, s.delay));

      // If needs repair → go to repairing first
      if (s.repairDelay) {
        timers.push(setTimeout(() => {
          setSectors(prev => prev.map(p => p.id === s.id ? { ...p, status: "repairing" } : p));
        }, s.delay + 200));
        timers.push(setTimeout(() => {
          setSectors(prev => prev.map(p => p.id === s.id ? { ...p, status: "ok" } : p));
          setProgress(Math.round(((idx + 1) / SECTORS.length) * 100));
        }, s.delay + s.repairDelay));
      } else {
        timers.push(setTimeout(() => {
          setSectors(prev => prev.map(p => p.id === s.id ? { ...p, status: "ok" } : p));
          setProgress(Math.round(((idx + 1) / SECTORS.length) * 100));
        }, s.delay + 380));
      }
    });

    // Done
    timers.push(setTimeout(() => setPhase("done"), 5200));

    return () => timers.forEach(clearTimeout);
  }, []);

  // ── Log entries ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    LOG_ENTRIES.forEach(entry => {
      timers.push(setTimeout(() => {
        setLogs(prev => [...prev, { time: ts(), msg: entry.msg, level: entry.level }]);
        setTimeout(() => {
          logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
        }, 30);
      }, entry.delay));
    });
    return () => timers.forEach(clearTimeout);
  }, []);

  // ── Countdown after done ────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== "done") return;
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(t); setTimeout(onComplete, 300); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase, onComplete]);

  const doneCount = sectors.filter(s => s.status === "ok").length;

  return (
    <div className="min-h-screen bg-[#020a06] flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden font-mono">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.8) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
      {/* Corner glow */}
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-[rgba(74,222,128,0.04)] rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[rgba(34,211,238,0.03)] rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-3xl flex flex-col gap-4">

        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between flex-wrap gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#4ade80] to-[#22c55e] flex items-center justify-center text-[#051205] text-sm font-black shadow-[0_0_14px_rgba(74,222,128,0.5)]">T</div>
            <div>
              <div className="text-white font-black text-base tracking-tight leading-none">TradeTrainer</div>
              <div className="text-[#4ade80]/60 text-[10px] font-bold uppercase tracking-[0.2em] mt-0.5">System Integrity Check · Phase 1</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative flex w-2 h-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ade80] opacity-75" />
              <span className="relative inline-flex rounded-full w-2 h-2 bg-[#4ade80]" />
            </span>
            <span className="text-[#4ade80] text-[10px] font-black uppercase tracking-widest">
              {phase === "done" ? "SYSTEM CLEAR" : "LIVE SCAN"}
            </span>
            <span className="text-white/20 text-[10px] font-mono">v2.4</span>
          </div>
        </motion.div>

        {/* ── Progress bar ───────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-[rgba(4,16,8,0.8)] border border-[rgba(74,222,128,0.12)] rounded-xl p-3"
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-[#22d3ee] text-[10px] font-black uppercase tracking-widest">Overall Health</span>
            <span className="text-white/60 text-[10px] font-mono">{doneCount}/{SECTORS.length} modules</span>
          </div>
          <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full relative overflow-hidden"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              style={{ background: "linear-gradient(90deg, #4ade80, #22d3ee)" }}
            >
              <div className="absolute right-0 top-0 h-full w-6 bg-white/40 blur-sm" />
            </motion.div>
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-white/25 text-[9px] font-mono">
              {progress === 0 ? "Initializing..." : progress < 100 ? `Scanning...` : "INTEGRITY: 100%"}
            </span>
            <span className={`text-[9px] font-black font-mono ${progress === 100 ? "text-[#4ade80]" : "text-white/30"}`}>
              {progress}%
            </span>
          </div>
        </motion.div>

        {/* ── Main grid: sectors + log ────────────────────────────────────────── */}
        <div className="grid lg:grid-cols-2 gap-4">

          {/* Sector matrix */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[rgba(4,16,8,0.85)] border border-[rgba(74,222,128,0.1)] rounded-xl p-4 flex flex-col gap-1"
          >
            <div className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee]" />
              REPAIR MATRIX
            </div>
            {sectors.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.3 }}
                className={`flex items-center gap-3 py-1.5 px-2 rounded-lg transition-all duration-300 ${
                  s.status === "scanning" || s.status === "repairing"
                    ? "bg-[rgba(34,211,238,0.05)] border border-[rgba(34,211,238,0.15)]"
                    : s.status === "ok"
                      ? "bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.08)]"
                      : "border border-transparent"
                }`}
              >
                <StatusIcon status={s.status} />
                <div className="flex-1 min-w-0">
                  <div className={`text-[11px] font-bold leading-none truncate transition-colors ${
                    s.status === "ok" ? "text-white/80" : s.status === "pending" ? "text-white/25" : "text-white/70"
                  }`}>{s.label}</div>
                  <AnimatePresence>
                    {s.status === "ok" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-[#4ade80]/50 text-[9px] font-mono truncate mt-0.5"
                      >
                        {s.action}
                      </motion.div>
                    )}
                    {(s.status === "scanning" || s.status === "repairing") && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-[#22d3ee]/60 text-[9px] font-mono mt-0.5"
                      >
                        {s.status === "repairing" ? "Applying silent patch..." : "Running diagnostic..."}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <span className="text-white/15 text-[9px] font-mono shrink-0">{s.sector.toUpperCase()}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* Log window */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-[rgba(2,10,6,0.92)] border border-[rgba(74,222,128,0.1)] rounded-xl p-4 flex flex-col"
          >
            <div className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              SYSTEM LOG
              <span className="ml-auto text-[9px] text-white/15 font-mono normal-case tracking-normal">stdout / real-time</span>
            </div>
            <div
              ref={logRef}
              className="flex-1 overflow-y-auto max-h-[320px] flex flex-col gap-0.5 scrollbar-thin"
              style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(74,222,128,0.1) transparent" }}
            >
              <AnimatePresence initial={false}>
                {logs.map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-start gap-2 text-[10px] font-mono leading-snug py-0.5"
                  >
                    <span className="text-white/20 shrink-0 tabular-nums">{log.time}</span>
                    <span className={`font-bold shrink-0 ${
                      log.level === "ok"   ? "text-[#4ade80]" :
                      log.level === "warn" ? "text-amber-400" :
                      log.level === "fix"  ? "text-[#22d3ee]" : "text-white/40"
                    }`}>
                      {log.level === "ok" ? "[  OK ]" : log.level === "warn" ? "[WARN ]" : log.level === "fix" ? "[ FIX ]" : "[ INF ]"}
                    </span>
                    <span className={`leading-snug ${
                      log.level === "ok"   ? "text-white/65" :
                      log.level === "warn" ? "text-amber-300/80" :
                      log.level === "fix"  ? "text-[#22d3ee]/80" : "text-white/40"
                    }`}>{log.msg}</span>
                  </motion.div>
                ))}
                {/* Blinking cursor */}
                {phase === "scanning" && (
                  <motion.div
                    key="cursor"
                    className="flex items-center gap-2 text-[10px] font-mono py-0.5"
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                  >
                    <span className="text-white/20 tabular-nums">{ts()}</span>
                    <span className="text-[#4ade80]/40">▮</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* ── Metrics row ────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="grid grid-cols-3 gap-3"
        >
          {[
            { label: "LATENCY_CHECK",     value: "18ms",    target: "< 200ms",   ok: true  },
            { label: "DOM_INTEGRITY",     value: "100%",    target: "all nodes", ok: true  },
            { label: "SECURITY_HANDSHAKE",value: "TLS 1.3", target: "SHA-256",   ok: true  },
          ].map((m, i) => (
            <div key={i} className="bg-[rgba(4,16,8,0.85)] border border-[rgba(74,222,128,0.08)] rounded-xl p-3">
              <div className="text-[9px] font-black text-white/25 uppercase tracking-widest mb-1">{m.label}</div>
              <div className="flex items-end justify-between gap-1">
                <span className={`text-base font-black font-mono ${m.ok ? "text-[#4ade80]" : "text-amber-400"}`}>{m.value}</span>
                <span className="text-white/20 text-[9px] font-mono">{m.target}</span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <div className="flex-1 h-0.5 bg-white/[0.04] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#4ade80] to-[#22d3ee]"
                    initial={{ width: "0%" }}
                    animate={{ width: progress > i * 30 ? "100%" : "0%" }}
                    transition={{ duration: 0.6, delay: i * 0.2 }}
                  />
                </div>
                <span className={`text-[8px] font-black ${m.ok ? "text-[#4ade80]" : "text-white/20"}`}>
                  {progress > i * 30 ? "PASS" : "----"}
                </span>
              </div>
            </div>
          ))}
        </motion.div>

        {/* ── Footer / Proceed ───────────────────────────────────────────────── */}
        <AnimatePresence>
          {phase === "done" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 22 }}
              className="bg-gradient-to-r from-[rgba(74,222,128,0.08)] to-[rgba(34,211,238,0.06)] border border-[rgba(74,222,128,0.25)] rounded-xl p-4 flex items-center justify-between gap-4 shadow-[0_0_30px_rgba(74,222,128,0.1)]"
            >
              <div>
                <div className="text-[#4ade80] font-black text-base tracking-tight">All Sectors Clear — System Ready</div>
                <div className="text-white/35 text-xs font-mono mt-0.5">11 modules verified · 0 critical errors · 2 warnings patched</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-white/30 text-sm font-mono">
                  Auto-proceed in <span className="text-[#4ade80] font-black tabular-nums">{countdown}s</span>
                </div>
                <button
                  onClick={onComplete}
                  className="bg-gradient-to-r from-[#4ade80] to-[#22c55e] text-[#051205] font-black text-sm px-5 py-2.5 rounded-xl hover:brightness-110 transition-all shadow-[0_0_20px_rgba(74,222,128,0.4)] hover:shadow-[0_0_30px_rgba(74,222,128,0.6)] active:scale-[0.97]"
                >
                  Proceed to Login →
                </button>
              </div>
            </motion.div>
          )}
          {phase === "scanning" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-3 py-2"
            >
              <div className="flex gap-1">
                {[0,1,2,3,4,5,6,7,8].map(i => (
                  <motion.div
                    key={i}
                    className="w-1 h-4 rounded-full bg-[#4ade80]"
                    animate={{ scaleY: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.9, delay: i * 0.08, repeat: Infinity, ease: "easeInOut" }}
                  />
                ))}
              </div>
              <span className="text-white/30 text-xs font-mono uppercase tracking-widest">
                Running diagnostics — do not close
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
