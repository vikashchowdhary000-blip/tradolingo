import React, {
  useState, useEffect, useRef, useCallback, useMemo,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, TrendingUp, TrendingDown, BarChart2,
  Newspaper, Activity, CalendarClock, X, Maximize2, RotateCcw,
  Trophy, Skull, Flame, Zap, Clock, AlertCircle
} from "lucide-react";
import LiveChart         from "../components/LiveChart";
import NewsPanel         from "../components/NewsPanel";
import BacktestPanel     from "../components/BacktestPanel";
import EconomicCalendar  from "../components/EconomicCalendar";
import { playTradingLoss, playClick, playLevelComplete } from "../utils/sounds";
import { submitTrade }   from "../lib/api";

// ─── Symbol catalogue ─────────────────────────────────────────────────────────
const SYMBOLS = [
  { id: "FX:EURUSD",       label: "EUR/USD", cat: "Forex",  base: 1.08520, pip: 0.0001, dec: 5, sp: 0.00012, slPips: 20,  tpPips: 40  },
  { id: "FX:GBPUSD",       label: "GBP/USD", cat: "Forex",  base: 1.27180, pip: 0.0001, dec: 5, sp: 0.00014, slPips: 20,  tpPips: 40  },
  { id: "FX:USDJPY",       label: "USD/JPY", cat: "Forex",  base: 151.420, pip: 0.01,   dec: 3, sp: 0.015,   slPips: 20,  tpPips: 40  },
  { id: "FX:USDCAD",       label: "USD/CAD", cat: "Forex",  base: 1.36520, pip: 0.0001, dec: 5, sp: 0.00015, slPips: 20,  tpPips: 40  },
  { id: "FX:AUDUSD",       label: "AUD/USD", cat: "Forex",  base: 0.64850, pip: 0.0001, dec: 5, sp: 0.00013, slPips: 20,  tpPips: 40  },
  { id: "FX:NZDUSD",       label: "NZD/USD", cat: "Forex",  base: 0.59420, pip: 0.0001, dec: 5, sp: 0.00016, slPips: 20,  tpPips: 40  },
  { id: "FX:USDCHF",       label: "USD/CHF", cat: "Forex",  base: 0.90450, pip: 0.0001, dec: 5, sp: 0.00013, slPips: 20,  tpPips: 40  },
  { id: "FX:GBPJPY",       label: "GBP/JPY", cat: "Forex",  base: 191.480, pip: 0.01,   dec: 3, sp: 0.020,   slPips: 30,  tpPips: 60  },
  { id: "FX:EURJPY",       label: "EUR/JPY", cat: "Forex",  base: 163.850, pip: 0.01,   dec: 3, sp: 0.018,   slPips: 25,  tpPips: 50  },
  { id: "FX:EURGBP",       label: "EUR/GBP", cat: "Forex",  base: 0.85320, pip: 0.0001, dec: 5, sp: 0.00014, slPips: 20,  tpPips: 40  },
  { id: "OANDA:XAUUSD",    label: "XAU/USD", cat: "Metals", base: 2318.50, pip: 0.10,   dec: 2, sp: 0.15,    slPips: 20,  tpPips: 40  },
  { id: "OANDA:XAGUSD",    label: "XAG/USD", cat: "Metals", base: 27.850,  pip: 0.01,   dec: 3, sp: 0.02,    slPips: 20,  tpPips: 40  },
  { id: "COINBASE:BTCUSD", label: "BTC/USD", cat: "Crypto", base: 62150.0, pip: 1.0,    dec: 0, sp: 15,      slPips: 200, tpPips: 400 },
  { id: "COINBASE:ETHUSD", label: "ETH/USD", cat: "Crypto", base: 3045.0,  pip: 0.1,    dec: 1, sp: 1.5,     slPips: 150, tpPips: 300 },
];
const CATS     = ["All", "Forex", "Metals", "Crypto"] as const;
type  Cat      = typeof CATS[number];
const INTERVALS = [
  { id: "1",   label: "1m"  },
  { id: "5",   label: "5m"  },
  { id: "15",  label: "15m" },
  { id: "60",  label: "1H"  },
  { id: "240", label: "4H"  },
  { id: "D",   label: "1D"  },
  { id: "W",   label: "1W"  },
];
const LOT_SIZES     = [0.01, 0.05, 0.1, 0.5, 1.0];
const START_BALANCE = 10_000;
const PIP_VALUE     = 10;

// ─── Types ─────────────────────────────────────────────────────────────────────
type Phase     = "idle" | "active" | "result";
type BottomTab = "trade" | "portfolio" | "backtest" | "calendar" | "news";

interface Cfg {
  dir: "BUY" | "SELL"; sym: string; entry: number;
  sl: number | null; tp: number | null;
  pip: number; dec: number; slPips: number; tpPips: number; lotSize: number;
}
interface Res {
  outcome: "WIN" | "LOSS"; exit: number; pips: number; dollarPnl: number;
  xp: number; streak: number; saved: boolean;
}
interface HistRow {
  dir: "BUY" | "SELL"; sym: string; outcome: "WIN" | "LOSS";
  entry: number; exit: number; pips: number; dollarPnl: number;
  time: string; dec: number; lotSize: number;
}

const f  = (n: number, d: number) => n.toFixed(d);
const fp = (p: number) => (p >= 0 ? `+${p.toFixed(1)}` : p.toFixed(1));
const fd = (d: number) => (d >= 0 ? `+$${d.toFixed(2)}` : `-$${Math.abs(d).toFixed(2)}`);
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ─── Market Hours ─────────────────────────────────────────────────────────────
function isForexMarketOpen(): boolean {
  const now = new Date();
  const day = now.getUTCDay();
  const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
  if (day === 6) return false;
  if (day === 0 && mins < 22 * 60) return false;
  if (day === 5 && mins >= 22 * 60) return false;
  return true;
}

