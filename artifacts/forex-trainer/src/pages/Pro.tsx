import React, { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Card } from "../components/shared";
import type { CandleSpec } from "../data/questions";
import { playTradingWin, playTradingLoss } from "../utils/sounds";

// ─── Chart generation ─────────────────────────────────────────────────────────

function generateCandles(count: number): CandleSpec[] {
  const out: CandleSpec[] = [];
  let price = 1.08 + Math.random() * 0.02;
  for (let i = 0; i < count; i++) {
    const open = price;
    const move = (Math.random() - 0.48) * 0.004;
    const close = open + move;
    const high = Math.max(open, close) + Math.random() * 0.002;
    const low = Math.min(open, close) - Math.random() * 0.002;
    out.push({ open, high, low, close });
    price = close;
  }
  return out;
}

function simulateTrade(entry: number, dir: "BUY" | "SELL", slPips: number, tpPips: number): { outcome: "TP" | "SL" | "OPEN"; candles: CandleSpec[]; exitPrice: number } {
  const pip = 0.0001;
  const sl = dir === "BUY" ? entry - slPips * pip : entry + slPips * pip;
  const tp = dir === "BUY" ? entry + tpPips * pip : entry - tpPips * pip;
  const sims: CandleSpec[] = [];
  let price = entry;
  for (let i = 0; i < 10; i++) {
    const open = price;
    const move = (Math.random() - 0.45) * 0.003;
    const close = open + move;
    const high = Math.max(open, close) + Math.random() * 0.001;
    const low = Math.min(open, close) - Math.random() * 0.001;
    sims.push({ open, high, low, close });
    price = close;
    if (dir === "BUY") {
      if (low <= sl) return { outcome: "SL", candles: sims, exitPrice: sl };
      if (high >= tp) return { outcome: "TP", candles: sims, exitPrice: tp };
    } else {
      if (high >= sl) return { outcome: "SL", candles: sims, exitPrice: sl };
      if (low <= tp) return { outcome: "TP", candles: sims, exitPrice: tp };
    }
  }
  return { outcome: "OPEN", candles: sims, exitPrice: price };
}

// ─── SVG Chart ────────────────────────────────────────────────────────────────

