import type { CandleSpec } from "./questions";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProLessonSection {
  icon:       string;
  title:      string;
  body:       string;
  highlight?: string;
  example?:   string;
}

export interface ProQuizQuestion {
  prompt:       string;
  options:      string[];
  correctIndex: number;
  explanation:  string;
}

export interface ProLevel {
  id:              number;
  icon:            string;
  title:           string;
  subtitle:        string;
  // Lesson
  lessonEmoji:     string;
  willLearn:       string[];
  lessonSections:  ProLessonSection[];
  keyRules:        string[];
  // Scenario
  pair:            string;
  pairLabel:       string;
  timeframe:       string;
  storyTitle:      string;
  storyContext:    string;
  setupSignal:     string;
  correctDir:      "BUY" | "SELL";
  recommendedSL:   number;
  recommendedTP:   number;
  analysisWin:     string;
  analysisLoss:    string;
  historyCandles:  CandleSpec[];
  // Quiz
  quiz:            ProQuizQuestion[];
}

// ─── Helper: build a deterministic candle sequence ────────────────────────────

type Step = { d: 1 | -1; body: number; wick: number };

function buildCandles(start: number, steps: Step[]): CandleSpec[] {
  let price = start;
  return steps.map(({ d, body, wick }) => {
    const open  = price;
    const close = open + d * body;
    const high  = Math.max(open, close) + wick;
    const low   = Math.min(open, close) - wick * 0.4;
    price = close;
    return { open, high, low, close };
  });
}

// ─── Pro Levels ───────────────────────────────────────────────────────────────

