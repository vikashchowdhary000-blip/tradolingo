import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, TrendingUp, TrendingDown, Clock, Trophy, Swords,
  Bot, Users, Zap, DollarSign, ArrowUp, ArrowDown, Star
} from "lucide-react";
import { Fireflies, Button } from "../components/shared";
import { getFriends, getInitials, type FriendProfile } from "../utils/friends";
import { playCorrect, playWrong, playLevelComplete, playTradingWin, playTradingLoss } from "../utils/sounds";
import { incrementStats } from "../utils/achievements";

type Screen = "setup" | "battle" | "result";

const TIMEFRAMES = [
  { label: "1 min",  seconds: 60  },
  { label: "3 min",  seconds: 180 },
  { label: "5 min",  seconds: 300 },
];

const PAIRS = [
  { label: "EUR/USD", base: 1.0842, spread: 0.0002 },
  { label: "XAU/USD", base: 2318.0, spread: 0.5    },
  { label: "GBP/USD", base: 1.2714, spread: 0.0003  },
];

const STARTING_CAPITAL = 10000;
const LOT_SIZE = 1000; // notional per trade

interface Candle { open: number; high: number; low: number; close: number; }

function genCandles(base: number, count: number): Candle[] {
  const candles: Candle[] = [];
  let price = base;
  const volatility = base * 0.0008;
  for (let i = 0; i < count; i++) {
    const change = (Math.random() - 0.49) * volatility;
    const open = price;
    const close = price + change;
    const wHigh = Math.random() * volatility * 0.5;
    const wLow  = Math.random() * volatility * 0.5;
    candles.push({
      open,
      close,
      high:  Math.max(open, close) + wHigh,
      low:   Math.min(open, close) - wLow,
    });
    price = close;
  }
  return candles;
}

// Mini chart
function MiniChart({ candles, className = "" }: { candles: Candle[]; className?: string }) {
  const w = 280; const h = 90; const pad = 8;
  if (!candles.length) return null;
  const prices = candles.flatMap(c => [c.high, c.low]);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const range = maxP - minP || 1;
  const toY = (p: number) => pad + ((maxP - p) / range) * (h - pad * 2);
  const colW = (w - pad * 2) / candles.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`w-full ${className}`} preserveAspectRatio="none">
      <rect width={w} height={h} rx="8" fill="rgba(4,12,10,0.95)" />
      {candles.map((c, i) => {
        const cx = pad + i * colW + colW / 2;
        const bull = c.close >= c.open;
        const color = bull ? "#4ade80" : "#f87171";
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyH = Math.max(Math.abs(toY(c.open) - toY(c.close)), 1.5);
        const bw = colW * 0.6;
        return (
          <g key={i}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={color} strokeWidth="1" opacity="0.6" />
            <rect x={cx - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={color} rx="0.5" />
          </g>
        );
      })}
    </svg>
  );
}

interface Opponent {
  type:        "bot" | "friend";
  name:        string;
  avatarColor: string;
  accuracy:    number;
  profile?:    FriendProfile;
}

const BOT_OPPS: Opponent[] = [
  { type: "bot", name: "AlgoTrader X",   avatarColor: "#22d3ee", accuracy: 55 },
  { type: "bot", name: "Momentum Bot",   avatarColor: "#f87171", accuracy: 62 },
  { type: "bot", name: "Scalper Pro",    avatarColor: "#a78bfa", accuracy: 70 },
];

interface Trade { direction: "buy" | "sell"; entry: number; close?: number; pnl?: number; time: number; }