function getActiveSession(): { name: string; colorClass: string } {
  const h = new Date().getUTCHours();
  if (h >= 22 || h < 1) return { name: "Sydney",   colorClass: "text-violet-400" };
  if (h >= 0 && h < 9)  return { name: "Tokyo",    colorClass: "text-pink-400"   };
  if (h >= 8 && h < 17) return { name: "London",   colorClass: "text-amber-400"  };
  if (h >= 13 && h < 22) return { name: "New York", colorClass: "text-blue-400"   };
  return { name: "Off-hours", colorClass: "text-slate-500" };
}

function getNextOpenTime(): string {
  const now = new Date();
  const day = now.getUTCDay();
  if (day === 5) {
    const next = new Date(now);
    next.setUTCDate(next.getUTCDate() + 2);
    next.setUTCHours(22, 0, 0, 0);
    const diffH = Math.round((next.getTime() - now.getTime()) / 3600000);
    return `in ~${diffH}h (Sun 22:00 UTC)`;
  }
  if (day === 6) {
    const next = new Date(now);
    next.setUTCDate(next.getUTCDate() + 1);
    next.setUTCHours(22, 0, 0, 0);
    const diffH = Math.round((next.getTime() - now.getTime()) / 3600000);
    return `in ~${diffH}h (Sun 22:00 UTC)`;
  }
  if (day === 0) {
    const next = new Date(now);
    next.setUTCHours(22, 0, 0, 0);
    const diffH = Math.round((next.getTime() - now.getTime()) / 3600000);
    return `in ~${diffH}h (22:00 UTC today)`;
  }
  return "soon";
}

// ─── PipInput ─────────────────────────────────────────────────────────────────
function PipInput({ label, value, onChange, min = 5, max = 500, step = 5, color }: {
  label: string; value: number; onChange: (v: number) => void;
  min?: number; max?: number; step?: number; color: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">{label}</span>
      <div className="flex items-center gap-1">
        <button onClick={() => onChange(Math.max(min, value - step))}
          className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-400 text-xs flex items-center justify-center transition-all">−</button>
        <span className={`font-mono text-xs font-bold w-9 text-center tabular-nums ${color}`}>{value}</span>
        <button onClick={() => onChange(Math.min(max, value + step))}
          className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-400 text-xs flex items-center justify-center transition-all">+</button>
        <span className="text-[7px] text-slate-700">pip</span>
      </div>
    </div>
  );
}