export const PRO_LEVELS: ProLevel[] = [

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 0 — Uptrend Pullback
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 0,
    icon: "📈",
    title: "Uptrend Pullback",
    subtitle: "Buy the dip in a bull market",

    lessonEmoji: "🚀",
    willLearn: [
      "How to identify a healthy uptrend",
      "What a pullback looks like vs a reversal",
      "Where to enter a buy trade in an uptrend",
      "How to set SL below the previous low",
    ],
    lessonSections: [
      {
        icon: "📐",
        title: "The Anatomy of an Uptrend",
        body: "An uptrend is a series of Higher Highs (HH) and Higher Lows (HL). Price doesn't move in a straight line — it zigzags up. Each pullback creates a Higher Low, then price makes a new Higher High. This repeating pattern is your confirmation that buyers are in control.",
        highlight: "Higher Highs + Higher Lows = Healthy Uptrend",
        example: "Swing High at 1.0950 → Pull back to 1.0880 (HL) → New High at 1.1010. That's an uptrend.",
      },
      {
        icon: "🎯",
        title: "Where to Enter",
        body: "The best entries in an uptrend are on the pullback — when price dips back to a key support area (previous swing high, moving average, or round number). You're buying at a discount and getting in the direction of the trend.",
        highlight: "Enter on the pullback — not at the top of a move.",
        example: "Price pulls back to the 1.0880 zone where it was previously resistance (now support). That's your entry zone.",
      },
      {
        icon: "🛑",
        title: "Setting Your Stop Loss",
        body: "In an uptrend pullback, your stop loss goes BELOW the most recent Higher Low. If price breaks below that low, the uptrend structure is broken and you should be out. A broken HL means the trend may be reversing.",
        highlight: "SL = Just below the most recent Higher Low",
        example: "Last HL formed at 1.0855. Set SL at 1.0840 — below that swing low by a safe buffer.",
      },
      {
        icon: "✅",
        title: "Take Profit Target",
        body: "Target the next swing high or a significant resistance level. In an uptrend, price is likely to continue making Higher Highs, so set your TP at a previous peak or a round number above entry.",
        highlight: "TP = Previous swing high or next major resistance",
        example: "Entry at 1.0880, previous swing high at 1.0960. TP = 1.0960 → 80 pip trade.",
      },
    ],
    keyRules: [
      "Only BUY in an uptrend — never fight the trend",
      "Enter on pullbacks to support, not after a big green candle",
      "SL must be below the most recent Higher Low",
      "Minimum R:R of 1:2 before entering",
      "If price breaks the last HL, the trend may be over — reassess",
    ],

    pair: "EURUSD",
    pairLabel: "EUR/USD",
    timeframe: "1H",
    storyTitle: "EUR/USD Uptrend — Pullback to Support",
    storyContext: "EUR/USD has been in a strong uptrend since last week. The pair made a new swing high at 1.0975 and has now pulled back to the 1.0870 zone — the area where buyers previously pushed price higher. A bullish engulfing candle has just closed above 1.0870.",
    setupSignal: "Bullish engulfing at Higher Low (1.0870 support). Uptrend intact.",
    correctDir: "BUY",
    recommendedSL: 25,
    recommendedTP: 60,
    analysisWin: "Perfect read. You identified the uptrend structure and bought the pullback at support with a 1:2+ R:R. This is the bread and butter of trend trading.",
    analysisLoss: "The trend was up and you sold — or your SL was too tight. In a clear uptrend, the bias is always BUY on dips. Wait for pullbacks to key levels and enter with the trend.",
    historyCandles: buildCandles(1.0800, [
      { d:  1, body: 0.0032, wick: 0.0008 },
      { d:  1, body: 0.0028, wick: 0.0006 },
      { d: -1, body: 0.0014, wick: 0.0010 },
      { d:  1, body: 0.0030, wick: 0.0007 },
      { d:  1, body: 0.0025, wick: 0.0008 },
      { d: -1, body: 0.0012, wick: 0.0009 },
      { d:  1, body: 0.0038, wick: 0.0010 },
      { d:  1, body: 0.0022, wick: 0.0006 },
      { d:  1, body: 0.0028, wick: 0.0012 }, // swing high forms
      { d: -1, body: 0.0016, wick: 0.0008 },
      { d: -1, body: 0.0020, wick: 0.0009 }, // pullback
      { d: -1, body: 0.0018, wick: 0.0010 },
      { d: -1, body: 0.0014, wick: 0.0012 },
      { d: -1, body: 0.0008, wick: 0.0014 }, // slowing at support
      { d:  1, body: 0.0024, wick: 0.0006 }, // bullish engulfing ← ENTRY
    ]),
    quiz: [
      {
        prompt: "In the EUR/USD scenario above, what is the correct trade direction and why?",
        options: [
          "SELL — because price just made 5 red candles in a row",
          "BUY — because the overall trend is up and price is bouncing from support",
          "Do nothing — the trend is unclear",
          "SELL — because price is near a resistance level",
        ],
        correctIndex: 1,
        explanation: "The overall trend is clearly up (HH/HL structure). The pullback to support is a buying opportunity, not a sign of reversal. The bullish engulfing candle confirms buyers are stepping back in.",
      },
      {
        prompt: "Where should you place your Stop Loss in this uptrend pullback trade?",
        options: [
          "Above the last swing high",
          "At your entry price (breakeven)",
          "Just below the most recent Higher Low (the pullback low)",
          "200 pips below entry — give it room",
        ],
        correctIndex: 2,
        explanation: "In an uptrend, if price breaks below the last Higher Low, the uptrend structure is broken. SL goes just below that level. This keeps your loss small while giving the trade room to breathe.",
      },
      {
        prompt: "What is the WRONG way to trade an uptrend?",
        options: [
          "Buying on pullbacks to previous support",
          "Waiting for a bullish confirmation candle before entering",
          "Selling because you think the price is 'too high'",
          "Setting TP at the next swing high",
        ],
        correctIndex: 2,
        explanation: "Price being 'high' in an uptrend doesn't mean it can't go higher. Never sell into a clear uptrend — you're fighting the dominant momentum. The trend is your friend.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 1 — Support Bounce
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 1,
    icon: "🧱",
    title: "Support Bounce",
    subtitle: "The floor that keeps holding",

    lessonEmoji: "🏗️",
    willLearn: [
      "How to identify a strong support level",
      "What a valid support bounce looks like",
      "Why 3+ touches make a level more reliable",
      "How to confirm a bounce with candle patterns",
    ],
    lessonSections: [
      {
        icon: "🧱",
        title: "What Makes Support Strong?",
        body: "The more times a support level is tested and holds, the stronger it becomes. Each bounce 'proves' that buyers defend that price level aggressively. Three touches of the same zone turn it into a highly reliable support.",
        highlight: "3+ bounces from the same level = Very strong support",
        example: "GBP/USD bounces from 1.2650 three times over two weeks. That level has proven its strength.",
      },
      {
        icon: "🕯️",
        title: "Confirming the Bounce",
        body: "Don't enter the moment price touches support. WAIT for a confirmation candle — a bullish close ABOVE the support level. A hammer, doji, or bullish engulfing candle at support is your signal. This filters out fakeouts.",
        highlight: "Wait for the candle to CLOSE before entering",
        example: "Price wicks down to 1.2650, then closes back above 1.2660. That close is your confirmation to BUY.",
      },
      {
        icon: "🎯",
        title: "Stop Loss Placement",
        body: "Place your stop loss BELOW the support level — not right at it. Give it a buffer of 10-15 pips so normal noise doesn't stop you out. If price breaks and closes BELOW support, the level has failed and you should exit.",
        highlight: "SL = Below support level (plus a buffer)",
        example: "Support at 1.2650. Stop Loss at 1.2630 — 20 pips below the support zone.",
      },
      {
        icon: "📐",
        title: "Setting Take Profit",
        body: "Target the next resistance level above entry. This is typically the last swing high before price pulled back to this support. Aim for at least 1:2 Risk:Reward.",
        highlight: "TP = Next significant resistance above entry",
        example: "Entry 1.2670, next resistance 1.2780. TP = 1.2780 → 110 pip target vs 40 pip risk = 1:2.75 R:R.",
      },
    ],
    keyRules: [
      "Never trade the first touch of support — wait for 2-3 touches to confirm",
      "Always wait for a bullish confirmation candle before buying",
      "Stop loss goes BELOW support, not at it",
      "More bounces from a level = stronger signal",
      "Support fails when price CLOSES below it — not just wicks below",
    ],

    pair: "GBPUSD",
    pairLabel: "GBP/USD",
    timeframe: "4H",
    storyTitle: "GBP/USD — Triple Support Bounce",
    storyContext: "GBP/USD has tested the 1.2640 area three times over the past week. Each time, buyers stepped in aggressively and pushed price higher. Price has pulled back to this zone once again. The last candle is a hammer with a long lower wick, closing near its highs just above 1.2640.",
    setupSignal: "Third bounce from 1.2640 support. Hammer candle confirming buyer presence.",
    correctDir: "BUY",
    recommendedSL: 25,
    recommendedTP: 70,
    analysisWin: "Excellent trade. You recognized the repeated support bounce and waited for candle confirmation. Multiple touches of support make this level extremely reliable for long entries.",
    analysisLoss: "This setup had 3 confirmed bounces from the same level — one of the highest-probability setups in trading. Review the bounce pattern and the hammer confirmation candle.",
    historyCandles: buildCandles(1.2720, [
      { d:  1, body: 0.0018, wick: 0.0008 },
      { d: -1, body: 0.0024, wick: 0.0010 }, // down to support
      { d: -1, body: 0.0020, wick: 0.0015 },
      { d: -1, body: 0.0010, wick: 0.0020 }, // first touch support
      { d:  1, body: 0.0032, wick: 0.0008 }, // first bounce
      { d:  1, body: 0.0028, wick: 0.0007 },
      { d:  1, body: 0.0024, wick: 0.0009 },
      { d: -1, body: 0.0035, wick: 0.0012 }, // pullback to support
      { d: -1, body: 0.0025, wick: 0.0018 },
      { d: -1, body: 0.0008, wick: 0.0022 }, // second touch support
      { d:  1, body: 0.0030, wick: 0.0009 }, // second bounce
      { d:  1, body: 0.0022, wick: 0.0008 },
      { d: -1, body: 0.0028, wick: 0.0010 }, // third approach
      { d: -1, body: 0.0018, wick: 0.0012 },
      { d:  1, body: 0.0016, wick: 0.0025 }, // hammer at support ← ENTRY
    ]),
    quiz: [
      {
        prompt: "GBP/USD has bounced 3 times from 1.2640. What does this tell you?",
        options: [
          "The level is weak and will break soon",
          "Buyers are consistently defending 1.2640 — it's a strong support",
          "You should sell because price keeps returning to this level",
          "Three bounces means the next move will be down",
        ],
        correctIndex: 1,
        explanation: "Three bounces from the same level prove that buyers are willing to buy aggressively at that price. More touches = stronger support. This is a high-probability buy zone.",
      },
      {
        prompt: "A hammer candle appears at support. What is the BEST action?",
        options: [
          "Sell immediately — the hammer means bearish reversal",
          "Wait for the NEXT candle to confirm before entering",
          "Buy immediately when you see the hammer forming",
          "Ignore candle patterns and enter randomly",
        ],
        correctIndex: 1,
        explanation: "While a hammer is a bullish signal, you should wait for the candle to fully CLOSE before acting. Entering on an unfinished candle is risky — price could still move against you before it closes.",
      },
      {
        prompt: "Where is the WORST place to set your stop loss on this support bounce?",
        options: [
          "20 pips below the 1.2640 support level",
          "Just inside the support level at 1.2645",
          "Below the entire support zone plus a buffer",
          "At the previous swing low",
        ],
        correctIndex: 1,
        explanation: "Placing SL inside or right at the support level means normal price noise will stop you out. Always give at least 10-15 pips buffer BELOW the support zone. Tight SLs on support trades cause unnecessary losses.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 2 — Resistance Rejection
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 2,
    icon: "⬇️",
    title: "Resistance Rejection",
    subtitle: "Read the ceiling and sell the rejection",

    lessonEmoji: "🏰",
    willLearn: [
      "What a resistance rejection looks like on a chart",
      "Why upper wicks signal seller pressure",
      "How to use bearish engulfing candles as entry signals",
      "How to set SL above resistance and TP at support",
    ],
    lessonSections: [
      {
        icon: "🏰",
        title: "Understanding Resistance Rejections",
        body: "When price approaches a resistance level, sellers step in aggressively and push price back down. This creates candles with long UPPER WICKS — price tried to break above but got rejected. Multiple rejections from the same ceiling create a very reliable resistance zone.",
        highlight: "Long upper wicks at resistance = strong seller pressure",
        example: "Gold reaches $2,350 three times. Each time it's rejected with a long upper wick. $2,350 is strong resistance.",
      },
      {
        icon: "🕯️",
        title: "Bearish Confirmation Candles",
        body: "Before selling at resistance, wait for a bearish confirmation candle. The best signals are: (1) Bearish Engulfing — a big red candle that fully covers the previous green candle. (2) Shooting Star — long upper wick, small body, closed near its low. Both signal that sellers have taken control.",
        highlight: "Bearish Engulfing or Shooting Star at resistance = SELL signal",
        example: "Price hits resistance at $2,350. Next candle opens at $2,348 and closes at $2,318 — a bearish engulfing. SELL.",
      },
      {
        icon: "🛑",
        title: "Stop Loss Above Resistance",
        body: "Your SL goes ABOVE the resistance level — not right at it. If price breaks AND closes above resistance, the level has flipped and you should be out. Give it a buffer of 10-20 points so you don't get stopped by noise before the move happens.",
        highlight: "SL = Above the resistance zone + buffer",
        example: "Resistance at $2,350. SL at $2,370 — 20 points above the zone.",
      },
      {
        icon: "📉",
        title: "Take Profit at Support",
        body: "Target the next significant support level below entry. This is typically the last swing low or a clear price floor. Look for at least 1:2 Risk:Reward before entering the trade.",
        highlight: "TP = Next major support below your entry",
        example: "Sell from $2,335, next support at $2,285. TP = $2,285 → 50 point profit vs 35 point risk.",
      },
    ],
    keyRules: [
      "Wait for a bearish confirmation candle before selling at resistance",
      "SL goes ABOVE resistance — not at it",
      "Long upper wicks = sellers are rejecting higher prices",
      "Multiple rejections from same level = stronger resistance",
      "If price closes ABOVE resistance, exit immediately — the level failed",
    ],

    pair: "XAUUSD",
    pairLabel: "XAU/USD",
    timeframe: "1H",
    storyTitle: "Gold — Triple Resistance Rejection",
    storyContext: "XAU/USD (Gold) has made three attempts to break above the $2,368 zone in the past 12 hours. Each attempt was rejected with a long upper wick. The latest candle is a bearish engulfing — opening above $2,360 and closing at $2,342. Sellers are clearly defending this zone. The 4H trend is bearish.",
    setupSignal: "Bearish engulfing at triple resistance ($2,368). 4H downtrend intact.",
    correctDir: "SELL",
    recommendedSL: 30,
    recommendedTP: 80,
    analysisWin: "Excellent. You identified the triple resistance rejection and waited for bearish confirmation before selling. Selling into established resistance with multiple rejections is one of the highest-probability setups.",
    analysisLoss: "Gold had 3 clear rejections from $2,368 and a bearish engulfing candle — a textbook SELL setup. Buying into resistance that has been rejected multiple times goes against the market structure.",
    historyCandles: buildCandles(2290, [
      { d:  1, body: 8,  wick: 3  },
      { d:  1, body: 12, wick: 4  },
      { d:  1, body: 10, wick: 5  },
      { d:  1, body: 6,  wick: 15 }, // first rejection (long upper wick)
      { d: -1, body: 14, wick: 6  },
      { d: -1, body: 10, wick: 5  },
      { d:  1, body: 16, wick: 4  },
      { d:  1, body: 12, wick: 18 }, // second rejection (very long upper wick)
      { d: -1, body: 18, wick: 8  },
      { d: -1, body: 8,  wick: 5  },
      { d:  1, body: 14, wick: 5  },
      { d:  1, body: 8,  wick: 20 }, // third rejection
      { d:  1, body: 4,  wick: 24 }, // another rejection (shooting star)
      { d: -1, body: 22, wick: 4  }, // bearish engulfing ← ENTRY
      { d: -1, body: 6,  wick: 8  },
    ]),
    quiz: [
      {
        prompt: "Gold has been rejected 3 times from $2,368 with long upper wicks. What does this pattern signal?",
        options: [
          "Buyers are very strong and will break above $2,368 soon",
          "Sellers are defending $2,368 aggressively — strong resistance",
          "The chart is indecisive — no trade should be taken",
          "This is a support level, not resistance",
        ],
        correctIndex: 1,
        explanation: "Three rejections with long upper wicks at the same price level is clear evidence of seller strength. Each rejection proves that sellers absorb every attempt to break higher. This is strong resistance.",
      },
      {
        prompt: "After the third resistance rejection, you see a bearish engulfing candle. What does it mean?",
        options: [
          "Buy immediately — a big move is coming",
          "Sellers have taken control — this is a high-probability SELL signal",
          "Wait another 5 candles before deciding",
          "The engulfing candle means the resistance broke",
        ],
        correctIndex: 1,
        explanation: "A bearish engulfing candle at resistance means the sellers completely overwhelmed the buyers in that period. Combined with three prior rejections, this is a strong signal to SELL with SL above the resistance zone.",
      },
      {
        prompt: "Where should your Take Profit be placed when selling from resistance?",
        options: [
          "200 pips below for maximum profit",
          "Right at your entry price",
          "At the next significant support level below entry",
          "Above the resistance — because price will go higher",
        ],
        correctIndex: 2,
        explanation: "TP goes at the next logical support level. This is where buyers are likely to step in and stop the decline. It gives you a realistic, achievable target while ensuring a good Risk:Reward ratio.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 3 — Range Breakout
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 3,
    icon: "💥",
    title: "Breakout Trading",
    subtitle: "Catch the move when the cage breaks",

    lessonEmoji: "🚀",
    willLearn: [
      "What a price range (consolidation) looks like",
      "How to identify a valid breakout vs a fakeout",
      "Why volume and candle size confirm breakouts",
      "How to trade the breakout retest for safer entry",
    ],
    lessonSections: [
      {
        icon: "📦",
        title: "What is a Range / Consolidation?",
        body: "Sometimes price gets 'stuck' between a floor (support) and a ceiling (resistance) for multiple candles. This is called consolidation or a range. Price is gathering energy before its next big move. The longer the range, the bigger the breakout usually is.",
        highlight: "Long consolidation = Energy building for a big move",
        example: "EUR/USD bounces between 1.0820 and 1.0880 for 10 candles. When it breaks, expect a significant move.",
      },
      {
        icon: "💥",
        title: "Identifying a Valid Breakout",
        body: "A valid breakout has: (1) Price CLOSING outside the range — not just wicking through. (2) The breakout candle is significantly larger than recent candles. (3) If it's an upside breakout, the candle is strongly bullish. AVOID entering on small, weak breakout candles.",
        highlight: "Breakout = Candle CLOSES outside the range + strong body",
        example: "Price ranges between 1.0820–1.0880. A large bull candle closes at 1.0912 — that's a valid upside breakout.",
      },
      {
        icon: "🎯",
        title: "The Retest Entry",
        body: "After breaking out, price often 'retests' the broken level (old resistance becomes support). This retest is a second chance to enter at a better price with less risk. A bullish retest closes ABOVE the old resistance — that's your confirmation to BUY.",
        highlight: "Broken resistance → becomes support on retest",
        example: "Price breaks above 1.0880 resistance, pulls back to 1.0880, and a green candle closes at 1.0892. BUY the retest.",
      },
      {
        icon: "⚠️",
        title: "Fakeout vs Real Breakout",
        body: "A fakeout is when price briefly breaks out but quickly reverses back inside the range. Signs of a fakeout: very small candle body, lots of wick, price snaps back fast. Protect yourself by waiting for the candle to fully close before entering.",
        highlight: "Small wick break = Fakeout risk. Big body close = Real break.",
        example: "Price wicks above 1.0880 but closes at 1.0872 (inside the range). That's a fakeout — don't trade it.",
      },
    ],
    keyRules: [
      "Only enter when price CLOSES outside the range — never on a wick",
      "The bigger the breakout candle body, the stronger the move",
      "Retest entries are safer and give better Risk:Reward",
      "Set SL inside the range — if it goes back in, the breakout failed",
      "The direction of the trend before the range usually predicts the breakout direction",
    ],

    pair: "USDJPY",
    pairLabel: "USD/JPY",
    timeframe: "4H",
    storyTitle: "USD/JPY — Upside Breakout from Range",
    storyContext: "USD/JPY has been ranging between 151.20 and 152.80 for 9 candles, building energy. The overall trend before this range was bullish. A massive bull candle just closed at 153.45 — breaking above the 152.80 resistance with a strong body. Price is now retesting the old resistance as support.",
    setupSignal: "Strong bull candle closes above 152.80 range resistance. Bullish trend context. Retest forming.",
    correctDir: "BUY",
    recommendedSL: 40,
    recommendedTP: 120,
    analysisWin: "Great trade. You recognized the consolidation → breakout pattern and entered in the direction of the prior trend. The strong close above resistance confirmed the breakout validity.",
    analysisLoss: "The chart showed a clear range break to the upside with a big bull candle. Selling a confirmed upside breakout is countertrend trading. Always trade in the direction of the breakout, especially when the prior trend supports it.",
    historyCandles: buildCandles(150.80, [
      { d:  1, body: 0.30, wick: 0.12 },
      { d:  1, body: 0.25, wick: 0.10 },
      { d: -1, body: 0.15, wick: 0.12 }, // ranging starts
      { d:  1, body: 0.18, wick: 0.15 },
      { d: -1, body: 0.12, wick: 0.18 },
      { d:  1, body: 0.10, wick: 0.20 },
      { d: -1, body: 0.08, wick: 0.15 },
      { d:  1, body: 0.14, wick: 0.16 },
      { d: -1, body: 0.10, wick: 0.18 },
      { d:  1, body: 0.12, wick: 0.14 },
      { d: -1, body: 0.08, wick: 0.16 },
      { d:  1, body: 0.10, wick: 0.12 },
      { d: -1, body: 0.06, wick: 0.14 },
      { d:  1, body: 0.65, wick: 0.08 }, // BREAKOUT candle — big bull
      { d: -1, body: 0.12, wick: 0.10 }, // retest of old resistance
    ]),
    quiz: [
      {
        prompt: "After a 9-candle range, a massive bull candle closes above resistance. What has happened?",
        options: [
          "A fakeout — price will immediately reverse",
          "A valid breakout — buyers broke the resistance with force",
          "Price is ranging — wait for more candles",
          "This is a SELL signal because price went up too fast",
        ],
        correctIndex: 1,
        explanation: "A large bullish candle that CLOSES significantly above resistance, after a period of consolidation, is a textbook valid breakout. The strength of the candle body confirms buyer momentum.",
      },
      {
        prompt: "After the USD/JPY breakout, price pulls back to the broken resistance. This is called a ___.",
        options: ["Reversal", "Fakeout", "Retest", "Double Top"],
        correctIndex: 2,
        explanation: "After a breakout, price often returns to test the broken level. Old resistance becomes new support. This 'retest' is actually a second entry opportunity with lower risk and better position.",
      },
      {
        prompt: "The prior trend before the USD/JPY range was bullish. How does this affect the breakout direction?",
        options: [
          "It means the breakout will go DOWN — trend is exhausted",
          "It doesn't matter — ranges are always unpredictable",
          "It gives higher probability to an UPSIDE breakout",
          "The trend direction is irrelevant to breakout trading",
        ],
        correctIndex: 2,
        explanation: "The trend before a consolidation usually continues after the range resolves. A bullish prior trend + upside breakout gives the highest probability setup. Always note the context of where the range forms.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 4 — Downtrend Pullback
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 4,
    icon: "📉",
    title: "Downtrend Pullback",
    subtitle: "Sell the rally in a falling market",

    lessonEmoji: "🐻",
    willLearn: [
      "How to identify a downtrend (LH/LL structure)",
      "What a pullback looks like in a downtrend",
      "Where to enter SELL trades for maximum probability",
      "How to avoid the 'catching a falling knife' trap",
    ],
    lessonSections: [
      {
        icon: "📉",
        title: "Downtrend Structure",
        body: "A downtrend is the mirror image of an uptrend: price makes Lower Highs (LH) and Lower Lows (LL). Each rally attempt fails lower than the last. Each new low is lower than the previous low. Sellers are in control.",
        highlight: "Lower Highs + Lower Lows = Healthy Downtrend",
        example: "EUR/USD swings: High 1.0920 → Low 1.0840 → High 1.0898 (LH) → Low 1.0808 (LL). Downtrend confirmed.",
      },
      {
        icon: "🎯",
        title: "Where to Sell",
        body: "In a downtrend, the best SELL entries are when price RALLIES up to a previous support level that is now acting as resistance. This is the 'flip' — old support becomes new resistance. Price comes up to retest it, fails, and continues lower.",
        highlight: "Enter SELL at the retest of old support (now resistance)",
        example: "Price breaks below 1.0840 support. It rallies back to test 1.0840. Bearish rejection candle forms. SELL.",
      },
      {
        icon: "🛑",
        title: "Stop Loss in a Downtrend",
        body: "Your SL goes ABOVE the most recent Lower High. If price breaks above that LH, the downtrend structure is damaged. You exit. Give it a buffer of 10-15 pips above the swing high.",
        highlight: "SL = Above the most recent Lower High",
        example: "Last LH formed at 1.0898. Set SL at 1.0915 — safely above the Lower High.",
      },
      {
        icon: "⚠️",
        title: "Never Buy Into a Downtrend",
        body: "Many beginners see a pullback in a downtrend and think 'great discount — I'll buy here!' This is the biggest mistake. A pullback in a downtrend is a SELL opportunity, not a BUY. The dominant sellers will push price lower again.",
        highlight: "Rallies in a downtrend = Sell opportunities, NOT buy dips",
        example: "If you buy into a downtrend, you're fighting thousands of sellers. The trend always wins eventually.",
      },
    ],
    keyRules: [
      "Only SELL in a downtrend — never fight the trend",
      "Enter SELL on rallies to previous support (now resistance)",
      "SL goes ABOVE the most recent Lower High",
      "Bearish engulfing or shooting star at resistance confirms entry",
      "If price makes a new Higher High, the downtrend may be over — reassess",
    ],

    pair: "EURUSD",
    pairLabel: "EUR/USD",
    timeframe: "1H",
    storyTitle: "EUR/USD — Downtrend Pullback to Resistance",
    storyContext: "EUR/USD has been in a clear downtrend for 3 days, printing Lower Highs and Lower Lows. The pair broke below the 1.0840 key support two days ago. Price has now rallied back to 1.0838 — right at the old support level (now acting as resistance). A shooting star candle has just closed at this level.",
    setupSignal: "Rally to flipped resistance (1.0838). Shooting star confirmation. Downtrend intact with LH/LL structure.",
    correctDir: "SELL",
    recommendedSL: 22,
    recommendedTP: 55,
    analysisWin: "Perfect execution. You identified the downtrend, waited for the pullback rally to the flipped resistance, and sold with confirmation. This is how professional traders approach downtrends.",
    analysisLoss: "The trend was clearly DOWN. Buying into a downtrend rally at resistance is fighting every seller in the market. Pullbacks in downtrends are opportunities to SELL, not BUY.",
    historyCandles: buildCandles(1.0920, [
      { d: -1, body: 0.0028, wick: 0.0010 },
      { d: -1, body: 0.0022, wick: 0.0009 },
      { d:  1, body: 0.0012, wick: 0.0010 }, // lower high rally
      { d: -1, body: 0.0030, wick: 0.0008 },
      { d: -1, body: 0.0025, wick: 0.0011 },
      { d: -1, body: 0.0020, wick: 0.0009 }, // lower low
      { d:  1, body: 0.0015, wick: 0.0012 }, // second LH rally
      { d:  1, body: 0.0010, wick: 0.0014 },
      { d: -1, body: 0.0032, wick: 0.0009 },
      { d: -1, body: 0.0028, wick: 0.0010 },
      { d: -1, body: 0.0018, wick: 0.0008 }, // new lower low
      { d:  1, body: 0.0020, wick: 0.0010 }, // rally to flipped resistance
      { d:  1, body: 0.0014, wick: 0.0008 },
      { d:  1, body: 0.0006, wick: 0.0018 }, // shooting star at resistance ← ENTRY
      { d: -1, body: 0.0010, wick: 0.0009 }, // starts to roll over
    ]),
    quiz: [
      {
        prompt: "EUR/USD has been making Lower Highs and Lower Lows. A rally brings price back to old support. What should you do?",
        options: [
          "BUY — price is at a discount in an uptrend",
          "SELL — the rally is a retest of now-flipped resistance in a downtrend",
          "Wait 2 weeks before deciding",
          "BUY because support is historically strong",
        ],
        correctIndex: 1,
        explanation: "When the trend is DOWN and old support becomes resistance, a rally to that level is a textbook SELL opportunity. The old support has 'flipped' — sellers now defend it aggressively. Don't fight the trend.",
      },
      {
        prompt: "What candle pattern would best CONFIRM a sell entry at a downtrend resistance?",
        options: [
          "A large bullish engulfing candle",
          "A hammer with a long lower wick",
          "A shooting star or bearish engulfing candle",
          "Three small doji candles",
        ],
        correctIndex: 2,
        explanation: "A shooting star (long upper wick, close near lows) or bearish engulfing at resistance confirms that sellers are aggressively rejecting the rally. These candles show the 'flip' is holding and the downtrend will continue.",
      },
      {
        prompt: "In a downtrend, when should you STOP looking for sell trades?",
        options: [
          "After 5 losing trades in a row",
          "When price makes a Higher High above the last Lower High",
          "When it's Friday afternoon",
          "Never — the downtrend will last forever",
        ],
        correctIndex: 1,
        explanation: "If price breaks ABOVE the most recent Lower High, the downtrend structure is damaged. This could signal a reversal. Stop taking new sells and wait for the structure to clarify before re-entering.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 5 — Confluence & Risk Management
  // ══════════════════════════════════════════════════════════════════════════
  {
    id: 5,
    icon: "🎯",
    title: "Confluence Mastery",
    subtitle: "Stack the odds — more reasons = better trades",

    lessonEmoji: "⚡",
    willLearn: [
      "What trading confluence means and why it matters",
      "How to stack multiple signals for higher probability",
      "How to size positions based on your risk tolerance",
      "Why fewer, better trades beat many random ones",
    ],
    lessonSections: [
      {
        icon: "⚡",
        title: "What is Confluence?",
        body: "Confluence means multiple independent signals all pointing in the same direction at the same time. A trade with 1 reason to win is a gamble. A trade with 3-4 aligned reasons is high probability. Professional traders ONLY take trades with strong confluence.",
        highlight: "Confluence = Multiple reasons agreeing → higher probability",
        example: "Uptrend + Support zone + Bullish engulfing + 50% retracement = 4 confluence factors → Strong BUY.",
      },
      {
        icon: "🔍",
        title: "Stacking Your Confluence",
        body: "Common confluence factors: (1) Trend direction, (2) Key support/resistance level, (3) Candle pattern confirmation, (4) Round number (e.g. 1.1000, 2300), (5) Fibonacci retracement (38.2%, 50%, 61.8%), (6) Session timing (London/NY open). More factors = stronger signal.",
        highlight: "Aim for at least 3 confluence factors before entering",
        example: "Sell setup: Downtrend (1) + Resistance (2) + Bearish engulfing (3) + Round number 1.1000 (4) = 4 factors. Enter.",
      },
      {
        icon: "📐",
        title: "Position Sizing",
        body: "Position size determines how much you win or lose. The rule: never risk more than 1-2% of your account per trade. If your account is $10,000 and you risk 1%, you risk $100 per trade. Then calculate lot size based on how far your SL is in pips.",
        highlight: "Risk Amount ÷ Stop Loss (in $) = Position Size",
        example: "$10,000 account. Risk 1% = $100. SL = 20 pips × $1/pip = $100 risk at 0.1 lots.",
      },
      {
        icon: "🎯",
        title: "Quality Over Quantity",
        body: "Amateur traders take every small opportunity they see. Professional traders might only take 1-2 high-confluence trades per week. Why? Because a 60% win rate with 1:2 R:R on 10 trades beats a 40% win rate on 50 random trades. Patience is a weapon.",
        highlight: "Take fewer, better trades — not more, random ones",
        example: "2 winning trades at 1:3 R:R per week beats 10 random trades at 1:1 R:R with a 50% win rate.",
      },
    ],
    keyRules: [
      "Only enter when you have 3+ confluence factors aligned",
      "Never risk more than 1-2% of your account per trade",
      "Position size = Risk amount ÷ Stop loss distance in $",
      "Fewer, higher-quality trades outperform many random trades",
      "If you can't clearly explain your 3 reasons — don't take the trade",
    ],

    pair: "XAUUSD",
    pairLabel: "XAU/USD",
    timeframe: "4H",
    storyTitle: "Gold — 4-Factor Confluence BUY Setup",
    storyContext: "XAU/USD is in a clear uptrend (Higher Highs, Higher Lows). Price has pulled back to the $2,300 zone — both a significant psychological level AND a previous swing high now acting as support. The 50% Fibonacci retracement of the last swing also lands at $2,298. A strong bullish hammer just closed at $2,304 with a long lower wick rejecting below $2,300.",
    setupSignal: "4-factor confluence: (1) Uptrend (2) Round number $2,300 (3) Previous resistance=support (4) Hammer candle",
    correctDir: "BUY",
    recommendedSL: 35,
    recommendedTP: 100,
    analysisWin: "Exceptional trade. You identified all 4 confluence factors — trend, key level, structure flip, and candle confirmation. This is how professionals build consistent accounts: maximum confluence, proper R:R, disciplined execution.",
    analysisLoss: "This setup had 4 independent reasons to buy — a textbook high-confluence entry. Review each factor: uptrend context, $2,300 psychological level, flipped resistance, and hammer confirmation. Each factor alone is good; all 4 together is excellent.",
    historyCandles: buildCandles(2240, [
      { d:  1, body: 10, wick: 4  },
      { d:  1, body: 14, wick: 5  },
      { d: -1, body: 6,  wick: 8  },
      { d:  1, body: 18, wick: 5  },
      { d:  1, body: 16, wick: 6  },
      { d:  1, body: 12, wick: 8  }, // swing high forms
      { d: -1, body: 10, wick: 5  },
      { d: -1, body: 14, wick: 6  }, // pullback starts
      { d: -1, body: 12, wick: 8  },
      { d: -1, body: 10, wick: 9  },
      { d: -1, body: 8,  wick: 10 }, // approaching 2300 zone
      { d: -1, body: 6,  wick: 12 },
      { d: -1, body: 4,  wick: 16 }, // testing 2300
      { d:  1, body: 8,  wick: 24 }, // hammer with long lower wick ← ENTRY
      { d:  1, body: 12, wick: 5  }, // starting to bounce
    ]),
    quiz: [
      {
        prompt: "Gold is at an uptrend support, on a round number, at a previous structure level, with a hammer candle. How many confluence factors is that?",
        options: ["1", "2", "3", "4"],
        correctIndex: 3,
        explanation: "That's 4 confluence factors: (1) Uptrend direction, (2) Round number $2,300, (3) Previous resistance acting as support, (4) Hammer candle confirmation. Four independent reasons to buy significantly raises the trade's probability.",
      },
      {
        prompt: "You have a $10,000 account and want to risk 1% per trade. Your stop loss is 50 pips ($5/pip at 0.1 lots). What lot size should you use?",
        options: [
          "1.0 lot — go big",
          "0.1 lot — risk $50 on the SL... but that's only 0.5%",
          "0.2 lots — risk $100 (50 pips × $2/pip) = 1% of $10,000",
          "0.01 lot — too cautious",
        ],
        correctIndex: 2,
        explanation: "1% of $10,000 = $100 risk. If SL is 50 pips and 0.1 lots = $5/pip, then 0.2 lots = $10/pip × 50 pips = $500... Let me clarify: 0.2 lots = $2/pip × 50 pips = $100. Exactly 1%. Position sizing is about matching lot size to your risk amount.",
      },
      {
        prompt: "A trader takes 50 random trades per month. A disciplined trader takes 8 high-confluence trades. Who performs better long-term?",
        options: [
          "The trader with 50 trades — more opportunities to win",
          "They're equal — the number of trades doesn't matter",
          "The disciplined trader with 8 high-quality trades",
          "It depends on luck that month",
        ],
        correctIndex: 2,
        explanation: "Quality beats quantity in trading. High-confluence setups have better win rates AND better R:R. A disciplined trader's 8 trades at 65% win rate and 1:2 R:R will dramatically outperform 50 random trades at 45% win rate and 1:1 R:R.",
      },
    ],
  },
];