function ProChart({ candles, revealCandles, entryPrice, slPrice, tpPrice, direction }: {
  candles: CandleSpec[];
  revealCandles?: CandleSpec[];
  entryPrice?: number;
  slPrice?: number;
  tpPrice?: number;
  direction?: "BUY" | "SELL";
}) {
  const all = [...candles, ...(revealCandles ?? [])];
  const allPrices = all.flatMap((c) => [c.high, c.low]);
  if (slPrice !== undefined) allPrices.push(slPrice);
  if (tpPrice !== undefined) allPrices.push(tpPrice);
  const minP = Math.min(...allPrices) - 0.0005;
  const maxP = Math.max(...allPrices) + 0.0005;
  const range = maxP - minP || 0.001;
  const W = 560;
  const H = 260;
  const padL = 8, padR = 60, padT = 12, padB = 28;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const totalSlots = 25;
  const slotW = chartW / totalSlots;

  const toX = (i: number) => padL + i * slotW + slotW / 2;
  const toY = (p: number) => padT + ((maxP - p) / range) * chartH;
  const priceLabel = (p: number) => p.toFixed(4);

  const priceLines = [0, 0.25, 0.5, 0.75, 1].map((f) => minP + f * range);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl overflow-hidden">
      <rect width={W} height={H} fill="#070B12" />
      {/* grid */}
      {priceLines.map((p) => (
        <line key={p} x1={padL} y1={toY(p)} x2={W - padR} y2={toY(p)} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      {/* price labels */}
      {priceLines.map((p) => (
        <text key={p} x={W - padR + 4} y={toY(p) + 4} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="monospace">{priceLabel(p)}</text>
      ))}

      {/* SL line */}
      {slPrice !== undefined && (
        <>
          <line x1={padL} y1={toY(slPrice)} x2={W - padR} y2={toY(slPrice)} stroke="#EF4444" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
          <text x={W - padR + 4} y={toY(slPrice) + 4} fill="#EF4444" fontSize="7" fontFamily="monospace">SL</text>
        </>
      )}
      {/* TP line */}
      {tpPrice !== undefined && (
        <>
          <line x1={padL} y1={toY(tpPrice)} x2={W - padR} y2={toY(tpPrice)} stroke="#22C55E" strokeWidth="1" strokeDasharray="4 3" opacity="0.7" />
          <text x={W - padR + 4} y={toY(tpPrice) + 4} fill="#22C55E" fontSize="7" fontFamily="monospace">TP</text>
        </>
      )}
      {/* Entry line */}
      {entryPrice !== undefined && (
        <>
          <line x1={padL} y1={toY(entryPrice)} x2={W - padR} y2={toY(entryPrice)} stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="6 3" opacity="0.9" />
          <text x={W - padR + 4} y={toY(entryPrice) + 4} fill="#3B82F6" fontSize="7" fontFamily="monospace">Entry</text>
        </>
      )}

      {/* History candles */}
      {candles.map((c, i) => {
        const bull = c.close >= c.open;
        const col = bull ? "#22C55E" : "#EF4444";
        const bTop = toY(Math.max(c.open, c.close));
        const bBot = toY(Math.min(c.open, c.close));
        const bH = Math.max(bBot - bTop, 1.5);
        const bW = slotW * 0.55;
        const cx = toX(i);
        return (
          <g key={i}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={col} strokeWidth="1.2" />
            <rect x={cx - bW / 2} y={bTop} width={bW} height={bH} fill={col} rx="0.5" />
          </g>
        );
      })}

      {/* Reveal candles */}
      {revealCandles?.map((c, i) => {
        const idx = candles.length + i;
        const bull = c.close >= c.open;
        const col = bull ? "#22C55E" : "#EF4444";
        const bTop = toY(Math.max(c.open, c.close));
        const bBot = toY(Math.min(c.open, c.close));
        const bH = Math.max(bBot - bTop, 1.5);
        const bW = slotW * 0.55;
        const cx = toX(idx);
        return (
          <motion.g key={`r${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08 }}>
            <line x1={cx} y1={toY(c.high)} x2={cx} y2={toY(c.low)} stroke={col} strokeWidth="1.2" />
            <rect x={cx - bW / 2} y={bTop} width={bW} height={bH} fill={col} rx="0.5" opacity="0.8" />
          </motion.g>
        );
      })}
    </svg>
  );
}

// ─── Pro Mode ─────────────────────────────────────────────────────────────────

type ProState = "setup" | "review" | "result";

export default function Pro({ onBack }: { onBack: () => void }) {
  const [candles, setCandles] = useState<CandleSpec[]>([]);
  const [direction, setDirection] = useState<"BUY" | "SELL" | null>(null);
  const [slPips, setSlPips] = useState("20");
  const [tpPips, setTpPips] = useState("40");
  const [proState, setProState] = useState<ProState>("setup");
  const [tradeResult, setTradeResult] = useState<{ outcome: "TP" | "SL" | "OPEN"; candles: CandleSpec[]; exitPrice: number } | null>(null);
  const [score, setScore] = useState({ wins: 0, total: 0 });

  const newRound = useCallback(() => {
    setCandles(generateCandles(20));
    setDirection(null);
    setSlPips("20");
    setTpPips("40");
    setProState("setup");
    setTradeResult(null);
  }, []);

  useEffect(() => { newRound(); }, [newRound]);

  const entryPrice = candles.length > 0 ? candles[candles.length - 1].close : 1.08;
  const pip = 0.0001;
  const sl = direction === "BUY" ? entryPrice - parseFloat(slPips || "0") * pip : entryPrice + parseFloat(slPips || "0") * pip;
  const tp = direction === "BUY" ? entryPrice + parseFloat(tpPips || "0") * pip : entryPrice - parseFloat(tpPips || "0") * pip;

  const handleExecute = () => {
    if (!direction) return;
    const result = simulateTrade(entryPrice, direction, parseFloat(slPips), parseFloat(tpPips));
    setTradeResult(result);
    setScore((s) => ({ wins: s.wins + (result.outcome === "TP" ? 1 : 0), total: s.total + 1 }));
    setProState("result");
    if (result.outcome === "TP") playTradingWin();
    else if (result.outcome === "SL") playTradingLoss();
  };

  const trendLabel = useMemo(() => {
    if (candles.length < 5) return "Neutral";
    const last5 = candles.slice(-5);
    const bulls = last5.filter((c) => c.close > c.open).length;
    if (bulls >= 4) return "Bullish";
    if (bulls <= 1) return "Bearish";
    return "Mixed";
  }, [candles]);

  const trendColor = trendLabel === "Bullish" ? "text-success" : trendLabel === "Bearish" ? "text-danger" : "text-white/50";

  return (
    <div className="min-h-screen flex flex-col max-w-3xl mx-auto px-4 py-6 gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-white font-black text-lg">Pro Mode</h2>
            <p className="text-white/40 text-xs">EUR/USD • 1H Chart</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-white font-black">{score.wins}/{score.total}</div>
          <div className="text-white/30 text-xs">Win Rate {score.total > 0 ? Math.round((score.wins / score.total) * 100) : 0}%</div>
        </div>
      </div>

      {/* Market info strip */}
      <div className="flex items-center gap-6 px-4 py-3 bg-white/3 border border-white/8 rounded-xl text-sm">
        <div>
          <span className="text-white/30 text-xs uppercase tracking-wider block">Price</span>
          <span className="font-mono font-bold text-white">{entryPrice.toFixed(5)}</span>
        </div>
        <div>
          <span className="text-white/30 text-xs uppercase tracking-wider block">Trend</span>
          <span className={`font-bold ${trendColor}`}>{trendLabel}</span>
        </div>
        <div>
          <span className="text-white/30 text-xs uppercase tracking-wider block">Spread</span>
          <span className="font-mono text-white/60">1.2 pips</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
          </span>
          <span className="text-success text-xs font-bold">LIVE</span>
        </div>
      </div>

      {/* Chart */}
      <Card className="p-2 overflow-hidden">
        {candles.length > 0 && (
          <ProChart
            candles={candles}
            revealCandles={proState === "result" ? tradeResult?.candles : undefined}
            entryPrice={proState !== "setup" ? entryPrice : undefined}
            slPrice={proState !== "setup" && direction ? sl : undefined}
            tpPrice={proState !== "setup" && direction ? tp : undefined}
            direction={direction ?? undefined}
          />
        )}
      </Card>

      {/* Controls */}
      <AnimatePresence mode="wait">
        {proState === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
            {/* Direction */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDirection("BUY")}
                className={`py-5 rounded-2xl font-black text-xl border-2 transition-all active:scale-[0.97] ${direction === "BUY" ? "bg-success/20 border-success text-success shadow-lg shadow-success/20" : "bg-white/5 border-white/10 text-white/50 hover:border-success/30 hover:text-success/80"}`}
              >
                ▲ BUY
              </button>
              <button
                onClick={() => setDirection("SELL")}
                className={`py-5 rounded-2xl font-black text-xl border-2 transition-all active:scale-[0.97] ${direction === "SELL" ? "bg-danger/20 border-danger text-danger shadow-lg shadow-danger/20" : "bg-white/5 border-white/10 text-white/50 hover:border-danger/30 hover:text-danger/80"}`}
              >
                ▼ SELL
              </button>
            </div>

            {/* SL / TP */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-danger text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-danger rounded-full" /> Stop Loss (pips)
                </label>
                <input
                  type="number"
                  value={slPips}
                  onChange={(e) => setSlPips(e.target.value)}
                  min={1}
                  className="bg-danger/5 border border-danger/20 focus:border-danger/50 rounded-xl px-4 py-3 text-white font-mono focus:outline-none transition-all text-sm"
                  placeholder="e.g. 20"
                />
                {slPips && direction && (
                  <p className="text-danger/60 text-xs font-mono">{(direction === "BUY" ? entryPrice - parseFloat(slPips) * pip : entryPrice + parseFloat(slPips) * pip).toFixed(5)}</p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-success text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-success rounded-full" /> Take Profit (pips)
                </label>
                <input
                  type="number"
                  value={tpPips}
                  onChange={(e) => setTpPips(e.target.value)}
                  min={1}
                  className="bg-success/5 border border-success/20 focus:border-success/50 rounded-xl px-4 py-3 text-white font-mono focus:outline-none transition-all text-sm"
                  placeholder="e.g. 40"
                />
                {tpPips && direction && (
                  <p className="text-success/60 text-xs font-mono">{(direction === "BUY" ? entryPrice + parseFloat(tpPips) * pip : entryPrice - parseFloat(tpPips) * pip).toFixed(5)}</p>
                )}
              </div>
            </div>

            {/* R:R */}
            {slPips && tpPips && parseFloat(slPips) > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-white/3 border border-white/8 rounded-xl">
                <span className="text-white/40 text-xs">Risk:Reward</span>
                <span className="text-white font-bold text-sm">1:{(parseFloat(tpPips) / parseFloat(slPips)).toFixed(1)}</span>
                {parseFloat(tpPips) / parseFloat(slPips) >= 2 && <span className="text-success text-xs font-bold ml-auto">Good R:R</span>}
                {parseFloat(tpPips) / parseFloat(slPips) < 1 && <span className="text-danger text-xs font-bold ml-auto">Poor R:R</span>}
              </div>
            )}

            <Button variant="primary" size="lg" className="w-full" onClick={handleExecute} disabled={!direction || !slPips || !tpPips}>
              Execute Trade →
            </Button>
          </motion.div>
        )}

        {proState === "result" && tradeResult && (
          <motion.div key="result" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
            {/* Outcome card */}
            <div className={`rounded-2xl p-6 border-2 text-center ${tradeResult.outcome === "TP" ? "bg-success/10 border-success/30" : tradeResult.outcome === "SL" ? "bg-danger/10 border-danger/30" : "bg-white/5 border-white/10"}`}>
              <div className="text-5xl mb-3">
                {tradeResult.outcome === "TP" ? "🎯" : tradeResult.outcome === "SL" ? "💥" : "⏰"}
              </div>
              <h3 className={`text-2xl font-black mb-1 ${tradeResult.outcome === "TP" ? "text-success" : tradeResult.outcome === "SL" ? "text-danger" : "text-white"}`}>
                {tradeResult.outcome === "TP" ? "Take Profit Hit!" : tradeResult.outcome === "SL" ? "Stop Loss Hit" : "Trade Still Open"}
              </h3>
              <p className="text-white/50 text-sm mb-4">
                {tradeResult.outcome === "TP"
                  ? `Your ${direction} trade hit the target. Exit: ${tradeResult.exitPrice.toFixed(5)} — ${tpPips} pips profit.`
                  : tradeResult.outcome === "SL"
                  ? `Your ${direction} trade was stopped out. Exit: ${tradeResult.exitPrice.toFixed(5)} — ${slPips} pips loss.`
                  : `Trade didn't reach SL or TP in the simulation window.`}
              </p>

              {/* Feedback */}
              <div className="bg-white/5 rounded-xl p-4 text-left">
                <p className="text-white/30 text-xs font-bold uppercase tracking-widest mb-2">Analysis</p>
                {tradeResult.outcome === "TP" ? (
                  <p className="text-white/70 text-sm">
                    {parseFloat(tpPips) / parseFloat(slPips) >= 2
                      ? "Excellent R:R ratio and a winning trade. This is how consistent traders build accounts."
                      : "Trade won, but consider increasing your R:R ratio to 1:2+ for better long-term results."}
                  </p>
                ) : tradeResult.outcome === "SL" ? (
                  <p className="text-white/70 text-sm">
                    {parseFloat(slPips) > 50
                      ? "Stop loss was very wide. A tighter SL with a better entry point would improve your risk management."
                      : "Losses are part of trading. Your stop loss did exactly what it was supposed to — protect your capital."}
                  </p>
                ) : (
                  <p className="text-white/70 text-sm">The market moved without hitting your levels. Review your target placement — they may be too far from the current price.</p>
                )}
              </div>
            </div>

            <Button variant="primary" size="lg" className="w-full" onClick={newRound}>
              New Trade →
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
