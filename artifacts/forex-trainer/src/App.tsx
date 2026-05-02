import React, { useState, useEffect, useCallback, useMemo } from "react";
import { ArrowUp, ArrowDown, Activity, ChevronRight, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Types
type Candle = {
  open: number;
  high: number;
  low: number;
  close: number;
  time: number;
};

type GameState = "guessing" | "revealed";
type Action = "BUY" | "SELL" | null;

// Game Logic
function generateCandleData(count: number): Candle[] {
  const candles: Candle[] = [];
  let price = 1.0800 + Math.random() * 0.02; // EUR/USD range
  for (let i = 0; i < count; i++) {
    const open = price;
    const move = (Math.random() - 0.48) * 0.004; // slight upward bias
    const close = open + move;
    const high = Math.max(open, close) + Math.random() * 0.002;
    const low = Math.min(open, close) - Math.random() * 0.002;
    candles.push({ open, high, low, close, time: i });
    price = close;
  }
  return candles;
}

export default function App() {
  // Add dark mode by default on mount
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const [candles, setCandles] = useState<Candle[]>([]);
  const [revealCandle, setRevealCandle] = useState<Candle | null>(null);
  
  const [gameState, setGameState] = useState<GameState>("guessing");
  const [userChoice, setUserChoice] = useState<Action>(null);
  const [score, setScore] = useState({ correct: 0, total: 0, streak: 0 });

  const startNewRound = useCallback(() => {
    const newCandles = generateCandleData(21);
    setCandles(newCandles.slice(0, 20));
    setRevealCandle(newCandles[20]);
    setGameState("guessing");
    setUserChoice(null);
  }, []);

  // Initialize first round
  useEffect(() => {
    startNewRound();
  }, [startNewRound]);

  const handleChoice = useCallback((choice: Action) => {
    if (gameState !== "guessing" || !revealCandle) return;
    
    setUserChoice(choice);
    setGameState("revealed");
    
    const isBullish = revealCandle.close > revealCandle.open;
    const correctCall = isBullish ? "BUY" : "SELL";
    const isCorrect = choice === correctCall;
    
    setScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
      streak: isCorrect ? prev.streak + 1 : 0
    }));
  }, [gameState, revealCandle]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "guessing") return;
      if (e.key.toLowerCase() === 'b') handleChoice("BUY");
      if (e.key.toLowerCase() === 's') handleChoice("SELL");
      if (e.key === 'Enter' && gameState === "revealed") startNewRound();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, handleChoice, startNewRound]);

  // Derived chart data
  const chartCandles = useMemo(() => {
    if (gameState === "revealed" && revealCandle) {
      return [...candles, revealCandle];
    }
    return candles;
  }, [candles, revealCandle, gameState]);

  const minPrice = useMemo(() => Math.min(...chartCandles.map(c => c.low)) - 0.002, [chartCandles]);
  const maxPrice = useMemo(() => Math.max(...chartCandles.map(c => c.high)) + 0.002, [chartCandles]);
  
  const currentPrice = candles.length > 0 ? candles[candles.length - 1].close : 1.0800;
  const isBullish = revealCandle ? revealCandle.close > revealCandle.open : false;
  const correctCall = isBullish ? "BUY" : "SELL";
  const isCorrect = userChoice === correctCall;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-primary">
            <Activity className="w-5 h-5" />
            <h1 className="font-bold tracking-tight text-lg">ForexTrainer</h1>
          </div>
          <div className="px-3 py-1 rounded-md bg-muted/50 border border-border text-sm font-mono flex items-center gap-2">
            <span className="font-semibold text-foreground">EUR/USD</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">1H</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <AnimatePresence mode="popLayout">
            {score.streak >= 3 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 text-accent font-bold"
              >
                <Zap className="w-4 h-4 fill-accent" />
                <span>{score.streak} Streak</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="flex flex-col items-end">
            <div className="text-sm font-medium flex items-center gap-2">
              <span className="text-muted-foreground">Score:</span>
              <span className="text-foreground">{score.correct} / {score.total}</span>
            </div>
            {score.total > 0 && (
              <div className="text-xs text-muted-foreground mt-0.5">
                {Math.round((score.correct / score.total) * 100)}% Win Rate
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 max-w-5xl mx-auto w-full gap-8">
        
        {/* Chart Area */}
        <div className="w-full relative">
          <div className="bg-card border border-border rounded-xl shadow-xl overflow-hidden relative">
            
            {/* SVG Chart */}
            <div className="w-full aspect-[21/9] p-4 pr-16 pb-8 relative">
              <svg width="100%" height="100%" preserveAspectRatio="none" className="overflow-visible">
                {/* Grid */}
                <g className="text-border/40" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4">
                  {[0.25, 0.5, 0.75].map(y => (
                    <line key={`g-y-${y}`} x1="0" y1={`${y * 100}%`} x2="100%" y2={`${y * 100}%`} />
                  ))}
                  {[0.2, 0.4, 0.6, 0.8].map(x => (
                    <line key={`g-x-${x}`} x1={`${x * 100}%`} y1="0" x2={`${x * 100}%`} y2="100%" />
                  ))}
                </g>

                {/* Candles */}
                {chartCandles.map((c, i) => {
                  const width = 100 / 21; // 21 candles max
                  const x = i * width + (width / 2);
                  const isGreen = c.close >= c.open;
                  const colorClass = isGreen ? "text-primary" : "text-destructive";
                  
                  const getY = (val: number) => 100 - ((val - minPrice) / (maxPrice - minPrice)) * 100;
                  const top = getY(Math.max(c.open, c.close));
                  const bottom = getY(Math.min(c.open, c.close));
                  const height = Math.max(0.5, bottom - top);
                  
                  const isReveal = i === 20;

                  return (
                    <g key={c.time} className={`${colorClass} transition-all duration-300`}>
                      {isReveal ? (
                        <motion.g
                          initial={{ opacity: 0, scaleY: 0 }}
                          animate={{ opacity: 1, scaleY: 1 }}
                          transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
                          style={{ transformOrigin: `50% ${getY(c.open)}%` }}
                        >
                          <line x1={`${x}%`} y1={`${getY(c.high)}%`} x2={`${x}%`} y2={`${getY(c.low)}%`} stroke="currentColor" strokeWidth="2" />
                          <rect x={`${x - width/3}%`} y={`${top}%`} width={`${width/1.5}%`} height={`${height}%`} fill="currentColor" rx="1" />
                        </motion.g>
                      ) : (
                        <g>
                          <line x1={`${x}%`} y1={`${getY(c.high)}%`} x2={`${x}%`} y2={`${getY(c.low)}%`} stroke="currentColor" strokeWidth="2" />
                          <rect x={`${x - width/3}%`} y={`${top}%`} width={`${width/1.5}%`} height={`${height}%`} fill="currentColor" rx="1" />
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Current Price Line */}
              {gameState === "guessing" && (
                <div 
                  className="absolute left-0 right-0 border-t border-dashed border-muted-foreground/50 z-10 pointer-events-none"
                  style={{ top: `${(1 - (currentPrice - minPrice) / (maxPrice - minPrice)) * 100}%`, marginTop: '1rem' }}
                >
                  <div className="absolute right-0 translate-x-full -translate-y-1/2 bg-muted text-muted-foreground px-2 py-0.5 text-xs font-mono rounded-r-md border border-l-0 border-border">
                    {currentPrice.toFixed(5)}
                  </div>
                </div>
              )}
            </div>

            {/* Y-Axis Labels */}
            <div className="absolute right-0 top-4 bottom-8 w-16 flex flex-col justify-between items-center text-[10px] font-mono text-muted-foreground py-1 border-l border-border/50 bg-card/50">
              <span>{maxPrice.toFixed(4)}</span>
              <span>{((maxPrice + minPrice) / 2).toFixed(4)}</span>
              <span>{minPrice.toFixed(4)}</span>
            </div>
            
            {/* X-Axis Gradient Fade */}
            <div className="absolute bottom-0 left-0 right-16 h-8 bg-gradient-to-t from-card to-transparent pointer-events-none" />
          </div>

          {/* Market Info Panel */}
          <div className="flex items-center justify-between mt-4 px-2">
            <div className="flex gap-6 text-sm">
              <div className="flex flex-col">
                <span className="text-muted-foreground text-xs uppercase tracking-wider">Price</span>
                <span className="font-mono font-bold text-foreground">{currentPrice.toFixed(5)}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-muted-foreground text-xs uppercase tracking-wider">Spread</span>
                <span className="font-mono font-bold text-foreground text-opacity-80">1.2 pips</span>
              </div>
              <div className="flex flex-col">
                <span className="text-muted-foreground text-xs uppercase tracking-wider">Trend</span>
                <div className="flex items-center gap-1 font-semibold text-primary">
                  <ArrowUp className="w-3 h-3" />
                  <span>Bullish</span>
                </div>
              </div>
            </div>
            
            {gameState === "guessing" && (
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
                </span>
                <span className="text-xs font-medium text-destructive tracking-widest uppercase">Live Data</span>
              </div>
            )}
          </div>
        </div>

        {/* Decision Area */}
        <div className="w-full max-w-md mx-auto relative h-32">
          <AnimatePresence mode="wait">
            {gameState === "guessing" ? (
              <motion.div 
                key="controls"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-2 gap-4 h-full"
              >
                <button
                  onClick={() => handleChoice("BUY")}
                  className="group relative flex flex-col items-center justify-center bg-card hover:bg-card/80 border-2 border-primary/20 hover:border-primary/50 text-primary rounded-2xl transition-all active:scale-95 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                  <span className="text-2xl font-black tracking-widest">BUY</span>
                  <div className="mt-2 flex items-center gap-1 text-xs opacity-60 font-mono">
                    <kbd className="bg-background px-1.5 py-0.5 rounded border border-border font-sans">B</kbd>
                  </div>
                </button>

                <button
                  onClick={() => handleChoice("SELL")}
                  className="group relative flex flex-col items-center justify-center bg-card hover:bg-card/80 border-2 border-destructive/20 hover:border-destructive/50 text-destructive rounded-2xl transition-all active:scale-95 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-destructive/5 group-hover:bg-destructive/10 transition-colors" />
                  <span className="text-2xl font-black tracking-widest">SELL</span>
                  <div className="mt-2 flex items-center gap-1 text-xs opacity-60 font-mono">
                    <kbd className="bg-background px-1.5 py-0.5 rounded border border-border font-sans">S</kbd>
                  </div>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`flex flex-col h-full rounded-2xl border-2 p-6 justify-center items-center text-center shadow-2xl ${
                  isCorrect 
                    ? "border-primary/50 bg-primary/5 shadow-primary/10" 
                    : "border-destructive/50 bg-destructive/5 shadow-destructive/10"
                }`}
              >
                <h3 className={`text-xl font-bold mb-2 flex items-center gap-2 ${isCorrect ? "text-primary" : "text-destructive"}`}>
                  {isCorrect ? "✓ Correct Call!" : "✗ Wrong Call"}
                </h3>
                
                <p className="text-sm text-foreground/80 mb-4 max-w-sm">
                  {isCorrect 
                    ? `Great read. The market moved in your favor. A clear ${correctCall} signal.`
                    : `The correct call was ${correctCall}. The price ${isBullish ? 'broke upward' : 'dropped sharply'}.`}
                </p>

                <button
                  onClick={startNewRound}
                  className="flex items-center gap-2 bg-foreground text-background hover:bg-foreground/90 px-6 py-2.5 rounded-full font-bold text-sm transition-transform active:scale-95"
                >
                  Next Round
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}
