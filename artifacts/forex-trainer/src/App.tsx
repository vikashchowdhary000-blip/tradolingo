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
        explanation: "SELL (going short) means you expect the base currency to fall — you profit when price drops.",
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
        explanation: "A green candle closes HIGHER than it opens — that's bullish. Buyers were in control.",
        candleData: [{ open: 40, high: 80, low: 25, close: 75 }],
      },
      {
        id: "l1-q2",
        type: "candle-identify",
        prompt: "Is this candle BULLISH or BEARISH?",
        options: ["Bullish (price went up)", "Bearish (price went down)"],
        correctIndex: 1,
        explanation: "A red candle closes LOWER than it opens — that's bearish. Sellers were in control.",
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
        explanation: "Three consecutive green candles, each closing higher, form an uptrend — buyers are consistently in control.",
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
        explanation: "Three consecutive red candles, each closing lower, form a downtrend — sellers are driving price lower.",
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
          "Price will definitely continue rising",
        ],
        correctIndex: 1,
        explanation: "A long upper wick means buyers pushed price high, but sellers rejected it and forced it back down — a sign of selling pressure.",
      },
    ],
  },
  {
    id: 2,
    title: "Support & Resistance",
    subtitle: "Key price levels every trader must know",
    icon: "⚡",
    questions: [
      {
        id: "l2-q1",
        type: "text",
        prompt: "What is a SUPPORT level?",
        options: [
          "A price level where selling pressure overwhelms buyers",
          "A price level where buying pressure prevents further decline",
          "The highest price ever reached",
          "A moving average line",
        ],
        correctIndex: 1,
        explanation: "Support is a price floor where demand is strong enough to stop price falling further — buyers step in and push price back up.",
      },
      {
        id: "l2-q2",
        type: "text",
        prompt: "What is a RESISTANCE level?",
        options: [
          "A price ceiling where selling pressure stops price rising further",
          "A price floor where buying pressure is strongest",
          "The lowest price in the last 24 hours",
          "A broker's commission level",
        ],
        correctIndex: 0,
        explanation: "Resistance is a price ceiling — sellers overwhelm buyers at that level, causing price to reverse downward.",
      },
      {
        id: "l2-q3",
        type: "text",
        prompt: "Price has bounced off 1.0850 three times without breaking below. This level is most likely...",
        options: ["Strong resistance", "Strong support", "A random price", "A take-profit level"],
        correctIndex: 1,
        explanation: "If price bounces from the same level multiple times, that level is confirmed as strong support — buyers defend it repeatedly.",
      },
      {
        id: "l2-q4",
        type: "text",
        prompt: "Old resistance that has been broken often becomes...",
        options: ["Irrelevant", "New support", "New resistance again", "A stop-loss target"],
        correctIndex: 1,
        explanation: "This is called 'role reversal' — once price breaks above resistance, that level often becomes new support as previous sellers become buyers.",
      },
      {
        id: "l2-q5",
        type: "text",
        prompt: "Price is approaching a strong resistance zone. What is the safer trade idea?",
        options: [
          "BUY aggressively — price will break through",
          "SELL or wait for confirmation of a rejection at resistance",
          "Ignore the resistance level",
          "Double your lot size",
        ],
        correctIndex: 1,
        explanation: "Trading near resistance requires caution. Waiting for a rejection (e.g. bearish candle) before selling reduces risk.",
      },
      {
        id: "l2-q6",
        type: "text",
        prompt: "Which of these makes a support or resistance level STRONGER?",
        options: [
          "Price only touching it once",
          "Multiple touches and bounces over time",
          "It being a round number like 1.2000",
          "Both B and C",
        ],
        correctIndex: 3,
        explanation: "Levels are stronger when they've been tested multiple times AND are round numbers — psychological price points that attract more orders.",
      },
    ],
  },
  {
    id: 3,
    title: "Pips & Spreads",
    subtitle: "Measure price moves and trading costs",
    icon: "📏",
    questions: [
      {
        id: "l3-q1",
        type: "text",
        prompt: "What is a PIP in forex?",
        options: [
          "A trading platform tool",
          "The smallest standard price movement in a currency pair",
          "A type of currency pair",
          "The broker's profit margin",
        ],
        correctIndex: 1,
        explanation: "A pip (percentage in point) is the smallest standard price move. For most pairs like EUR/USD, 1 pip = 0.0001 (the 4th decimal place).",
      },
      {
        id: "l3-q2",
        type: "text",
        prompt: "EUR/USD moves from 1.0850 to 1.0900. How many pips did it move?",
        options: ["5 pips", "50 pips", "500 pips", "0.005 pips"],
        correctIndex: 1,
        explanation: "1.0900 − 1.0850 = 0.0050, which equals 50 pips. Each 0.0001 = 1 pip.",
      },
      {
        id: "l3-q3",
        type: "text",
        prompt: "What is the SPREAD in forex?",
        options: [
          "The difference between the buy (ask) and sell (bid) price",
          "The total profit from a trade",
          "The number of pips price moved today",
          "The distance to your stop loss",
        ],
        correctIndex: 0,
        explanation: "The spread is the gap between the Ask (buy) and Bid (sell) price — it's the broker's built-in commission on every trade.",
      },
      {
        id: "l3-q4",
        type: "text",
        prompt: "EUR/USD bid is 1.0850, ask is 1.0852. What is the spread?",
        options: ["0.2 pips", "2 pips", "20 pips", "1.0852 pips"],
        correctIndex: 1,
        explanation: "Spread = Ask − Bid = 1.0852 − 1.0850 = 0.0002 = 2 pips. You pay this cost the moment you enter a trade.",
      },
      {
        id: "l3-q5",
        type: "text",
        prompt: "You open a BUY trade with a 3-pip spread. How many pips must price move UP before you break even?",
        options: ["0 pips", "1 pip", "3 pips", "30 pips"],
        correctIndex: 2,
        explanation: "You instantly start 3 pips in the red due to the spread. Price must rise 3 pips just to reach break even.",
      },
      {
        id: "l3-q6",
        type: "text",
        prompt: "Which pair typically has a LOWER spread?",
        options: [
          "An exotic pair like USD/TRY",
          "A major pair like EUR/USD",
          "Both have the same spread",
          "Spread doesn't exist in forex",
        ],
        correctIndex: 1,
        explanation: "Major pairs like EUR/USD have the most liquidity — more buyers and sellers means tighter spreads (sometimes below 1 pip). Exotic pairs can have 50+ pip spreads.",
      },
    ],
  },
  {
    id: 4,
    title: "Trend Lines",
    subtitle: "Identify market direction with trend lines",
    icon: "📈",
    questions: [
      {
        id: "l4-q1",
        type: "text",
        prompt: "An UPTREND is defined by...",
        options: [
          "Lower highs and lower lows",
          "Higher highs and higher lows",
          "Equal highs and equal lows",
          "Randomly moving prices",
        ],
        correctIndex: 1,
        explanation: "An uptrend forms when each price swing makes a HIGHER HIGH and a HIGHER LOW — the market is steadily climbing.",
      },
      {
        id: "l4-q2",
        type: "text",
        prompt: "A DOWNTREND is defined by...",
        options: [
          "Higher highs and higher lows",
          "Lower highs and lower lows",
          "Price moving sideways",
          "Three consecutive green candles",
        ],
        correctIndex: 1,
        explanation: "A downtrend forms when each swing makes a LOWER HIGH and a LOWER LOW — the market is progressively falling.",
      },
      {
        id: "l4-q3",
        type: "candle-trend",
        prompt: "Looking at these candles, what is the market doing?",
        options: ["Making higher highs and higher lows — uptrend", "Making lower highs and lower lows — downtrend", "Ranging sideways", "Reversing trend"],
        correctIndex: 0,
        explanation: "Each candle closes higher and the lows are rising — a classic uptrend structure with higher highs and higher lows.",
        candleData: [
          { open: 20, high: 38, low: 15, close: 35 },
          { open: 35, high: 55, low: 32, close: 52 },
          { open: 52, high: 75, low: 48, close: 72 },
        ],
      },
      {
        id: "l4-q4",
        type: "text",
        prompt: "The trend is your friend' means...",
        options: [
          "Always trade against the current trend",
          "It's safer to trade in the direction of the trend than against it",
          "Trends never reverse",
          "You should only trade when there is no trend",
        ],
        correctIndex: 1,
        explanation: "Trading in the direction of the trend puts momentum on your side. Counter-trend trading is riskier and requires more skill.",
      },
      {
        id: "l4-q5",
        type: "text",
        prompt: "An uptrend TREND LINE is drawn by connecting...",
        options: [
          "The highest peaks of each rally",
          "The lowest swing lows (higher lows)",
          "The opening prices",
          "The 50-day moving average points",
        ],
        correctIndex: 1,
        explanation: "An uptrend line is drawn below price, connecting rising swing lows. It acts as dynamic support — a bounce off it is often a BUY signal.",
      },
      {
        id: "l4-q6",
        type: "text",
        prompt: "Price has been in an uptrend but makes a LOWER LOW for the first time. This suggests...",
        options: [
          "The trend is stronger than ever",
          "A potential trend reversal or weakening — caution is needed",
          "A guaranteed short-selling opportunity",
          "Nothing significant",
        ],
        correctIndex: 1,
        explanation: "A lower low breaks the uptrend structure. It doesn't guarantee a reversal, but it's a warning sign that the trend may be losing momentum.",
      },
    ],
  },
  {
    id: 5,
    title: "Risk Management",
    subtitle: "Protect your capital with smart rules",
    icon: "🛡",
    questions: [
      {
        id: "l5-q1",
        type: "text",
        prompt: "What is a STOP LOSS?",
        options: [
          "A strategy to double down when losing",
          "An order that automatically closes your trade at a predetermined loss level",
          "The maximum profit target",
          "A tool to prevent slippage",
        ],
        correctIndex: 1,
        explanation: "A stop loss is your safety net — it automatically exits your trade if price moves against you to a set level, limiting your loss.",
      },
      {
        id: "l5-q2",
        type: "text",
        prompt: "What is a TAKE PROFIT?",
        options: [
          "An order that locks in your profit by closing the trade at a target price",
          "A tax on trading profits",
          "A way to increase your position size",
          "The spread charged by the broker",
        ],
        correctIndex: 0,
        explanation: "A take profit automatically closes your trade when price reaches your target, securing your gains without needing to watch the screen.",
      },
      {
        id: "l5-q3",
        type: "text",
        prompt: "The 1% rule means...",
        options: [
          "Only 1% of your trades should be winners",
          "Never risk more than 1% of your account on a single trade",
          "Always aim for 1% profit per trade",
          "Open 1 trade per day maximum",
        ],
        correctIndex: 1,
        explanation: "The 1% rule protects your account from ruin — even with 10 consecutive losses, you'd still have 90%+ of your capital. Risking more amplifies drawdowns dangerously.",
      },
      {
        id: "l5-q4",
        type: "text",
        prompt: "What does RISK:REWARD ratio of 1:2 mean?",
        options: [
          "You risk 2 pips to make 1 pip",
          "You risk 1 unit to potentially make 2 units",
          "You win 2 out of every 3 trades",
          "Your stop loss is twice your take profit",
        ],
        correctIndex: 1,
        explanation: "A 1:2 risk:reward means for every $100 you risk, you target $200 profit. With 1:2, you can be right less than 50% of the time and still be profitable.",
      },
      {
        id: "l5-q5",
        type: "text",
        prompt: "You have a $10,000 account. Using the 1% rule, what's the max you should risk per trade?",
        options: ["$10", "$100", "$1,000", "$500"],
        correctIndex: 1,
        explanation: "$10,000 × 1% = $100. This keeps any single loss small relative to your total capital.",
      },
      {
        id: "l5-q6",
        type: "text",
        prompt: "Which approach is MORE dangerous for long-term trading?",
        options: [
          "Always using a stop loss",
          "Trading without a stop loss and hoping price recovers",
          "Using a 1:2 risk:reward ratio",
          "Risking 1% per trade",
        ],
        correctIndex: 1,
        explanation: "Trading without a stop loss exposes you to unlimited losses. One bad trade without a stop can wipe out months of gains — or your entire account.",
      },
    ],
  },
  {
    id: 6,
    title: "Currency Pairs",
    subtitle: "Majors, minors, and exotic pairs",
    icon: "💱",
    questions: [
      {
        id: "l6-q1",
        type: "text",
        prompt: "In the pair EUR/USD, which is the BASE currency?",
        options: ["USD", "EUR", "Both equally", "Neither — it depends on the trade direction"],
        correctIndex: 1,
        explanation: "The BASE currency is always the first one in the pair. EUR/USD means you're buying or selling EUR against the dollar.",
      },
      {
        id: "l6-q2",
        type: "text",
        prompt: "Which of these is a MAJOR currency pair?",
        options: ["EUR/TRY", "GBP/JPY", "EUR/USD", "AUD/NZD"],
        correctIndex: 2,
        explanation: "Major pairs all involve USD paired with another top currency (EUR, GBP, JPY, CHF, AUD, CAD, NZD). EUR/USD is the most traded pair in the world.",
      },
      {
        id: "l6-q3",
        type: "text",
        prompt: "What makes a pair EXOTIC?",
        options: [
          "It involves two major currencies",
          "It pairs a major currency with a currency from an emerging or smaller economy",
          "It has very low spreads",
          "It is traded only on weekends",
        ],
        correctIndex: 1,
        explanation: "Exotic pairs (like USD/MXN or EUR/TRY) mix a major currency with an emerging market currency. They have higher spreads and more volatility.",
      },
      {
        id: "l6-q4",
        type: "text",
        prompt: "EUR/USD is at 1.1000. This means...",
        options: [
          "1 USD buys 1.1000 EUR",
          "1 EUR buys 1.1000 USD",
          "The spread is 1.1000 pips",
          "Price has moved 1.1000 pips today",
        ],
        correctIndex: 1,
        explanation: "The quote shows how much of the QUOTE currency (USD) you get for 1 unit of the BASE currency (EUR). At 1.1000, 1 EUR = 1.10 USD.",
      },
      {
        id: "l6-q5",
        type: "text",
        prompt: "A CROSS pair is...",
        options: [
          "Any pair that includes USD",
          "A pair that doesn't include USD (e.g. EUR/GBP)",
          "A pair traded across two exchanges",
          "A pair with opposite correlation to EUR/USD",
        ],
        correctIndex: 1,
        explanation: "Cross pairs (minors) don't include USD — like EUR/GBP, GBP/JPY, EUR/JPY. They often have wider spreads than majors.",
      },
      {
        id: "l6-q6",
        type: "text",
        prompt: "Which pair is generally the MOST liquid and has the TIGHTEST spread?",
        options: ["USD/ZAR", "EUR/USD", "GBP/JPY", "USD/TRY"],
        correctIndex: 1,
        explanation: "EUR/USD accounts for roughly 30% of all daily forex volume — the most liquid pair in the world, resulting in the tightest spreads.",
      },
    ],
  },
  {
    id: 7,
    title: "Moving Averages",
    subtitle: "Smooth price data to find trends",
    icon: "〰",
    questions: [
      {
        id: "l7-q1",
        type: "text",
        prompt: "What does a Moving Average (MA) do?",
        options: [
          "Predicts the exact future price",
          "Smooths out price data to reveal the underlying trend",
          "Shows the current bid-ask spread",
          "Calculates your trade profit automatically",
        ],
        correctIndex: 1,
        explanation: "A moving average averages the closing prices over N periods, filtering out short-term noise to show the broader trend direction.",
      },
      {
        id: "l7-q2",
        type: "text",
        prompt: "The 50-period MA is ABOVE the 200-period MA. This is known as...",
        options: ["A death cross — bearish signal", "A golden cross — bullish signal", "A doji pattern", "A support break"],
        correctIndex: 1,
        explanation: "When the fast MA (50) crosses above the slow MA (200), it's called a Golden Cross — widely seen as a long-term bullish signal.",
      },
      {
        id: "l7-q3",
        type: "text",
        prompt: "The 50-period MA crosses BELOW the 200-period MA. This is called...",
        options: ["A golden cross — bullish", "A death cross — bearish signal", "Support confirmation", "A trend continuation"],
        correctIndex: 1,
        explanation: "A Death Cross occurs when the fast MA falls below the slow MA — it signals that momentum has turned bearish over the longer term.",
      },
      {
        id: "l7-q4",
        type: "text",
        prompt: "What is the key difference between SMA and EMA?",
        options: [
          "SMA only works for stocks, EMA for forex",
          "EMA gives more weight to recent prices, making it faster to react",
          "SMA is more accurate than EMA always",
          "They produce identical results",
        ],
        correctIndex: 1,
        explanation: "The Exponential Moving Average (EMA) weights recent prices more heavily, so it reacts faster to price changes than the Simple Moving Average (SMA).",
      },
      {
        id: "l7-q5",
        type: "text",
        prompt: "Price is above the 200 MA. What does this generally indicate?",
        options: [
          "The market is in a long-term bearish trend",
          "The market is in a long-term bullish trend",
          "Price is about to crash",
          "The MA is broken and irrelevant",
        ],
        correctIndex: 1,
        explanation: "When price trades above the 200 MA, the long-term trend is considered bullish. Many institutional traders use the 200 MA as a key directional filter.",
      },
      {
        id: "l7-q6",
        type: "text",
        prompt: "Moving averages are LAGGING indicators. This means...",
        options: [
          "They show data from the future",
          "They are based on past prices and react after the move has started",
          "They are unreliable and should never be used",
          "They only work on daily charts",
        ],
        correctIndex: 1,
        explanation: "MAs lag because they're calculated from historical data. They confirm trends rather than predict them — useful for filtering noise, not for precise entries.",
      },
    ],
  },
  {
    id: 8,
    title: "Chart Patterns",
    subtitle: "Recognize high-probability setups",
    icon: "🔷",
    questions: [
      {
        id: "l8-q1",
        type: "text",
        prompt: "A DOUBLE TOP pattern signals...",
        options: [
          "Price will continue rising strongly",
          "A potential bearish reversal after two failed attempts at the same high",
          "Strong support below price",
          "A continuation of the uptrend",
        ],
        correctIndex: 1,
        explanation: "A Double Top (M-shape) forms when price fails twice to break a resistance level — sellers defended that high twice, signaling a likely reversal down.",
      },
      {
        id: "l8-q2",
        type: "text",
        prompt: "A DOUBLE BOTTOM pattern signals...",
        options: [
          "A likely continuation lower",
          "A potential bullish reversal after two failed attempts to break a support low",
          "Strong resistance above price",
          "An exhausted downtrend that will continue",
        ],
        correctIndex: 1,
        explanation: "A Double Bottom (W-shape) forms when price bounces twice from the same support level — buyers defended it twice, signaling a likely reversal up.",
      },
      {
        id: "l8-q3",
        type: "candle-trend",
        prompt: "What does this candle formation suggest? (Small body, long wick above)",
        options: ["Bullish continuation — BUY", "Bearish rejection — sellers pushed price down from highs", "Neutral — no signal", "A breakout to the upside"],
        correctIndex: 1,
        explanation: "A small body with a long upper wick (shooting star / pin bar) shows buyers tried to push higher but were rejected — often a bearish reversal signal.",
        candleData: [{ open: 55, high: 90, low: 50, close: 58 }],
      },
      {
        id: "l8-q4",
        type: "candle-trend",
        prompt: "What does this hammer candle suggest?",
        options: ["Bearish continuation — SELL", "Bullish reversal signal — sellers failed, buyers took over", "Strong downtrend continues", "No meaningful signal"],
        correctIndex: 1,
        explanation: "A hammer has a small body at the top and a long lower wick — sellers pushed price low but buyers surged back and closed near the open. Often a bullish reversal signal.",
        candleData: [{ open: 60, high: 65, low: 20, close: 58 }],
      },
      {
        id: "l8-q5",
        type: "text",
        prompt: "What is a FLAG pattern?",
        options: [
          "A sharp reversal against the trend",
          "A brief consolidation (small range) after a strong move, before continuing in the same direction",
          "Three candles in the opposite direction",
          "A breakout with high volume",
        ],
        correctIndex: 1,
        explanation: "A flag is a short pause after a strong move — price consolidates in a tight range before the trend resumes. It's a continuation pattern, not a reversal.",
      },
      {
        id: "l8-q6",
        type: "text",
        prompt: "A HEAD AND SHOULDERS pattern signals...",
        options: [
          "A strong uptrend continuation",
          "A major bearish reversal when the neckline breaks",
          "A sideways market with no direction",
          "A guaranteed profit opportunity",
        ],
        correctIndex: 1,
        explanation: "Head & Shoulders (left shoulder, higher head, lower right shoulder) is one of the most reliable reversal patterns. Breaking the neckline confirms the reversal down.",
      },
    ],
  },
  {
    id: 9,
    title: "Market Sessions",
    subtitle: "When the world's markets are open",
    icon: "🌍",
    questions: [
      {
        id: "l9-q1",
        type: "text",
        prompt: "The forex market is open...",
        options: [
          "Monday to Friday, 9am to 5pm",
          "24 hours a day, 5 days a week",
          "24 hours a day, 7 days a week",
          "Only during US trading hours",
        ],
        correctIndex: 1,
        explanation: "Forex trades 24/5 — it follows the sun across time zones, from Sydney open on Monday to New York close on Friday.",
      },
      {
        id: "l9-q2",
        type: "text",
        prompt: "Which trading session has the MOST volatility and volume overall?",
        options: ["Tokyo Session", "Sydney Session", "London Session", "New York Session"],
        correctIndex: 2,
        explanation: "London is the world's largest forex trading hub — approximately 34% of all forex volume is traded during London hours, making it the most active session.",
      },
      {
        id: "l9-q3",
        type: "text",
        prompt: "The LONDON–NEW YORK overlap (roughly 13:00–17:00 UTC) is significant because...",
        options: [
          "It's the quietest time to trade",
          "It combines the two biggest sessions, creating the highest liquidity and volatility of the day",
          "Spreads are widest during this period",
          "Only USD pairs move during this overlap",
        ],
        correctIndex: 1,
        explanation: "The London-NY overlap is the most active 4-hour window in forex — both major financial centers are open simultaneously, maximizing volume and movement.",
      },
      {
        id: "l9-q4",
        type: "text",
        prompt: "Which pairs are most active during the TOKYO session?",
        options: ["EUR/USD and GBP/USD", "USD/JPY, AUD/USD, and NZD/USD", "EUR/GBP and USD/CHF", "All pairs are equally active"],
        correctIndex: 1,
        explanation: "Asian session activity centers on JPY, AUD, and NZD pairs — currencies linked to Asia-Pacific economies. EUR/USD is quieter during this time.",
      },
      {
        id: "l9-q5",
        type: "text",
        prompt: "What typically happens to spreads when the market OPENS after the weekend?",
        options: [
          "Spreads are at their tightest — best time to trade",
          "Spreads can be wider due to lower liquidity and potential gap risk",
          "Spreads are the same as during peak hours",
          "Spreads don't exist at market open",
        ],
        correctIndex: 1,
        explanation: "At the Monday open (Sydney), liquidity is lower and weekend news can cause gaps. Spreads widen temporarily and prices can jump unpredictably.",
      },
      {
        id: "l9-q6",
        type: "text",
        prompt: "A 'gap' in forex occurs when...",
        options: [
          "The spread is unusually tight",
          "Price opens significantly higher or lower than it closed, leaving a space on the chart",
          "Two candles have the same closing price",
          "Volume drops to zero",
        ],
        correctIndex: 1,
        explanation: "Gaps happen over weekends or major news events when price 'jumps' — the market closed at one level and reopened at another without trading in between.",
      },
    ],
  },
  {
    id: 10,
    title: "Trading Psychology",
    subtitle: "The mindset behind consistent profits",
    icon: "🧠",
    questions: [
      {
        id: "l10-q1",
        type: "text",
        prompt: "What is FOMO in trading?",
        options: [
          "A type of chart indicator",
          "Fear Of Missing Out — entering trades impulsively because you don't want to miss a move",
          "A risk management strategy",
          "The acronym for a forex trading platform",
        ],
        correctIndex: 1,
        explanation: "FOMO causes traders to chase trades that have already moved — often buying at the top or selling at the bottom. It's one of the most costly emotional traps.",
      },
      {
        id: "l10-q2",
        type: "text",
        prompt: "REVENGE TRADING refers to...",
        options: [
          "Shorting a pair you previously went long on",
          "Jumping back into the market impulsively after a loss to 'win it back'",
          "A strategy for recovering from drawdowns",
          "Trading the same pair twice in one day",
        ],
        correctIndex: 1,
        explanation: "Revenge trading is emotionally driven — you're not following your plan, you're reacting. It often leads to bigger losses as you abandon risk rules.",
      },
      {
        id: "l10-q3",
        type: "text",
        prompt: "What is OVERTRADING?",
        options: [
          "Using too large a position size",
          "Opening too many trades or trading too frequently, often outside your strategy rules",
          "Trading on too many platforms at once",
          "Holding a trade for too long",
        ],
        correctIndex: 1,
        explanation: "Overtrading happens when emotion drives you to open trades without proper setups — it racks up spread costs and increases risk exposure well beyond your plan.",
      },
      {
        id: "l10-q4",
        type: "text",
        prompt: "A trading PLAN is important because...",
        options: [
          "It guarantees profits on every trade",
          "It removes emotional decision-making by defining rules for entry, exit, and risk in advance",
          "Brokers require it by law",
          "It predicts which way the market will move",
        ],
        correctIndex: 1,
        explanation: "A trading plan keeps you disciplined — by defining your rules before you enter a trade, you reduce the impact of fear and greed on your decisions.",
      },
      {
        id: "l10-q5",
        type: "text",
        prompt: "You enter a trade and it moves against you. The psychologically CORRECT response is...",
        options: [
          "Move your stop loss further away to give it more room",
          "Let your pre-set stop loss handle it and accept the outcome",
          "Add more to the position to average down",
          "Close immediately and feel ashamed",
        ],
        correctIndex: 1,
        explanation: "Accepting a stopped-out trade is part of trading. Moving your stop loss is one of the most dangerous habits — it turns a small loss into a catastrophic one.",
      },
      {
        id: "l10-q6",
        type: "text",
        prompt: "Which quality is MOST important for long-term trading success?",
        options: [
          "Predicting every market move correctly",
          "Discipline and consistency in following your strategy",
          "Using the most complex indicators",
          "Trading as many pairs as possible",
        ],
        correctIndex: 1,
        explanation: "Even a simple strategy with consistent discipline outperforms complex systems applied erratically. Discipline — sticking to your rules — is the edge that separates profitable traders.",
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
    <div className="flex flex-col items-center min-h-screen px-4 py-10 gap-6 max-w-md mx-auto">
      <div className="text-center">
        <div className="text-5xl mb-3">📈</div>
        <h1 className="text-3xl font-black text-white tracking-tight">ForexTrainer</h1>
        <p className="text-white/50 mt-2 text-sm">Master the basics, one question at a time</p>
      </div>

      <div className="w-full flex flex-col gap-3">
        <p className="text-white/40 text-xs font-bold uppercase tracking-widest text-center">Choose a level</p>
        {LEVELS.map((level) => (
          <button
            key={level.id}
            onClick={() => onSelectLevel(level.id)}
            className="group w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-4 text-left transition-all active:scale-[0.98] flex items-center gap-4"
          >
            <div className="text-2xl w-11 h-11 flex items-center justify-center bg-white/5 rounded-xl shrink-0 font-mono">
              {level.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white text-sm">Level {level.id}: {level.title}</div>
              <div className="text-white/40 text-xs mt-0.5 truncate">{level.subtitle}</div>
            </div>
            <svg className="w-4 h-4 text-white/30 group-hover:text-white/60 shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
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
  const [gameOverPending, setGameOverPending] = useState(false);

  const question = questions[questionIndex];

  const handleAnswer = useCallback(
    (index: number) => {
      if (feedback || gameOverPending) return;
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
          setGameOverPending(true);
          setTimeout(() => onGameOver(), 1400);
        }
      }
    },
    [feedback, question, streak, hearts, onGameOver, gameOverPending]
  );

  const handleNext = useCallback(() => {
    if (gameOverPending) return;
    const next = questionIndex + 1;
    if (next >= questions.length) {
      onComplete(score, questions.length, bestStreak);
    } else {
      setExiting(true);
      setTimeout(() => {
        setQuestionIndex(next);
        setFeedback(null);
        setExiting(false);
      }, 250);
    }
  }, [questionIndex, questions.length, onComplete, score, bestStreak, gameOverPending]);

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
            {question.candleData && (
              <div className="bg-[#0d1520] border border-white/8 rounded-2xl p-5 flex items-center justify-center">
                <CandleChart candles={question.candleData} />
              </div>
            )}

            <h2 className="text-xl font-black text-white leading-snug">{question.prompt}</h2>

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

      <div className="mt-auto pt-2">
        <AnimatePresence>
          {feedback && !gameOverPending && (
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