// ─── Toggle Switch ────────────────────────────────────────────────────────────
function ToggleSwitch({ enabled, onChange, label, color }: {
  enabled: boolean; onChange: (v: boolean) => void; label: string; color: string;
}) {
  return (
    <button onClick={() => onChange(!enabled)}
      className="flex items-center gap-1.5 group">
      <div className={`relative w-7 h-4 rounded-full transition-colors duration-200 ${enabled ? color : "bg-slate-800"} border border-slate-700`}>
        <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform duration-200 ${enabled ? "translate-x-3.5" : "translate-x-0.5"}`} />
      </div>
      <span className={`text-[8px] font-semibold uppercase tracking-widest transition-colors ${enabled ? "text-slate-400" : "text-slate-600"}`}>{label}</span>
    </button>
  );
}

// ─── Mini equity spark ─────────────────────────────────────────────────────────
function EquitySpark({ data }: { data: number[] }) {
  if (data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
  const w = 80, h = 24;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 2) - 1}`).join(" ");
  const isUp = data[data.length - 1] >= data[0];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={isUp ? "#4ade80" : "#f87171"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function ChartPage({ onBack, userId }: { onBack: () => void; userId?: number }) {
  const [sym,           setSym]           = useState(SYMBOLS[0]);
  const [symCat,        setSymCat]        = useState<Cat>("All");
  const [tf,            setTf]            = useState(INTERVALS[3]);
  const [phase,         setPhase]         = useState<Phase>("idle");
  const [price,         setPrice]         = useState(SYMBOLS[0].base);
  const [res,           setRes]           = useState<Res | null>(null);
  const [hist,          setHist]          = useState<HistRow[]>([]);
  const [flash,         setFlash]         = useState<"BUY" | "SELL" | null>(null);
  const [tab,           setTab]           = useState<BottomTab>("trade");
  const [fsChart,       setFsChart]       = useState(false);
  const [balance,       setBalance]       = useState(START_BALANCE);
  const [lotSize,       setLotSize]       = useState(0.01);
  const [slPips,        setSlPips]        = useState(sym.slPips);
  const [tpPips,        setTpPips]        = useState(sym.tpPips);
  const [slEnabled,     setSlEnabled]     = useState(true);
  const [tpEnabled,     setTpEnabled]     = useState(true);
  const [equityHistory, setEquityHistory] = useState<number[]>([START_BALANCE]);

  const cfgRef      = useRef<Cfg | null>(null);
  const resolvedRef = useRef(false);
  const cfg         = cfgRef.current;

  useEffect(() => { setSlPips(sym.slPips); setTpPips(sym.tpPips); setPhase("idle"); }, [sym.id]);

  const [bid, setBid] = useState(sym.base);
  useEffect(() => {
    setBid(sym.base);
    if (phase !== "idle") return;
    const iv = setInterval(() => setBid(b => b + (Math.random() - 0.5) * sym.pip * 3), 700);
    return () => clearInterval(iv);
  }, [sym, phase]);
  const ask = bid + sym.sp;

  const isMarketOpen = sym.cat === "Crypto" || isForexMarketOpen();
  const session = getActiveSession();

  const openTrade = useCallback((dir: "BUY" | "SELL") => {
    if (!isMarketOpen) return;
    playClick();
    const entry = dir === "BUY" ? ask : bid;
    const slD = slPips * sym.pip;
    const tpD = tpPips * sym.pip;
    cfgRef.current = {
      dir, sym: sym.label, entry,
      sl: slEnabled ? (dir === "BUY" ? entry - slD : entry + slD) : null,
      tp: tpEnabled ? (dir === "BUY" ? entry + tpD : entry - tpD) : null,
      pip: sym.pip, dec: sym.dec, slPips, tpPips, lotSize,
    };
    resolvedRef.current = false;
    setPrice(entry); setRes(null);
    setFlash(dir); setTimeout(() => setFlash(null), 600);
    setPhase("active"); setTab("trade");
  }, [sym, bid, ask, slPips, tpPips, lotSize, slEnabled, tpEnabled, isMarketOpen]);

  useEffect(() => {
    if (phase !== "active") return;
    const c = cfgRef.current;
    if (!c) return;
    let p = c.entry, tick = 0;
    const iv = setInterval(() => {
      if (resolvedRef.current) return;
      tick++;
      p += (Math.random() - 0.5 + (c.dir === "BUY" ? 0.02 : -0.02)) * c.pip * 6;
      let outcome: "WIN" | "LOSS" | null = null, ep = p;
      if (c.dir === "BUY") {
        if (c.sl !== null && p <= c.sl) { outcome = "LOSS"; ep = p = c.sl; }
        else if (c.tp !== null && p >= c.tp) { outcome = "WIN"; ep = p = c.tp; }
      } else {
        if (c.sl !== null && p >= c.sl) { outcome = "LOSS"; ep = p = c.sl; }
        else if (c.tp !== null && p <= c.tp) { outcome = "WIN"; ep = p = c.tp; }
      }
      if (!outcome && tick >= 80) {
        const floatPips = c.dir === "BUY" ? (p - c.entry) / c.pip : (c.entry - p) / c.pip;
        outcome = floatPips >= 0 ? "WIN" : "LOSS";
        ep = p;
      }
      setPrice(p);
      if (outcome) {
        resolvedRef.current = true;
        const pips      = c.dir === "BUY" ? (ep - c.entry) / c.pip : (c.entry - ep) / c.pip;
        const dollarPnl = pips * c.lotSize * PIP_VALUE;
        outcome === "WIN" ? playLevelComplete() : playTradingLoss();
        const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
        setHist(h => [{ dir: c.dir, sym: c.sym, outcome, entry: c.entry, exit: ep, pips, dollarPnl, time: now, dec: c.dec, lotSize: c.lotSize }, ...h.slice(0, 49)]);
        setBalance(b => {
          const nb = parseFloat((b + dollarPnl).toFixed(2));
          setEquityHistory(eh => [...eh, nb].slice(-60));
          return nb;
        });
        setRes({ outcome, exit: ep, pips, dollarPnl, xp: 0, streak: 0, saved: false });
        setPhase("result");
        if (userId && userId > 0) {
          submitTrade({ userId, symbol: c.sym, direction: c.dir, entryPrice: c.entry, slPrice: c.sl ?? 0, tpPrice: c.tp ?? 0, exitPrice: ep, outcome })
            .then(({ xp, streak }) => setRes(r => r ? { ...r, xp, streak, saved: true } : r))
            .catch(() => setRes(r => r ? { ...r, xp: outcome === "WIN" ? 25 : 0, streak: outcome === "WIN" ? 1 : 0, saved: true } : r));
        } else {
          setRes(r => r ? { ...r, xp: outcome === "WIN" ? 25 : 0, streak: outcome === "WIN" ? 1 : 0, saved: true } : r);
        }
      }
    }, 150);
    return () => clearInterval(iv);
  }, [phase, userId]);

  const livePips   = cfg ? (cfg.dir === "BUY" ? (price - cfg.entry) / cfg.pip : (cfg.entry - price) / cfg.pip) : 0;
  const liveDollar = cfg ? livePips * cfg.lotSize * PIP_VALUE : 0;
  const progPct    = cfg && phase !== "idle" && cfg.sl !== null && cfg.tp !== null
    ? cl(cfg.dir === "BUY" ? ((price - cfg.sl) / (cfg.tp - cfg.sl)) * 100 : ((cfg.sl - price) / (cfg.sl - cfg.tp)) * 100, 2, 98)
    : 50;
  const livePrice    = phase === "active" && cfg ? price : bid;
  const isPos        = livePips >= 0;
  const balanceDelta = balance - START_BALANCE;

  const stats = useMemo(() => {
    const wins = hist.filter(h => h.outcome === "WIN").length;
    const losses = hist.filter(h => h.outcome === "LOSS").length;
    const total = wins + losses;
    const totalPips  = hist.reduce((s, h) => s + h.pips, 0);
    const totalDollar= hist.reduce((s, h) => s + h.dollarPnl, 0);
    const winRate    = total ? Math.round((wins / total) * 100) : 0;
    let streak = 0; for (const h of hist) { if (h.outcome === "WIN") streak++; else break; }
    return { wins, losses, total, totalPips, totalDollar, winRate, streak };
  }, [hist]);

  const filteredSymbols = symCat === "All" ? SYMBOLS : SYMBOLS.filter(s => s.cat === symCat);

  const TABS: { id: BottomTab; label: string; Icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: "trade",    label: "Trade",    Icon: TrendingUp    },
    { id: "portfolio",label: "Portfolio",Icon: BarChart2     },
    { id: "backtest", label: "Backtest", Icon: Activity      },
    { id: "calendar", label: "Calendar", Icon: CalendarClock },
    { id: "news",     label: "News",     Icon: Newspaper     },
  ];

  return (
    <>
      {/* ── Fullscreen chart ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {fsChart && (
          <motion.div key="fs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#040c1a] flex flex-col">
            <div className="flex items-center justify-between px-4 h-10 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-white font-bold text-sm">{sym.label}</span>
                <span className="text-slate-500 text-xs">{sym.cat}</span>
              </div>
              <div className="flex items-center gap-3">
                {INTERVALS.map(t => (
                  <button key={t.id} onClick={() => setTf(t)}
                    className={`text-xs font-semibold transition-colors ${tf.id === t.id ? "text-[#4ade80]" : "text-slate-600 hover:text-slate-300"}`}>
                    {t.label}
                  </button>
                ))}
                <button onClick={() => setFsChart(false)}
                  className="ml-2 w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-all">
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <LiveChart symbol={sym.id} interval={tf.id} height="100%" className="h-full" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Terminal ──────────────────────────────────────────────────────────── */}
      <div className="h-screen flex flex-col bg-[#040c1a] text-slate-200 overflow-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

        {/* ══ TOP BAR ══════════════════════════════════════════════════════════ */}
        <div className="flex items-center h-12 border-b border-slate-800 shrink-0 bg-[#060d1f]">

          <button onClick={onBack}
            className="w-12 h-full flex items-center justify-center text-slate-500 hover:text-slate-200 hover:bg-slate-800/50 border-r border-slate-800 transition-all shrink-0">
            <ChevronLeft className="w-5 h-5" strokeWidth={2} />
          </button>

          {/* Live quote */}
          <div className="flex items-center gap-3 px-4 border-r border-slate-800 h-full shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_rgba(74,222,128,0.8)] animate-pulse" />
              <span className="font-bold text-white text-sm tracking-wider">{sym.label}</span>
              <span className="text-[8px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 font-semibold">{sym.cat}</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {[
                { lbl: "BID", val: f(livePrice, sym.dec), col: "text-slate-200" },
                { lbl: "ASK", val: f(ask, sym.dec),       col: "text-slate-200" },
                { lbl: "SPD", val: (sym.sp / sym.pip).toFixed(1), col: "text-slate-600" },
              ].map(q => (
                <div key={q.lbl} className="flex flex-col leading-none">
                  <span className="text-[7px] font-semibold uppercase tracking-widest text-slate-600">{q.lbl}</span>
                  <span className={`font-mono font-semibold tabular-nums ${q.col}`}>{q.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeframes */}
          <div className="flex items-center h-full border-r border-slate-800 shrink-0">
            {INTERVALS.map(t => (
              <button key={t.id} onClick={() => setTf(t)}
                className={`px-2.5 h-full text-xs font-semibold transition-all ${
                  tf.id === t.id
                    ? "text-[#4ade80] bg-[rgba(74,222,128,0.07)] border-b-2 border-[#4ade80]"
                    : "text-slate-600 hover:text-slate-300 hover:bg-slate-800/40"
                }`}>{t.label}
              </button>
            ))}
          </div>

          {/* Category + Symbol picker */}
          <div className="flex items-center h-full border-r border-slate-800 overflow-x-auto min-w-0">
            <div className="flex items-center gap-1 px-2 border-r border-slate-800 shrink-0 h-full">
              {CATS.map(c => (
                <button key={c} onClick={() => { playClick(); setSymCat(c); }}
                  className={`px-2 py-0.5 rounded-md text-[8px] font-semibold whitespace-nowrap transition-all ${
                    symCat === c
                      ? "bg-[rgba(74,222,128,0.1)] border border-[rgba(74,222,128,0.3)] text-[#4ade80]"
                      : "text-slate-600 hover:text-slate-400 border border-transparent"
                  }`}>{c}
                </button>
              ))}
            </div>
            {filteredSymbols.map(s => (
              <button key={s.id} disabled={phase === "active"} onClick={() => { playClick(); setSym(s); }}
                className={`px-2.5 h-full text-xs font-semibold whitespace-nowrap transition-all disabled:opacity-30 ${
                  sym.id === s.id
                    ? "text-white bg-[rgba(74,222,128,0.07)] border-b-2 border-[#4ade80]"
                    : "text-slate-600 hover:text-slate-300 hover:bg-slate-800/30"
                }`}>{s.label}
              </button>
            ))}
          </div>

          {/* Balance */}
          <div className="flex flex-col items-end px-4 shrink-0 border-r border-slate-800 h-full justify-center">
            <span className="text-[7px] font-semibold uppercase tracking-widest text-slate-600">Balance</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-sm text-white tabular-nums">
                ${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {balanceDelta !== 0 && (
                <span className={`text-[9px] font-bold font-mono tabular-nums ${balanceDelta >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                  {fd(balanceDelta)}
                </span>
              )}
            </div>
          </div>

          {/* Market status + active trade indicator */}
          <div className="ml-auto flex items-center gap-3 px-4 shrink-0">
            {phase === "active" && cfg && (
              <div className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                cfg.dir === "BUY"
                  ? "text-[#4ade80] border-[rgba(74,222,128,0.3)] bg-[rgba(74,222,128,0.06)]"
                  : "text-[#f87171] border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.06)]"
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />{cfg.dir} LIVE
              </div>
            )}
            {isMarketOpen ? (
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-pulse" />
                <span className={`text-[9px] font-bold ${session.colorClass}`}>{session.name}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                <span className="text-[9px] font-bold text-slate-500">CLOSED</span>
              </div>
            )}
          </div>
        </div>

        {/* ══ CHART ════════════════════════════════════════════════════════════ */}
        <div className="flex-1 min-h-0 relative bg-[#040c1a]">

          <div className={`absolute inset-0 pointer-events-none z-0 transition-all duration-300 ${
            flash === "BUY"  ? "shadow-[inset_0_0_80px_rgba(74,222,128,0.1)]"
            : flash === "SELL" ? "shadow-[inset_0_0_80px_rgba(248,113,113,0.1)]"
            : ""
          }`} />

          <LiveChart symbol={sym.id} interval={tf.id} height="100%" className="h-full" />

          <button onClick={() => setFsChart(true)}
            className="absolute top-2 left-2 z-20 w-7 h-7 rounded-lg bg-[#040c1a]/80 border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-500 hover:text-slate-200 transition-all backdrop-blur-sm">
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>

          <AnimatePresence mode="wait">

            {/* Idle — Market Closed */}
            {phase === "idle" && !isMarketOpen && (
              <motion.div key="market-closed"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20">
                <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-[#060d1f]/95 border border-slate-700/60 backdrop-blur-md shadow-2xl">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-slate-400" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="text-slate-300 font-black text-sm tracking-wide">Market Closed</div>
                    <div className="text-slate-600 text-[9px] font-medium">
                      Forex is closed on weekends. Opens {getNextOpenTime()}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Idle — BUY / SELL */}
            {phase === "idle" && isMarketOpen && (
              <motion.div key="idle-btns"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-3">

                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openTrade("BUY")}
                  className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[rgba(74,222,128,0.07)] border border-[rgba(74,222,128,0.4)] hover:bg-[rgba(74,222,128,0.13)] shadow-[0_4px_24px_rgba(74,222,128,0.14)] backdrop-blur-md transition-all">
                  <div>
                    <div className="text-[#4ade80] font-black text-base tracking-widest leading-none">BUY</div>
                    <div className="text-[#4ade80]/40 text-[8px] uppercase mt-0.5">Long · Ask</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[#4ade80] text-sm font-bold tabular-nums">{f(ask, sym.dec)}</div>
                    <div className="text-[#4ade80]/30 text-[8px] tabular-nums">
                      {slEnabled ? `SL -${slPips}p` : "No SL"} · {tpEnabled ? `TP +${tpPips}p` : "No TP"}
                    </div>
                  </div>
                </motion.button>

                <motion.button whileTap={{ scale: 0.96 }} onClick={() => openTrade("SELL")}
                  className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[rgba(248,113,113,0.07)] border border-[rgba(248,113,113,0.4)] hover:bg-[rgba(248,113,113,0.13)] shadow-[0_4px_24px_rgba(248,113,113,0.14)] backdrop-blur-md transition-all">
                  <div>
                    <div className="text-[#f87171] font-black text-base tracking-widest leading-none">SELL</div>
                    <div className="text-[#f87171]/40 text-[8px] uppercase mt-0.5">Short · Bid</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[#f87171] text-sm font-bold tabular-nums">{f(bid, sym.dec)}</div>
                    <div className="text-[#f87171]/30 text-[8px] tabular-nums">
                      {slEnabled ? `SL -${slPips}p` : "No SL"} · {tpEnabled ? `TP +${tpPips}p` : "No TP"}
                    </div>
                  </div>
                </motion.button>
              </motion.div>
            )}

            {/* Active — P&L bar */}
            {phase === "active" && cfg && (
              <motion.div key="active-pnl"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#060d1f]/95 border border-slate-700/60 backdrop-blur-md shadow-2xl">
                <span className={`font-black text-sm tracking-widest ${cfg.dir === "BUY" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{cfg.dir}</span>
                <span className="w-px h-5 bg-slate-700" />
                <span className="font-mono text-slate-300 text-sm tabular-nums">{f(price, cfg.dec)}</span>
                <span className="w-px h-5 bg-slate-700" />
                <div className="flex flex-col items-end leading-none">
                  <span className={`font-mono font-black text-base tabular-nums ${isPos ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                    {fp(livePips)}<span className="text-xs font-medium ml-0.5">p</span>
                  </span>
                  <span className={`font-mono text-[9px] font-bold tabular-nums ${isPos ? "text-[#4ade80]/60" : "text-[#f87171]/60"}`}>{fd(liveDollar)}</span>
                </div>
                <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden">
                  <motion.div className={`h-full rounded-full ${progPct > 50 ? "bg-[#4ade80]" : "bg-[#f87171]"}`}
                    animate={{ width: `${progPct}%` }} transition={{ duration: 0.1 }} />
                </div>
                <span className="text-[8px] text-slate-600">{cfg.lotSize} lot</span>
              </motion.div>
            )}

            {/* Result */}
            {phase === "result" && res && cfg && (
              <motion.div key="result-banner"
                initial={{ opacity: 0, scale: 0.9, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }}
                className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 px-6 py-3.5 rounded-2xl backdrop-blur-md shadow-2xl border"
                style={{
                  background: res.outcome === "WIN" ? "rgba(4,20,10,0.96)" : "rgba(20,4,4,0.96)",
                  borderColor: res.outcome === "WIN" ? "rgba(74,222,128,0.45)" : "rgba(248,113,113,0.4)",
                }}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${res.outcome === "WIN" ? "bg-[rgba(74,222,128,0.12)]" : "bg-[rgba(248,113,113,0.12)]"}`}>
                  {res.outcome === "WIN"
                    ? <Trophy className="w-5 h-5 text-[#4ade80]" strokeWidth={1.5} />
                    : <Skull   className="w-5 h-5 text-[#f87171]" strokeWidth={1.5} />}
                </div>
                <div>
                  <div className={`font-black text-sm tracking-widest ${res.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                    {res.outcome === "WIN" ? "PROFIT" : "LOSS"}
                  </div>
                  <div className="text-slate-600 text-[9px] font-medium">{cfg.dir} · {cfg.sym} · {cfg.lotSize} lot</div>
                </div>
                <span className="w-px h-8 bg-slate-800" />
                <div className="text-center">
                  <div className={`font-mono font-black text-xl tabular-nums ${res.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                    {fp(res.pips)}<span className="text-sm font-semibold ml-1">p</span>
                  </div>
                  <div className={`font-mono text-xs font-bold tabular-nums ${res.outcome === "WIN" ? "text-[#4ade80]/70" : "text-[#f87171]/70"}`}>{fd(res.dollarPnl)}</div>
                  {res.saved && (
                    <div className={`text-[9px] font-bold mt-0.5 flex items-center justify-center gap-1 ${res.outcome === "WIN" ? "text-[#4ade80]/50" : "text-[#f87171]/50"}`}>
                      <Zap className="w-2.5 h-2.5" strokeWidth={2} />{res.outcome === "WIN" ? `+${res.xp} XP` : "-10 XP"}
                    </div>
                  )}
                </div>
                <span className="w-px h-8 bg-slate-800" />
                <div className="flex gap-2">
                  <button
                    disabled={!isMarketOpen}
                    onClick={() => { playClick(); openTrade("BUY"); }}
                    className="px-3 py-1.5 rounded-xl bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.3)] hover:bg-[rgba(74,222,128,0.14)] text-[#4ade80] text-xs font-black tracking-widest transition-all disabled:opacity-30 disabled:pointer-events-none">BUY</button>
                  <button
                    disabled={!isMarketOpen}
                    onClick={() => { playClick(); openTrade("SELL"); }}
                    className="px-3 py-1.5 rounded-xl bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.3)] hover:bg-[rgba(248,113,113,0.14)] text-[#f87171] text-xs font-black tracking-widest transition-all disabled:opacity-30 disabled:pointer-events-none">SELL</button>
                  <button onClick={() => { playClick(); setPhase("idle"); }}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-500 text-xs font-semibold transition-all flex items-center gap-1">
                    <RotateCcw className="w-3 h-3" strokeWidth={2} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ══ BOTTOM PANEL ══════════════════════════════════════════════════════ */}
        <div className="h-[240px] shrink-0 border-t border-slate-800 flex flex-col bg-[#060d1f]">

          {/* Tab bar */}
          <div className="flex items-center border-b border-slate-800 shrink-0 h-9">
            {TABS.map(t => {
              let dot: string | null = null;
              if (t.id === "trade"     && phase === "active") dot = "green";
              if (t.id === "trade"     && phase === "result") dot = res?.outcome === "WIN" ? "green" : "red";
              if (t.id === "portfolio" && hist.length > 0)    dot = "slate";
              return (
                <button key={t.id} onClick={() => { playClick(); setTab(t.id); }}
                  className={`relative px-3.5 h-full text-[11px] font-semibold transition-all border-r border-slate-800 flex items-center gap-1.5 whitespace-nowrap ${
                    tab === t.id
                      ? "text-white bg-[rgba(74,222,128,0.04)] border-t-2 border-t-[#4ade80]"
                      : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/30"
                  }`}>
                  <t.Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {t.label}
                  {dot && (
                    <span className={`w-1.5 h-1.5 rounded-full ${dot === "green" ? "bg-[#4ade80] animate-pulse" : dot === "red" ? "bg-[#f87171]" : "bg-slate-600"}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <AnimatePresence mode="wait">

              {/* ── TRADE ────────────────────────────────────────────────────── */}
              {tab === "trade" && (
                <motion.div key="tab-trade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full overflow-y-auto px-4 py-3">

                  {phase === "idle" && (
                    <div className="flex gap-5 flex-wrap items-start">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[8px] font-semibold uppercase tracking-widest text-slate-500">Lot Size</span>
                        <div className="flex gap-1">
                          {LOT_SIZES.map(l => (
                            <button key={l} onClick={() => setLotSize(l)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all ${lotSize === l ? "bg-[rgba(74,222,128,0.1)] border-[rgba(74,222,128,0.4)] text-[#4ade80]" : "bg-slate-900 border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-300"}`}>
                              {l}
                            </button>
                          ))}
                        </div>
                        <div className="text-[8px] text-slate-700">${(lotSize * PIP_VALUE).toFixed(2)}/pip</div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <div className="flex gap-4 items-end">
                          <div className={`transition-opacity ${slEnabled ? "opacity-100" : "opacity-40"}`}>
                            <PipInput label="Stop Loss"   value={slPips} onChange={setSlPips} min={5} max={200} step={5} color="text-[#f87171]" />
                          </div>
                          <div className={`transition-opacity ${tpEnabled ? "opacity-100" : "opacity-40"}`}>
                            <PipInput label="Take Profit" value={tpPips} onChange={setTpPips} min={5} max={500} step={5} color="text-[#4ade80]" />
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <ToggleSwitch enabled={slEnabled} onChange={setSlEnabled} label="SL" color="bg-[rgba(248,113,113,0.4)]" />
                          <ToggleSwitch enabled={tpEnabled} onChange={setTpEnabled} label="TP" color="bg-[rgba(74,222,128,0.4)]" />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 justify-start pt-4">
                        <div className="text-[8px] text-slate-500 uppercase tracking-widest">R:R Ratio</div>
                        <div className="font-mono text-sm font-bold text-slate-200 tabular-nums">
                          {slEnabled && tpEnabled ? `1:${(tpPips / slPips).toFixed(1)}` : "—"}
                        </div>
                        <div className="text-[8px] text-slate-700 tabular-nums">
                          {slEnabled ? `Risk $${(slPips * lotSize * PIP_VALUE).toFixed(2)}` : "No SL"}
                          {" · "}
                          {tpEnabled ? `Target $${(tpPips * lotSize * PIP_VALUE).toFixed(2)}` : "No TP"}
                        </div>
                      </div>

                      {!isMarketOpen && (
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700">
                          <AlertCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={1.5} />
                          <span className="text-slate-500 text-[9px]">Market closed. Opens {getNextOpenTime()}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {phase === "active" && cfg && (
                    <div className="flex gap-5 flex-wrap items-start">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`w-2 h-2 rounded-full animate-pulse ${cfg.dir === "BUY" ? "bg-[#4ade80]" : "bg-[#f87171]"}`} />
                          <span className={`text-xs font-black tracking-widest ${cfg.dir === "BUY" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{cfg.dir} OPEN</span>
                          <span className="text-slate-600 text-[9px]">{cfg.sym} · {cfg.lotSize} lot</span>
                        </div>
                        {[
                          { label: "Entry",  val: f(cfg.entry, cfg.dec), color: "text-slate-300" },
                          { label: "Stop",   val: cfg.sl !== null ? f(cfg.sl, cfg.dec) : "None", color: cfg.sl !== null ? "text-[#f87171]" : "text-slate-600" },
                          { label: "Target", val: cfg.tp !== null ? f(cfg.tp, cfg.dec) : "None", color: cfg.tp !== null ? "text-[#4ade80]" : "text-slate-600" },
                          { label: "Price",  val: f(price, cfg.dec), color: isPos ? "text-[#4ade80]" : "text-[#f87171]" },
                        ].map(r => (
                          <div key={r.label} className="flex items-center justify-between gap-4 text-xs border-b border-slate-800/50 pb-1">
                            <span className="text-slate-600">{r.label}</span>
                            <span className={`font-mono font-semibold tabular-nums ${r.color}`}>{r.val}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col gap-2 min-w-[170px]">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-600 text-xs">P&L (pips)</span>
                          <span className={`font-mono font-black text-base tabular-nums ${isPos ? "text-[#4ade80]" : "text-[#f87171]"}`}>{fp(livePips)}p</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-600 text-xs">P&L ($)</span>
                          <span className={`font-mono font-bold text-sm tabular-nums ${isPos ? "text-[#4ade80]" : "text-[#f87171]"}`}>{fd(liveDollar)}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <motion.div className={`h-full rounded-full ${progPct > 50 ? "bg-[#4ade80]" : "bg-[#f87171]"}`}
                            animate={{ width: `${progPct}%` }} transition={{ duration: 0.1 }} />
                        </div>
                        <div className="flex justify-between text-[8px]">
                          <span className="text-[#f87171]/40 tabular-nums">{cfg.sl !== null ? `SL -${cfg.slPips}p` : "No SL"}</span>
                          <span className="text-[#4ade80]/40 tabular-nums">{cfg.tp !== null ? `TP +${cfg.tpPips}p` : "No TP"}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {phase === "result" && res && cfg && (
                    <div className="flex gap-4 flex-wrap items-start">
                      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border ${res.outcome === "WIN" ? "bg-[rgba(74,222,128,0.05)] border-[rgba(74,222,128,0.2)]" : "bg-[rgba(248,113,113,0.05)] border-[rgba(248,113,113,0.2)]"}`}>
                        {res.outcome === "WIN"
                          ? <Trophy className="w-5 h-5 text-[#4ade80]" strokeWidth={1.5} />
                          : <Skull  className="w-5 h-5 text-[#f87171]" strokeWidth={1.5} />}
                        <div>
                          <div className={`font-black text-sm tracking-widest ${res.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                            {res.outcome === "WIN" ? "PROFIT" : "LOSS"}
                          </div>
                          <div className={`font-mono font-bold tabular-nums ${res.outcome === "WIN" ? "text-[#4ade80]/80" : "text-[#f87171]/80"}`}>
                            {fp(res.pips)}p · {fd(res.dollarPnl)}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 min-w-[140px]">
                        {[
                          { label: "Entry", val: f(cfg.entry, cfg.dec), color: "text-slate-400" },
                          { label: "Exit",  val: f(res.exit,  cfg.dec), color: res.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]" },
                          { label: "R:R",   val: (cfg.sl !== null && cfg.tp !== null) ? `1:${(cfg.tpPips / cfg.slPips).toFixed(1)}` : "Market", color: "text-slate-400" },
                        ].map(r => (
                          <div key={r.label} className="flex items-center justify-between gap-4 text-xs border-b border-slate-800/50 pb-1">
                            <span className="text-slate-600">{r.label}</span>
                            <span className={`font-mono font-semibold tabular-nums ${r.color}`}>{r.val}</span>
                          </div>
                        ))}
                        {res.saved && (
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-xs font-black px-2 py-0.5 rounded-lg border ${res.outcome === "WIN" ? "bg-[rgba(74,222,128,0.1)] text-[#4ade80] border-[rgba(74,222,128,0.3)]" : "bg-[rgba(248,113,113,0.1)] text-[#f87171] border-[rgba(248,113,113,0.3)]"}`}>
                              {res.outcome === "WIN" ? `+${res.xp} XP` : "-10 XP"}
                            </span>
                            {res.streak > 0 && (
                              <span className="flex items-center gap-0.5 text-amber-400 text-xs font-bold">
                                <Flame className="w-3 h-3" strokeWidth={2} />{res.streak}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── PORTFOLIO ─────────────────────────────────────────────────── */}
              {tab === "portfolio" && (
                <motion.div key="tab-portfolio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full flex flex-col">
                  <div className="flex items-stretch border-b border-slate-800 shrink-0 overflow-x-auto">
                    {[
                      { label: "Trades",   val: stats.total.toString(),     color: "text-slate-200" },
                      { label: "Win Rate", val: `${stats.winRate}%`,         color: stats.winRate >= 50 ? "text-[#4ade80]" : "text-[#f87171]" },
                      { label: "Wins",     val: stats.wins.toString(),       color: "text-[#4ade80]" },
                      { label: "Losses",   val: stats.losses.toString(),     color: "text-[#f87171]" },
                      { label: "Pips",     val: fp(stats.totalPips),         color: stats.totalPips >= 0 ? "text-[#4ade80]" : "text-[#f87171]" },
                      { label: "P&L ($)",  val: fd(stats.totalDollar),       color: stats.totalDollar >= 0 ? "text-[#4ade80]" : "text-[#f87171]" },
                    ].map(s => (
                      <div key={s.label} className="flex flex-col items-center justify-center px-3 py-1.5 border-r border-slate-800 last:border-r-0 shrink-0 gap-0.5">
                        <span className={`font-mono font-bold text-sm tabular-nums ${s.color}`}>{s.val}</span>
                        <span className="text-[7px] text-slate-600 uppercase tracking-widest">{s.label}</span>
                      </div>
                    ))}
                    {equityHistory.length > 2 && (
                      <div className="flex flex-col items-center justify-center px-3 py-1.5 shrink-0 border-l border-slate-800 gap-0.5">
                        <EquitySpark data={equityHistory} />
                        <span className="text-[7px] text-slate-600 uppercase tracking-widest">Equity</span>
                      </div>
                    )}
                    {stats.streak > 0 && (
                      <div className="flex flex-col items-center justify-center px-3 py-1.5 border-l border-slate-800 shrink-0 gap-0.5">
                        <span className="flex items-center gap-0.5 text-amber-400 font-bold text-sm">
                          <Flame className="w-3 h-3" strokeWidth={2} />{stats.streak}
                        </span>
                        <span className="text-[7px] text-slate-600 uppercase tracking-widest">Streak</span>
                      </div>
                    )}
                  </div>
                  {hist.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-600">
                      <BarChart2 className="w-6 h-6 opacity-30" strokeWidth={1.5} />
                      <span className="text-xs">Open a trade to start tracking your portfolio.</span>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto">
                      <div className="grid grid-cols-[44px_56px_32px_1fr_1fr_52px_56px_36px] gap-0 px-3 py-1 sticky top-0 bg-[#060d1f] border-b border-slate-800">
                        {["TIME","PAIR","DIR","ENTRY","EXIT","PIPS","P&L","RES"].map(h => (
                          <span key={h} className="text-[7px] font-bold uppercase tracking-widest text-slate-700">{h}</span>
                        ))}
                      </div>
                      {hist.map((row, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                          className={`grid grid-cols-[44px_56px_32px_1fr_1fr_52px_56px_36px] gap-0 px-3 py-1.5 border-b border-slate-800/30 transition-colors ${row.outcome === "WIN" ? "hover:bg-[rgba(74,222,128,0.02)]" : "hover:bg-[rgba(248,113,113,0.02)]"}`}>
                          <span className="text-slate-700 text-[10px] font-mono">{row.time}</span>
                          <span className="text-slate-400 text-[10px] font-semibold">{row.sym}</span>
                          <span className={`text-[10px] font-black ${row.dir === "BUY" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{row.dir[0]}</span>
                          <span className="text-slate-600 text-[10px] font-mono tabular-nums">{f(row.entry, row.dec)}</span>
                          <span className={`text-[10px] font-mono tabular-nums ${row.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{f(row.exit, row.dec)}</span>
                          <span className={`text-[10px] font-mono font-bold tabular-nums ${row.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{fp(row.pips)}p</span>
                          <span className={`text-[10px] font-mono font-bold tabular-nums ${row.dollarPnl >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>{fd(row.dollarPnl)}</span>
                          <span className={`text-[9px] font-black uppercase ${row.outcome === "WIN" ? "text-[#4ade80]" : "text-[#f87171]"}`}>{row.outcome === "WIN" ? "W" : "L"}</span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── BACKTEST ──────────────────────────────────────────────────── */}
              {tab === "backtest" && (
                <motion.div key="tab-backtest" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                  <BacktestPanel symLabel={sym.label} symBase={sym.base} symPip={sym.pip} />
                </motion.div>
              )}

              {/* ── CALENDAR ──────────────────────────────────────────────────── */}
              {tab === "calendar" && (
                <motion.div key="tab-calendar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                  <EconomicCalendar activePair={sym.label} />
                </motion.div>
              )}

              {/* ── NEWS ──────────────────────────────────────────────────────── */}
              {tab === "news" && (
                <motion.div key="tab-news" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                  <NewsPanel pair={sym.label.replace("/", "")} pairLabel={sym.label} />
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