export default function TradingBattle({ onBack }: { onBack: () => void }) {
  const [screen,     setScreen]    = useState<Screen>("setup");
  const [timeframe,  setTimeframe] = useState(TIMEFRAMES[0]);
  const [pair,       setPair]      = useState(PAIRS[0]);
  const [opponent,   setOpponent]  = useState<Opponent>(BOT_OPPS[0]);

  // Battle state
  const [candles,    setCandles]   = useState<Candle[]>([]);
  const [price,      setPrice]     = useState(pair.base);
  const [timeLeft,   setTimeLeft]  = useState(0);
  const [myCapital,  setMyCapital] = useState(STARTING_CAPITAL);
  const [oppCapital, setOppCapital]= useState(STARTING_CAPITAL);
  const [myTrades,   setMyTrades]  = useState<Trade[]>([]);
  const [oppTrades,  setOppTrades] = useState<Trade[]>([]);
  const [openTrade,  setOpenTrade] = useState<Trade | null>(null);
  const [oppOpen,    setOppOpen]   = useState<Trade | null>(null);
  const [myPnL,      setMyPnL]     = useState(0);
  const [oppPnL,     setOppPnL]    = useState(0);

  const priceRef   = useRef(pair.base);
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const botTimerRef= useRef<ReturnType<typeof setTimeout>  | null>(null);

  // Start battle
  const startBattle = useCallback(() => {
    const initialCandles = genCandles(pair.base, 40);
    priceRef.current = initialCandles[initialCandles.length - 1].close;
    setPrice(priceRef.current);
    setCandles(initialCandles);
    setTimeLeft(timeframe.seconds);
    setMyCapital(STARTING_CAPITAL);
    setOppCapital(STARTING_CAPITAL);
    setMyTrades([]);
    setOppTrades([]);
    setOpenTrade(null);
    setOppOpen(null);
    setMyPnL(0);
    setOppPnL(0);
    setScreen("battle");
    incrementStats("tradesSimulated");
  }, [pair, timeframe]);

  // Price tick every second
  useEffect(() => {
    if (screen !== "battle") return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (botTimerRef.current) clearTimeout(botTimerRef.current);
          setScreen("result");
          return 0;
        }
        return t - 1;
      });
      // Move price
      const vol = pair.base * 0.0006;
      const change = (Math.random() - 0.49) * vol;
      setCandles(prev => {
        const last = prev[prev.length - 1];
        const newClose = last.close + change;
        const updated = [...prev.slice(-59), { open: last.close, close: newClose, high: Math.max(last.close, newClose) + Math.random() * vol * 0.3, low: Math.min(last.close, newClose) - Math.random() * vol * 0.3 }];
        priceRef.current = newClose;
        return updated;
      });
      setPrice(p => {
        const newP = p + change;
        // Update open P&L for player
        setOpenTrade(t => {
          if (!t) return null;
          const pip = newP - t.entry;
          setMyPnL((t.direction === "buy" ? pip : -pip) * LOT_SIZE);
          return t;
        });
        // Update open P&L for opponent
        setOppOpen(t => {
          if (!t) return null;
          const pip = newP - t.entry;
          setOppPnL((t.direction === "buy" ? pip : -pip) * LOT_SIZE);
          return t;
        });
        return newP;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [screen, pair]);

  // Bot trading logic
  useEffect(() => {
    if (screen !== "battle") return;
    const botTrade = () => {
      if (screen !== "battle") return;
      const dir = Math.random() > 0.5 ? "buy" : "sell";
      const trade: Trade = { direction: dir, entry: priceRef.current, time: Date.now() };
      setOppOpen(trade);
      setOppTrades(prev => [...prev, trade]);
      // Bot closes after 8-20 seconds
      const closeDelay = (8 + Math.random() * 12) * 1000;
      setTimeout(() => {
        const closePrice = priceRef.current;
        const pip  = closePrice - trade.entry;
        const pnl  = (dir === "buy" ? pip : -pip) * LOT_SIZE;
        setOppCapital(c => c + pnl);
        setOppOpen(null);
        setOppPnL(0);
        // Schedule next bot trade
        const nextDelay = (10 + Math.random() * 15) * 1000;
        botTimerRef.current = setTimeout(botTrade, nextDelay);
      }, closeDelay);
    };
    const initialDelay = (3 + Math.random() * 5) * 1000;
    botTimerRef.current = setTimeout(botTrade, initialDelay);
    return () => { if (botTimerRef.current) clearTimeout(botTimerRef.current); };
  }, [screen]);

  const handleBuy = () => {
    if (openTrade) return;
    const trade: Trade = { direction: "buy", entry: price + pair.spread, time: Date.now() };
    setOpenTrade(trade);
    setMyTrades(prev => [...prev, trade]);
    playCorrect();
  };

  const handleSell = () => {
    if (openTrade) return;
    const trade: Trade = { direction: "sell", entry: price - pair.spread, time: Date.now() };
    setOpenTrade(trade);
    setMyTrades(prev => [...prev, trade]);
    playWrong();
  };

  const handleClose = () => {
    if (!openTrade) return;
    const closePrice = price;
    const pip = closePrice - openTrade.entry;
    const pnl = (openTrade.direction === "buy" ? pip : -pip) * LOT_SIZE;
    setMyCapital(c => c + pnl);
    setOpenTrade(null);
    setMyPnL(0);
    if (pnl > 0) playTradingWin();
    else playTradingLoss();
  };

  const myPct  = ((myCapital + myPnL - STARTING_CAPITAL) / STARTING_CAPITAL) * 100;
  const oppPct = ((oppCapital + oppPnL - STARTING_CAPITAL) / STARTING_CAPITAL) * 100;
  const iWon   = myPct > oppPct;
  const isDraw = Math.abs(myPct - oppPct) < 0.01;
  const timerPct = (timeLeft / timeframe.seconds) * 100;

  const friends = getFriends();

  return (
    <div className="min-h-screen bg-[#040c0a] relative overflow-x-hidden">
      <Fireflies count={30} />

      <AnimatePresence mode="wait">
        {/* ─── Setup ──────────────────────────────────────────────── */}
        {screen === "setup" && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 flex flex-col gap-5 px-4 py-6 max-w-md mx-auto"
          >
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-white font-black text-xl">Trading Battle</h1>
                <p className="text-white/35 text-xs">Who makes more profit in the time limit?</p>
              </div>
            </div>

            {/* How it works */}
            <div className="flex gap-3 p-4 rounded-2xl bg-[rgba(248,113,113,0.07)] border border-[rgba(248,113,113,0.2)]">
              <Swords className="w-5 h-5 text-[#f87171] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <p className="text-white font-bold text-sm">Battle Rules</p>
                <p className="text-white/45 text-xs leading-relaxed mt-1">Both traders start with $10,000 virtual capital. The trader with the higher profit % when the timer ends wins. You can hold only one position at a time.</p>
              </div>
            </div>

            {/* Pair select */}
            <div>
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-2">Trading Pair</p>
              <div className="grid grid-cols-3 gap-2">
                {PAIRS.map(p => (
                  <button key={p.label} onClick={() => setPair(p)}
                    className={`py-3 rounded-xl border text-sm font-bold transition-all ${pair === p ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.4)] text-[#4ade80]" : "bg-white/[0.03] border-white/[0.08] text-white/50 hover:border-white/20"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeframe select */}
            <div>
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-2">Battle Duration</p>
              <div className="grid grid-cols-3 gap-2">
                {TIMEFRAMES.map(tf => (
                  <button key={tf.label} onClick={() => setTimeframe(tf)}
                    className={`py-3 rounded-xl border text-sm font-bold transition-all ${timeframe === tf ? "bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.4)] text-[#f87171]" : "bg-white/[0.03] border-white/[0.08] text-white/50 hover:border-white/20"}`}>
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Opponent select */}
            <div>
              <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest mb-2">Opponent</p>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {[
                  ...BOT_OPPS,
                  ...friends.map(f => ({ type: "friend" as const, name: f.name, avatarColor: f.avatarColor, accuracy: f.accuracy, profile: f }))
                ].map((opp, i) => (
                  <button key={i} onClick={() => setOpponent(opp)}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${opponent === opp ? "bg-[rgba(74,222,128,0.08)] border-[rgba(74,222,128,0.3)]" : "bg-white/[0.03] border-white/[0.07] hover:border-white/15"}`}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black" style={{ backgroundColor: opp.avatarColor + "25", border: `2px solid ${opp.avatarColor}50` }}>
                      {opp.type === "bot" ? <Bot className="w-3.5 h-3.5" style={{ color: opp.avatarColor }} strokeWidth={2} /> : <span style={{ color: opp.avatarColor }}>{getInitials(opp.name)}</span>}
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-white text-sm font-bold">{opp.name}</div>
                      <div className="text-white/35 text-[10px]">{opp.type === "bot" ? "AI Trader" : "Friend"} · {opp.accuracy}% win rate</div>
                    </div>
                    {opponent === opp && <div className="w-2 h-2 rounded-full bg-[#4ade80]" />}
                  </button>
                ))}
              </div>
            </div>

            <Button variant="danger" size="lg" className="w-full" onClick={startBattle}>
              <Swords className="w-5 h-5 mr-2" strokeWidth={1.8} />
              Start Battle — {timeframe.label}
            </Button>
          </motion.div>
        )}

        {/* ─── Battle ─────────────────────────────────────────────── */}
        {screen === "battle" && (
          <motion.div
            key="battle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 flex flex-col max-w-md mx-auto px-4 py-5 gap-4 min-h-screen"
          >
            {/* Timer bar */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 font-black text-xl tabular-nums ${timeLeft <= 10 ? "text-[#f87171]" : timeLeft <= 30 ? "text-amber-400" : "text-white"}`}>
                <Clock className="w-5 h-5" strokeWidth={1.8} />
                {Math.floor(timeLeft / 60).toString().padStart(2, "0")}:{(timeLeft % 60).toString().padStart(2, "0")}
              </div>
              <div className="flex-1 h-2 bg-white/[0.07] rounded-full overflow-hidden">
                <motion.div animate={{ width: `${timerPct}%` }} transition={{ duration: 0.4 }}
                  className={`h-full rounded-full ${timerPct > 50 ? "bg-[#4ade80]" : timerPct > 20 ? "bg-amber-400" : "bg-[#f87171]"}`} />
              </div>
              <div className="text-white/35 text-xs font-medium">{pair.label}</div>
            </div>

            {/* Score comparison */}
            <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl glass border border-white/[0.07]">
              <div className="text-center">
                <div className={`text-xl font-black tabular-nums ${myPct >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                  {myPct >= 0 ? "+" : ""}{myPct.toFixed(2)}%
                </div>
                <div className="text-white/35 text-[10px] mt-0.5">You</div>
                <div className="text-white/20 text-[9px]">${(myCapital + myPnL).toFixed(0)}</div>
              </div>
              <div className="flex flex-col items-center justify-center gap-0.5">
                <Swords className="w-4 h-4 text-white/20" strokeWidth={1.5} />
                <div className="text-white/20 text-[9px] font-semibold uppercase tracking-widest">vs</div>
              </div>
              <div className="text-center">
                <div className={`text-xl font-black tabular-nums ${oppPct >= 0 ? "text-[#f87171]" : "text-[#4ade80]"}`} style={{ color: opponent.avatarColor }}>
                  {oppPct >= 0 ? "+" : ""}{oppPct.toFixed(2)}%
                </div>
                <div className="text-white/35 text-[10px] mt-0.5 truncate">{opponent.name.split(" ")[0]}</div>
                <div className="text-white/20 text-[9px]">${(oppCapital + oppPnL).toFixed(0)}</div>
              </div>
            </div>

            {/* Chart */}
            <div className="rounded-2xl overflow-hidden border border-[rgba(74,222,128,0.1)] relative">
              <MiniChart candles={candles} className="h-36" />
              <div className="absolute top-2 right-3 text-white/60 text-sm font-black">
                {price.toFixed(pair.base > 100 ? 1 : 4)}
              </div>
            </div>

            {/* Open trade P&L */}
            {openTrade && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex items-center justify-between p-3.5 rounded-2xl border ${myPnL >= 0 ? "bg-[rgba(74,222,128,0.08)] border-[rgba(74,222,128,0.3)]" : "bg-[rgba(248,113,113,0.08)] border-[rgba(248,113,113,0.3)]"}`}
              >
                <div className="flex items-center gap-2">
                  {openTrade.direction === "buy"
                    ? <ArrowUp className="w-5 h-5 text-[#4ade80]" strokeWidth={2.5} />
                    : <ArrowDown className="w-5 h-5 text-[#f87171]" strokeWidth={2.5} />}
                  <div>
                    <div className="text-white font-bold text-sm capitalize">{openTrade.direction} Position</div>
                    <div className="text-white/35 text-[10px]">Entry: {openTrade.entry.toFixed(pair.base > 100 ? 1 : 4)}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-black tabular-nums ${myPnL >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                    {myPnL >= 0 ? "+" : ""}${myPnL.toFixed(2)}
                  </div>
                  <button onClick={handleClose} className="text-xs text-white/50 hover:text-white/80 font-semibold mt-0.5 transition-colors">
                    Close trade
                  </button>
                </div>
              </motion.div>
            )}

            {/* Opponent indicator */}
            {oppOpen && (
              <div className="flex items-center gap-2 text-xs text-white/30">
                <Bot className="w-3.5 h-3.5" style={{ color: opponent.avatarColor }} strokeWidth={2} />
                <span>{opponent.name.split(" ")[0]} has an open {oppOpen.direction} — </span>
                <span style={{ color: opponent.avatarColor }}>{oppPnL >= 0 ? "+" : ""}${oppPnL.toFixed(2)}</span>
              </div>
            )}

            {/* BUY / SELL */}
            <div className="mt-auto grid grid-cols-2 gap-3">
              <Button
                variant="success"
                size="lg"
                className="w-full text-lg font-black"
                disabled={!!openTrade}
                onClick={handleBuy}
              >
                <TrendingUp className="w-5 h-5 mr-1.5" strokeWidth={2} />
                BUY
              </Button>
              <Button
                variant="danger"
                size="lg"
                className="w-full text-lg font-black"
                disabled={!!openTrade}
                onClick={handleSell}
              >
                <TrendingDown className="w-5 h-5 mr-1.5" strokeWidth={2} />
                SELL
              </Button>
            </div>

            {openTrade && (
              <Button variant="ghost" size="md" className="w-full" onClick={handleClose}>
                Close Position at Market
              </Button>
            )}

            <div className="text-center text-white/20 text-[10px]">
              {myTrades.length} trade{myTrades.length !== 1 ? "s" : ""} placed · $1,000 notional per trade
            </div>
          </motion.div>
        )}

        {/* ─── Result ─────────────────────────────────────────────── */}
        {screen === "result" && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 gap-5 max-w-md mx-auto text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.45, delay: 0.1 }}
              className={`w-24 h-24 rounded-2xl flex items-center justify-center ${
                isDraw  ? "bg-[rgba(251,191,36,0.12)] border border-[rgba(251,191,36,0.35)]" :
                iWon    ? "bg-[rgba(74,222,128,0.15)] border border-[rgba(74,222,128,0.4)] shadow-[0_0_40px_rgba(74,222,128,0.3)]" :
                          "bg-[rgba(248,113,113,0.12)] border border-[rgba(248,113,113,0.3)]"
              }`}
            >
              {iWon ? <Trophy className="w-12 h-12 text-[#4ade80]" strokeWidth={1.5} /> :
               isDraw? <Star   className="w-12 h-12 text-amber-400" strokeWidth={1.5} /> :
                       <Swords className="w-12 h-12 text-[#f87171]" strokeWidth={1.5} />}
            </motion.div>

            <div>
              <h2 className={`text-3xl font-black ${iWon ? "text-[#4ade80]" : isDraw ? "text-amber-400" : "text-[#f87171]"}`}>
                {iWon ? "You Win!" : isDraw ? "Draw!" : "You Lost"}
              </h2>
              <p className="text-white/50 mt-1 text-sm">
                {iWon ? "Superior risk management — you outtraded the opponent!" :
                 isDraw? "Incredible — you both ended at exactly the same P&L!" :
                         "The market humbled you today. Study the session and return stronger."}
              </p>
            </div>

            {/* P&L comparison */}
            <div className="w-full grid grid-cols-2 gap-3">
              <div className="glass rounded-2xl p-4 border border-[rgba(74,222,128,0.15)]">
                <div className={`text-2xl font-black tabular-nums ${myPct >= 0 ? "text-[#4ade80]" : "text-[#f87171]"}`}>
                  {myPct >= 0 ? "+" : ""}{myPct.toFixed(2)}%
                </div>
                <div className="text-white/35 text-xs mt-1">Your P&L</div>
                <div className="text-white/20 text-[10px] mt-0.5">${myCapital.toFixed(0)} final</div>
              </div>
              <div className="glass rounded-2xl p-4">
                <div className="text-2xl font-black tabular-nums" style={{ color: opponent.avatarColor }}>
                  {oppPct >= 0 ? "+" : ""}{oppPct.toFixed(2)}%
                </div>
                <div className="text-white/35 text-xs mt-1">{opponent.name.split(" ")[0]}</div>
                <div className="text-white/20 text-[10px] mt-0.5">${oppCapital.toFixed(0)} final</div>
              </div>
            </div>

            <div className="w-full grid grid-cols-3 gap-3">
              {[
                { val: myTrades.length.toString(), label: "Trades",      color: "text-accent"    },
                { val: `${Math.abs(myPct - oppPct).toFixed(2)}%`, label: "Margin",    color: "text-amber-400" },
                { val: `+${iWon ? 50 : isDraw ? 20 : 10}`,  label: "XP Earned", color: "text-[#22d3ee]" },
              ].map(s => (
                <div key={s.label} className="glass rounded-2xl p-3">
                  <div className={`text-xl font-black ${s.color}`}>{s.val}</div>
                  <div className="text-white/35 text-[10px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="w-full flex flex-col gap-2.5">
              <Button variant="danger" size="lg" className="w-full" onClick={() => { setScreen("setup"); }}>
                Play Again
              </Button>
              <Button variant="ghost" size="lg" className="w-full" onClick={onBack}>
                Back to Hub
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
