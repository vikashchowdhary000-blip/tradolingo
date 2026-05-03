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
  xpReward:        number;
  coachQuote:      string;
  coachAuthor:     string;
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

// ─── Candle builder ───────────────────────────────────────────────────────────

type Step = { d: 1 | -1; body: number; wick: number; wickLow?: number };

function buildCandles(start: number, steps: Step[]): CandleSpec[] {
  let price = start;
  return steps.map(({ d, body, wick, wickLow }) => {
    const open  = price;
    const close = open + d * body;
    const high  = Math.max(open, close) + wick;
    const low   = Math.min(open, close) - (wickLow ?? wick * 0.4);
    price = close;
    return { open, high, low, close };
  });
}

// ─── Level Definitions ────────────────────────────────────────────────────────

export const PRO_LEVELS: ProLevel[] = [

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 0 — Market Basics: Why Price Really Moves
  // ══════════════════════════════════════════════════════════════════════════
  {
    id:          0,
    icon:        "🏦",
    title:       "Market Basics",
    subtitle:    "Why price really moves — and who's moving it",
    xpReward:    100,
    coachQuote:  "Retail traders lose because they react. Professionals create the moves retail reacts to.",
    coachAuthor: "The Institutional Edge",

    lessonEmoji: "🏦",
    willLearn: [
      "Who actually moves markets (hint: not retail traders)",
      "The 3 market participants and their roles",
      "What liquidity is and why banks need it",
      "Why price never moves randomly — it's always engineered",
    ],
    lessonSections: [
      {
        icon: "🏦",
        title: "The Real Players in the Market",
        body: "Retail traders (you and me) make up less than 10% of daily forex volume. The other 90%? Banks, hedge funds, and central banks — called 'smart money' or institutions. These players move billions. Price goes where they need it to go, not where indicators say it should.",
        highlight: "Smart money controls 90% of volume. They set the direction.",
        example: "You see a 'strong breakout.' Smart money engineered that move to trigger your stop loss before reversing. You got hunted.",
      },
      {
        icon: "💧",
        title: "What is Liquidity — and Why Banks Hunt It",
        body: "Liquidity is clusters of pending orders. When retail traders place stop losses above highs or below lows — they create liquidity pools. Banks need this liquidity to fill their massive orders. So they engineer price to sweep those levels, collect the orders, then reverse and go the other direction.",
        highlight: "Your stop loss is a bank's entry point.",
        example: "Everyone puts stops below a clear support. Banks push price below it, collect those stops (liquidity), then reverse strongly upward. Retail gets stopped out at the bottom — banks just bought cheap.",
      },
      {
        icon: "🕐",
        title: "Market Sessions — When Smart Money Is Active",
        body: "The biggest moves happen during London (3am–12pm EST) and New York (8am–5pm EST) sessions. This is when banks are open and executing orders. The Asian session (7pm–4am EST) typically builds liquidity — choppy, low-volume ranging price that sets up the London move.",
        highlight: "Trade London/NY sessions. Asian session builds traps, not trends.",
        example: "Price ranges in Asia, building equal lows. London opens, sweeps those lows (liquidity grab), then explodes upward. Smart money waited for Asian liquidity before entering.",
      },
      {
        icon: "🎯",
        title: "Why Price Moves: Supply, Demand, and Imbalance",
        body: "Price moves from areas of imbalance — where one side (buyers or sellers) overwhelmed the other so fast that price couldn't fill all orders. These areas act like magnets. Price always comes back to fill those imbalances before continuing. This is the foundation of institutional trading.",
        highlight: "Price seeks equilibrium. Imbalances always get filled.",
        example: "A massive bull candle from $1.0800 to $1.0850 with no pullback = imbalance. Price will come back to that zone ($1.0800-$1.0825 range) before continuing up. That's your entry zone.",
      },
    ],
    keyRules: [
      "Smart money controls 90% of volume — trade WITH them, not against them",
      "Your stop loss creates liquidity that banks need to fill their orders",
      "Price is engineered — stops get hunted before the real move happens",
      "Trade during London/NY sessions for highest probability moves",
      "Every imbalance in price will eventually be filled — use them as targets",
    ],

    pair:          "EURUSD",
    pairLabel:     "EUR/USD",
    timeframe:     "1H",
    storyTitle:    "EUR/USD — Institutional Demand Zone Reaction",
    storyContext:  "EUR/USD dropped into a demand zone at 1.0840 where smart money previously accumulated positions. The Asian session created equal lows just below 1.0840, baiting retail sellers. London open swept those lows (liquidity grab below 1.0840), then rejected sharply upward. The last candle is a strong bullish close back above 1.0840 — institutions just filled their buy orders.",
    setupSignal:   "Liquidity sweep of Asian equal lows → bullish rejection → close above demand zone (1.0840).",
    correctDir:    "BUY",
    recommendedSL: 20,
    recommendedTP: 60,
    analysisWin:   "Excellent institutional read. You identified the liquidity sweep (stop hunt) below equal lows, recognized it as a bank entry signal, and bought with the smart money. This is exactly how institutions operate — engineer a move to grab liquidity, then go the real direction.",
    analysisLoss:  "The sweep below equal lows was a textbook liquidity grab — not a real breakout. Banks needed your stop loss to fill their buy orders. After the sweep, the bullish rejection close above demand was the signal to buy WITH the institutions, not sell against them.",
    historyCandles: buildCandles(1.0900, [
      { d: -1, body: 0.0018, wick: 0.0008 },
      { d: -1, body: 0.0014, wick: 0.0010 }, // forming equal lows
      { d:  1, body: 0.0010, wick: 0.0012 },
      { d: -1, body: 0.0016, wick: 0.0008 },
      { d: -1, body: 0.0012, wick: 0.0010 }, // second equal low (liquidity pool forming)
      { d:  1, body: 0.0008, wick: 0.0014 },
      { d: -1, body: 0.0010, wick: 0.0008 },
      { d: -1, body: 0.0008, wick: 0.0012 }, // third equal low — pool is set
      { d:  1, body: 0.0006, wick: 0.0010 },
      { d: -1, body: 0.0006, wick: 0.0009 },
      { d: -1, body: 0.0004, wick: 0.0008 },
      { d: -1, body: 0.0018, wick: 0.0028, wickLow: 0.0028 }, // SWEEP — long wick below equal lows
      { d:  1, body: 0.0014, wick: 0.0008 }, // rejection starts
      { d:  1, body: 0.0020, wick: 0.0006 }, // strong close above demand
      { d:  1, body: 0.0016, wick: 0.0008 }, // confirmation ← ENTRY
    ]),
    quiz: [
      {
        prompt: "Price swept below equal lows then reversed sharply upward. What did smart money just do?",
        options: [
          "Panicked and sold — the market was falling",
          "Used the sweep to grab liquidity (retail stops), then executed their buy orders",
          "This was a random move with no meaning",
          "Retail traders pushed price down then changed direction",
        ],
        correctIndex: 1,
        explanation: "Banks engineered the move below equal lows to trigger retail stop losses — those stops became the banks' buy liquidity. After collecting those orders, banks executed their massive long positions and price reversed. Classic liquidity sweep.",
      },
      {
        prompt: "Why does price tend to sweep stop loss levels before reversing?",
        options: [
          "It's random market noise",
          "Retail traders collectively push price in the wrong direction",
          "Banks need liquidity (retail stop orders) to fill their large institutional orders",
          "Technical indicators are wrong",
        ],
        correctIndex: 2,
        explanation: "Institutional orders are so large they can't be filled without massive liquidity. Stop loss clusters above highs and below lows provide that liquidity. Banks engineer moves to those levels, collect the stops, then reverse. It's intentional, not random.",
      },
      {
        prompt: "Which session creates the most significant institutional moves?",
        options: [
          "Asian session — highest volume",
          "London and New York sessions — when major banks are active",
          "Weekend sessions — less competition",
          "All sessions are equally important",
        ],
        correctIndex: 1,
        explanation: "London and New York sessions are when the largest banks are operating. The Asian session typically creates consolidation and liquidity pools that London then hunts before making the real directional move. Always be most active during London/NY overlap (8am-12pm EST).",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 1 — Market Structure: The Map of Price
  // ══════════════════════════════════════════════════════════════════════════
  {
    id:          1,
    icon:        "🗺️",
    title:       "Market Structure",
    subtitle:    "The map that tells you where price is going",
    xpReward:    150,
    coachQuote:  "The market structure is your roadmap. A professional never takes a trade without knowing which direction the map points.",
    coachAuthor: "Structure First, Always",

    lessonEmoji: "🗺️",
    willLearn: [
      "The difference between BOS and CHoCH — and why it matters",
      "How to identify the real trend using swing highs and lows",
      "Why structure breaks are the highest-probability entry signals",
      "How to avoid trading against the dominant trend",
    ],
    lessonSections: [
      {
        icon: "📊",
        title: "Swing Highs & Swing Lows — The Building Blocks",
        body: "Market structure is built from Swing Highs (SH) and Swing Lows (SL). An uptrend creates Higher Highs (HH) and Higher Lows (HL). A downtrend creates Lower Highs (LH) and Lower Lows (LL). This is the foundation of ALL price analysis — before any indicator or pattern.",
        highlight: "HH + HL = Uptrend. LH + LL = Downtrend. Simple.",
        example: "EUR/USD: SH at 1.0950 → SL at 1.0890 → SH at 1.0975 (HH) → SL at 1.0910 (HL). This is a textbook uptrend — every dip is a buy.",
      },
      {
        icon: "💥",
        title: "Break of Structure (BOS) — Trend Continuation",
        body: "A Break of Structure (BOS) happens when price closes BEYOND the last swing high (in an uptrend) or last swing low (in a downtrend). BOS = the trend is continuing. This is a high-probability signal to trade in the direction of the break, on the pullback.",
        highlight: "BOS = Trend continues. Trade the pullback after the break.",
        example: "Uptrend stalls. Then price closes above the last SH at 1.0975 — BOS confirmed. Wait for a pullback to the broken level (now support) and BUY.",
      },
      {
        icon: "🔄",
        title: "Change of Character (CHoCH) — Trend Reversal Warning",
        body: "A Change of Character (CHoCH) is the first sign a trend is reversing. In an uptrend, a CHoCH happens when price closes BELOW a recent swing low — breaking the HL structure for the first time. This signals a possible shift from bullish to bearish. Don't fight it — reassess.",
        highlight: "CHoCH = First warning sign. Stop looking for buys.",
        example: "Uptrend running with HH/HL. Then price closes BELOW the last HL (CHoCH). This is your signal: the uptrend may be over. Stop looking for buys until new structure confirms.",
      },
      {
        icon: "🎯",
        title: "How Professionals Use Structure",
        body: "Pro traders identify structure on HIGHER timeframes (4H, Daily) first. Then they drop to LOWER timeframes (15m, 1H) to find their entry. They ONLY take trades in the direction of the higher timeframe structure. This filters 80% of losing trades.",
        highlight: "Higher TF = Direction. Lower TF = Entry. Never trade against higher TF structure.",
        example: "Daily chart shows HH/HL uptrend. Drop to 1H to find a BOS or a pullback to HL. Enter BUY there. The daily trend filters out all the bearish noise on the 1H.",
      },
    ],
    keyRules: [
      "Always identify the structure on a higher timeframe first",
      "BOS = trade the pullback in the direction of the break",
      "CHoCH = warning sign — reduce or close existing positions",
      "Never trade against the dominant market structure",
      "A valid trend requires at least 2 HH/HL (uptrend) or 2 LH/LL (downtrend)",
    ],

    pair:          "GBPUSD",
    pairLabel:     "GBP/USD",
    timeframe:     "1H",
    storyTitle:    "GBP/USD — Break of Structure Pullback Entry",
    storyContext:  "GBP/USD was in a downtrend (LH/LL) for 8 candles. Then a powerful bullish candle closed above the last Lower High at 1.2720 — a confirmed Break of Structure. Price has now pulled back to 1.2720 (the broken level, now acting as support). A bullish engulfing has just closed above 1.2725, confirming the BOS retest hold.",
    setupSignal:   "BOS above last LH (1.2720). Pullback to broken resistance (now support). Bullish confirmation candle.",
    correctDir:    "BUY",
    recommendedSL: 25,
    recommendedTP: 75,
    analysisWin:   "Perfect structural read. You identified the BOS (downtrend reversed), waited for the pullback to the broken level, and entered with bullish confirmation. This is the highest-probability entry method in structure trading — trade the retest of the BOS level.",
    analysisLoss:  "The BOS above 1.2720 changed the bias from bearish to bullish. Selling after a confirmed BOS means you're fighting a trend change. Always reassess direction after a BOS — in this case, it was time to look for BUYS, not sells.",
    historyCandles: buildCandles(1.2800, [
      { d: -1, body: 0.0022, wick: 0.0010 },
      { d:  1, body: 0.0010, wick: 0.0012 }, // lower high forms
      { d: -1, body: 0.0028, wick: 0.0008 },
      { d: -1, body: 0.0018, wick: 0.0010 },
      { d:  1, body: 0.0008, wick: 0.0014 }, // lower high forms again
      { d: -1, body: 0.0024, wick: 0.0009 },
      { d: -1, body: 0.0016, wick: 0.0008 },
      { d:  1, body: 0.0006, wick: 0.0010 },
      { d: -1, body: 0.0012, wick: 0.0008 }, // lower low
      { d:  1, body: 0.0010, wick: 0.0010 },
      { d:  1, body: 0.0038, wick: 0.0008 }, // BOS CANDLE — strong bull close above LH
      { d: -1, body: 0.0014, wick: 0.0008 }, // pullback starts
      { d: -1, body: 0.0010, wick: 0.0012 }, // approaching BOS level
      { d: -1, body: 0.0006, wick: 0.0016 }, // testing BOS level as support
      { d:  1, body: 0.0022, wick: 0.0006 }, // bullish confirmation ← ENTRY
    ]),
    quiz: [
      {
        prompt: "Price was in a downtrend (LH/LL) then closed above the last LH. What is this called and what does it mean?",
        options: [
          "Change of Character (CHoCH) — the trend may be reversing to bullish",
          "Break of Structure (BOS) — the downtrend is confirmed to continue",
          "A fakeout — ignore it and continue selling",
          "Resistance rejection — sell immediately",
        ],
        correctIndex: 0,
        explanation: "In a downtrend, the first close above a Lower High is a Change of Character (CHoCH) — it's the market's first signal that the bearish trend may be ending. However, after confirmation (another BOS higher), we call it a BOS and trade the bullish bias.",
      },
      {
        prompt: "After a BOS above a previous resistance level, price pulls back to that level. What should you look for?",
        options: [
          "Sell — price is returning to resistance",
          "A bullish confirmation candle to enter BUY — old resistance is now support",
          "Wait for price to break below the level before deciding",
          "Close all positions — reversal incoming",
        ],
        correctIndex: 1,
        explanation: "After a BOS, the broken resistance flips to support. Price pulling back to it is the ideal entry zone for a BUY. Wait for a bullish confirmation candle (engulfing, rejection wick) at that level to confirm smart money is defending it before entering.",
      },
      {
        prompt: "A professional trader's first step before entering any trade is to:",
        options: [
          "Check RSI and MACD on the entry timeframe",
          "Identify the market structure direction on a higher timeframe",
          "Look for a candle pattern they recognize",
          "Calculate the R:R ratio",
        ],
        correctIndex: 1,
        explanation: "Structure first, always. Before any indicator, pattern, or trade, identify the direction of the higher timeframe market structure. This single filter eliminates most losing trades. You should never enter a trade without knowing what the higher TF structure dictates.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 2 — Liquidity: The Hunt
  // ══════════════════════════════════════════════════════════════════════════
  {
    id:          2,
    icon:        "🎣",
    title:       "Liquidity & The Hunt",
    subtitle:    "When retail thinks breakout, smart money sees lunch",
    xpReward:    200,
    coachQuote:  "When retail sees a breakout, smart money sees an all-you-can-eat buffet of stop losses. Learn to see what they see.",
    coachAuthor: "Liquidity Is Everything",

    lessonEmoji: "🎣",
    willLearn: [
      "What liquidity pools are and where they form",
      "How to identify equal highs/lows (the #1 liquidity magnet)",
      "What a stop hunt looks like on a chart",
      "How to trade AFTER the hunt, not before it",
    ],
    lessonSections: [
      {
        icon: "💧",
        title: "Where Liquidity Pools Form",
        body: "Retail traders are predictable. They place stop losses in the same places every time: above swing highs (buy stops) and below swing lows (sell stops). When many traders cluster stops at the same level, that creates a liquidity pool. Equal highs (two or more highs at the same level) are the most obvious liquidity magnet.",
        highlight: "Equal highs = buy stops above. Equal lows = sell stops below. Banks see these clearly.",
        example: "Three equal highs at 1.2850. Hundreds of retail traders placed stop losses just above 1.2850. Banks push price above it, collect those stops, then reverse. Retail gets stopped out buying the 'breakout.'",
      },
      {
        icon: "🎯",
        title: "The Stop Hunt Pattern",
        body: "A stop hunt (or liquidity sweep) is when price briefly pierces a key level — just enough to trigger stops — then rapidly reverses. The tell: a long wick through the level with price closing back below/above it. The wick IS the hunt. After a sweep, the real move begins.",
        highlight: "Long wick through a key level + fast reversal = stop hunt. Trade the reversal.",
        example: "Price has equal highs at 2,350 gold. A candle pushes above to 2,358 (sweeping stops) then closes at 2,342. That 16-point wick above = stop hunt complete. SELL the reversal.",
      },
      {
        icon: "🔍",
        title: "Buy-Side vs Sell-Side Liquidity",
        body: "Buy-side liquidity sits ABOVE the market (retail buy stops above highs). Sell-side liquidity sits BELOW the market (retail sell stops below lows). When institutions want to sell, they first push price UP to sweep buy-side liquidity (their sell orders need buy orders to fill against). Then they push down.",
        highlight: "Banks sweep buy-side to sell. They sweep sell-side to buy. It's always the opposite of what retail expects.",
        example: "Banks want to SELL. They push price up to sweep the buy-side liquidity above equal highs. Now they have buyers for their massive sell orders. Price then falls hard. Retail got tricked into buying the top.",
      },
      {
        icon: "⏰",
        title: "How to Trade After the Hunt",
        body: "NEVER chase the sweep. Wait for the candle that swept the liquidity to CLOSE and confirm rejection. Then enter on the NEXT candle in the reversal direction with a stop loss above/below the wick (the sweep high/low). This gives you the tightest stop and biggest R:R.",
        highlight: "Wait for the sweep candle to CLOSE. Entry is on the next candle, not during the hunt.",
        example: "Sweep above 1.2850. Candle closes at 1.2838 (rejection confirmed). Next candle opens — SELL with stop above the wick at 1.2858. Entry 1.2838, SL 1.2858, TP 1.2760 = 1:4 R:R.",
      },
    ],
    keyRules: [
      "Equal highs/lows are the #1 liquidity target — expect a sweep",
      "A long wick through a level that closes back = stop hunt complete",
      "Wait for the sweep candle to CLOSE before entering",
      "Entry is with the reversal — stop above/below the wick",
      "The bigger the equal high/low cluster, the stronger the post-sweep move",
    ],

    pair:          "XAUUSD",
    pairLabel:     "XAU/USD",
    timeframe:     "1H",
    storyTitle:    "Gold — Equal Highs Sweep & Reversal",
    storyContext:  "XAU/USD formed equal highs at $2,368 over 3 separate pushes — a massive liquidity pool of retail buy stops. During the London session, a candle pushed above $2,368 to $2,384 (sweeping all the stops) then violently rejected and closed at $2,351 — a 33-point sweep wick. Smart money just collected all the buy stops and sold into them. The momentum is now clearly bearish.",
    setupSignal:   "Three equal highs swept ($2,368). Long upper wick to $2,384, closes at $2,351. Institutional sell after liquidity grab.",
    correctDir:    "SELL",
    recommendedSL: 40,
    recommendedTP: 120,
    analysisWin:   "Excellent liquidity read. You identified the equal highs as a stop hunt target, waited for the sweep and rejection, then sold with the institutions. The 33-point wick was a textbook sign of smart money collecting retail stops before reversing. This setup consistently provides 1:3+ R:R.",
    analysisLoss:  "The push above $2,368 was a stop hunt — NOT a real breakout. The violent close back below the level with a 33-point wick tells you institutions swept the liquidity and immediately reversed. Buying after a sweep wick means you're buying INTO where banks just sold. Trade the reversal, not the sweep.",
    historyCandles: buildCandles(2310, [
      { d:  1, body: 12, wick: 5  },
      { d:  1, body: 18, wick: 6  },
      { d: -1, body: 8,  wick: 10 },
      { d:  1, body: 14, wick: 6  },
      { d:  1, body: 10, wick: 18, wickLow: 3 }, // first touch of equal high area (long wick)
      { d: -1, body: 12, wick: 5  },
      { d: -1, body: 8,  wick: 7  },
      { d:  1, body: 16, wick: 4  },
      { d:  1, body: 8,  wick: 20, wickLow: 3 }, // second equal high (long wick again)
      { d: -1, body: 10, wick: 6  },
      { d:  1, body: 14, wick: 5  },
      { d:  1, body: 6,  wick: 4  },
      { d:  1, body: 4,  wick: 6  }, // approaching equal highs again
      { d:  1, body: 4,  wick: 34, wickLow: 4 }, // SWEEP CANDLE — massive wick above equal highs, closes below
      { d: -1, body: 10, wick: 5  }, // reversal begins ← ENTRY
    ]),
    quiz: [
      {
        prompt: "Gold has three equal highs at $2,368. A candle pushes to $2,384 then closes at $2,351. What happened?",
        options: [
          "A genuine bullish breakout — buy immediately",
          "A liquidity sweep — banks collected buy stops above $2,368 and reversed",
          "Random volatility — ignore and wait",
          "A support test — price will go higher",
        ],
        correctIndex: 1,
        explanation: "This is a textbook liquidity sweep. The equal highs had massive buy stop clusters. Banks pushed price above to collect those stops (their sell orders need buyers). The violent close back below proves rejection. The real direction is DOWN — banks just sold into all that retail buying pressure.",
      },
      {
        prompt: "After a stop hunt above equal highs, where should your stop loss be?",
        options: [
          "Below the recent swing low",
          "50 pips from entry — fixed",
          "Above the sweep wick (the high of the hunting candle)",
          "At breakeven as soon as possible",
        ],
        correctIndex: 2,
        explanation: "Your SL goes above the wick of the sweep candle. If price returns above that level, the stop hunt is invalid and the move may continue higher. The sweep wick gives you a precise, logical SL placement with a very tight risk — often creating 1:3 to 1:5 R:R trades.",
      },
      {
        prompt: "Banks want to SELL a large position. What do they do first?",
        options: [
          "Post news that the market is going down",
          "Sell immediately at the current price",
          "Push price UP to sweep buy-side liquidity so they have buyers for their sell orders",
          "Wait for retail traders to sell first",
        ],
        correctIndex: 2,
        explanation: "To sell billions of dollars, banks need an equal amount of buyers. They find them by pushing price into buy-stop clusters (above equal highs or swing highs). Those triggered buy orders are what banks sell against. That's why price sweeps highs before reversing down — it's a deliberate collection of buying liquidity.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 3 — Smart Money Concepts: Order Blocks
  // ══════════════════════════════════════════════════════════════════════════
  {
    id:          3,
    icon:        "🧱",
    title:       "Smart Money Concepts",
    subtitle:    "Order blocks — a bank's footprint on the chart",
    xpReward:    250,
    coachQuote:  "An order block is where an institution left their fingerprints. When price returns, they come back to reload — and you can ride with them.",
    coachAuthor: "Following Institutional Footprints",

    lessonEmoji: "🧱",
    willLearn: [
      "What an order block is and why price respects them",
      "How to identify valid bullish and bearish order blocks",
      "What a Fair Value Gap (FVG/Imbalance) is",
      "How to combine order blocks with structure for high-probability entries",
    ],
    lessonSections: [
      {
        icon: "🧱",
        title: "What is an Order Block?",
        body: "An order block (OB) is the last candle (or cluster of candles) BEFORE a significant move away from a price area. It represents where an institution placed a massive order. Because banks spread their orders over time, when price returns to that zone, they fill more of their remaining orders — causing price to respect and reverse from it.",
        highlight: "Order block = last candle(s) before a strong impulse move. Price returns to it.",
        example: "EUR/USD had a cluster of ranging candles, then exploded upward 80 pips. The last bearish candle before that explosion = bullish order block. When price pulls back to it, BUY.",
      },
      {
        icon: "📈",
        title: "Bullish vs Bearish Order Blocks",
        body: "A BULLISH order block is the last bearish (red) candle before a bullish (upward) impulse. A BEARISH order block is the last bullish (green) candle before a bearish (downward) impulse. The key: the move that follows must be SIGNIFICANT — at least 3x the size of the OB candle to be valid.",
        highlight: "Bullish OB = last red candle before a strong up move. Bearish OB = last green before down.",
        example: "Three doji candles, then a red candle, then price rockets up 100 pips. The red candle zone = bullish OB. When price retraces to that candle's price range, it's a buy zone.",
      },
      {
        icon: "🕳️",
        title: "Fair Value Gap (FVG) — The Imbalance",
        body: "A Fair Value Gap (also called an imbalance or inefficiency) is a 3-candle pattern where the wicks of the 1st and 3rd candles DON'T overlap — leaving a gap that price never traded through. This gap represents an imbalance between buyers and sellers. Price ALWAYS comes back to fill it before continuing.",
        highlight: "FVG = 3 candles where wick 1 and wick 3 don't meet. Price fills it before continuing.",
        example: "Candle 1 closes at 1.0850. Candle 2 is a massive bull (1.0850→1.0930). Candle 3 opens at 1.0920. The gap from 1.0850 to 1.0920 (where candle 2 was) = FVG. Price will return to 1.0850-1.0920 before going higher.",
      },
      {
        icon: "⚡",
        title: "Combining OB + FVG + Structure",
        body: "The highest-probability setup is an order block that overlaps with an FVG AND sits at a structural level (former resistance now support). This triple confluence means: the bank left orders there (OB), there's an imbalance to fill (FVG), AND the market structure confirms the direction. Wait for this confluence — it's worth waiting for.",
        highlight: "OB + FVG + Structure = premium entry zone. Be patient.",
        example: "Bullish OB at 1.0870. FVG from 1.0870 to 1.0890 (unfilled). Previous resistance at 1.0875. All three overlap — when price pulls back to this 1.0870-1.0890 zone with confirmation, it's a high-conviction buy.",
      },
    ],
    keyRules: [
      "OB = last candle before a significant impulse move — mark that candle's range",
      "Bullish OB = last red candle before up move (price returns → BUY)",
      "Bearish OB = last green candle before down move (price returns → SELL)",
      "FVG = 3-candle gap that price always returns to fill",
      "OB + FVG + Structure = highest probability setup in SMC trading",
    ],

    pair:          "EURUSD",
    pairLabel:     "EUR/USD",
    timeframe:     "4H",
    storyTitle:    "EUR/USD — Bullish Order Block Retest",
    storyContext:  "EUR/USD had a tight range of 6 candles, then a powerful bullish impulse moved 90 pips upward in 2 candles, leaving a Fair Value Gap below. The last bearish (red) candle before this impulse — sitting at 1.0862-1.0878 — is the bullish order block. Price has now pulled back into this OB zone and is showing a bullish rejection wick, suggesting institutions are refilling buy orders at this level.",
    setupSignal:   "Bullish OB retest (1.0862-1.0878). FVG partially filled. Bullish rejection wick at OB. 4H uptrend intact.",
    correctDir:    "BUY",
    recommendedSL: 22,
    recommendedTP: 70,
    analysisWin:   "Perfect SMC execution. You identified the bullish OB, waited for price to return and confirm, then entered with the institutions as they refilled orders. Order block retests with bullish confirmation are one of the most reliable entries in institutional trading.",
    analysisLoss:  "The bullish OB (1.0862-1.0878) is where institutions originally executed their large buy orders. When price returns, they add more — which is why price respects these zones so consistently. Selling into an institutional buy zone means you're fighting the biggest players in the market.",
    historyCandles: buildCandles(1.0820, [
      { d:  1, body: 0.0010, wick: 0.0008 },
      { d: -1, body: 0.0006, wick: 0.0010 },
      { d:  1, body: 0.0008, wick: 0.0007 },
      { d: -1, body: 0.0004, wick: 0.0009 }, // tight consolidation / OB candle
      { d:  1, body: 0.0006, wick: 0.0008 },
      { d: -1, body: 0.0008, wick: 0.0006 }, // last bearish candle before impulse = OB
      { d:  1, body: 0.0042, wick: 0.0008 }, // impulse candle 1 (strong)
      { d:  1, body: 0.0048, wick: 0.0010 }, // impulse candle 2 — leaves FVG below
      { d: -1, body: 0.0018, wick: 0.0009 }, // pullback starts
      { d: -1, body: 0.0022, wick: 0.0010 },
      { d: -1, body: 0.0018, wick: 0.0012 }, // approaching OB
      { d: -1, body: 0.0014, wick: 0.0014 },
      { d: -1, body: 0.0008, wick: 0.0018 }, // entering OB zone (rejection wick)
      { d:  1, body: 0.0014, wick: 0.0008 }, // bullish close from OB ← ENTRY
      { d:  1, body: 0.0010, wick: 0.0009 }, // follow-through
    ]),
    quiz: [
      {
        prompt: "The last red candle before a 90-pip bullish impulse is called a:",
        options: [
          "Bearish order block — sell when price returns",
          "Bullish order block — buy when price returns",
          "Fair Value Gap — ignore it",
          "Supply zone — sell here",
        ],
        correctIndex: 1,
        explanation: "The last candle BEFORE a significant impulse move — regardless of its color — identifies where institutions placed their initial orders. The last red (bearish) candle before an upward impulse = bullish order block. When price returns, institutions refill. This is your entry zone.",
      },
      {
        prompt: "A Fair Value Gap (FVG) is best described as:",
        options: [
          "A gap between the open and close of a single candle",
          "A 3-candle pattern where the wicks of candles 1 and 3 don't overlap, leaving unfilled price",
          "Two equal highs that haven't been swept yet",
          "The spread between bid and ask price",
        ],
        correctIndex: 1,
        explanation: "An FVG is formed when a strong middle candle moves so fast that price never traded in certain zones. The wicks of the 1st and 3rd candles don't meet, leaving a gap. Price always returns to fill this imbalance. When an FVG overlaps with an OB, it creates one of the highest-probability entry zones in SMC.",
      },
      {
        prompt: "You see a bullish OB, an unfilled FVG, and a previous support level — all in the same price zone. This is called:",
        options: [
          "Too many signals — avoid the trade",
          "Confluence — multiple independent reasons to buy, significantly increasing probability",
          "A resistance zone — sell here",
          "Overanalysis — pick one signal only",
        ],
        correctIndex: 1,
        explanation: "When multiple independent signals align (OB + FVG + structure), it's called confluence. Each signal alone gives moderate probability. All three together give very high probability. This is how institutional traders identify their highest-conviction entries — they wait for multiple confirmations to align.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 4 — Risk & Psychology Mastery
  // ══════════════════════════════════════════════════════════════════════════
  {
    id:          4,
    icon:        "🧠",
    title:       "Risk & Psychology",
    subtitle:    "The 20% skill that produces 80% of results",
    xpReward:    300,
    coachQuote:  "You don't need to win every trade. You need to survive long enough to let your edge play out. One bad risk management decision can erase 20 winning trades.",
    coachAuthor: "The Psychology of Consistent Profit",

    lessonEmoji: "🧠",
    willLearn: [
      "The 2% rule and why it keeps you in the game",
      "How revenge trading destroys accounts (and how to stop it)",
      "What the R:R ratio really means for long-term profitability",
      "Why a 40% win rate can make more money than a 70% win rate",
    ],
    lessonSections: [
      {
        icon: "⚖️",
        title: "The 2% Rule — Your Survival Shield",
        body: "Never risk more than 2% of your account on any single trade. With 2% risk, you can lose 10 trades in a row and still have 82% of your capital. With 10% risk, 10 losing trades wipes 65% of your account. The 2% rule isn't about being safe — it's about staying alive long enough for your edge to work.",
        highlight: "Max 2% risk per trade. Non-negotiable. This rule has saved more accounts than any strategy.",
        example: "$10,000 account. 2% = $200 max risk. SL = 20 pips = $10/pip at 0.2 lots. Not 2 lots, not 1 lot. 0.2 lots.",
      },
      {
        icon: "💀",
        title: "Revenge Trading — The Account Killer",
        body: "Revenge trading is when you increase your next trade size after a loss to 'make it back.' This is the #1 account destroyer. After a loss, your judgment is clouded by emotion. The correct action: step away, accept the loss as a business expense, and return when calm. Professional traders treat losses clinically, not emotionally.",
        highlight: "After a loss: smaller size, not bigger. Emotion = the exit door.",
        example: "You lose $200 on a trade. Anger makes you risk $600 on the next one. That also loses. Now you need a 40% gain just to break even. One emotional decision created a massive hole.",
      },
      {
        icon: "📐",
        title: "Risk:Reward Ratio — Why 40% Can Beat 70%",
        body: "A 40% win rate at 1:3 R:R is MORE profitable than a 70% win rate at 1:1 R:R. Here's why: 10 trades at 40% win, 1:3 R:R = 4 wins × 3R = 12R profit, 6 losses × 1R = 6R loss. Net: +6R. 10 trades at 70% win, 1:1 R:R = 7 wins × 1R = 7R, 3 losses × 1R = 3R loss. Net: +4R. Fewer wins but bigger R:R wins the math.",
        highlight: "Minimum 1:2 R:R on every trade. 1:3+ is where wealth is built.",
        example: "Entry at 1.0880, SL at 1.0855 (25 pips risk), TP at 1.0955 (75 pips reward) = 1:3 R:R. Even if you're right only 35% of the time, this is profitable long-term.",
      },
      {
        icon: "📓",
        title: "The Trading Journal — Your Unfair Advantage",
        body: "Elite traders journal every trade: entry reason, setup type, entry/exit price, outcome, and what they felt. After 50-100 trades, patterns emerge. Which setups work? Which ones you keep losing on? Which session? Which pairs? Your journal tells you where your edge actually is — not where you think it is.",
        highlight: "Journal every trade. Your data beats your gut feeling every time.",
        example: "After 60 trades, your journal shows: London session GBP/USD OB setups = 72% win rate. Asian session random setups = 38% win rate. You stop trading Asian session. Instant edge improvement.",
      },
    ],
    keyRules: [
      "Risk maximum 2% of account per trade — hard rule, no exceptions",
      "Minimum 1:2 R:R before entering any trade (1:3 is ideal)",
      "After a losing trade: reduce size, never increase it",
      "Journal every trade — emotion, setup, outcome",
      "A losing trade with correct risk management is a GOOD trade",
    ],

    pair:          "USDJPY",
    pairLabel:     "USD/JPY",
    timeframe:     "4H",
    storyTitle:    "USD/JPY — Downtrend Structural SELL with Proper Risk",
    storyContext:  "USD/JPY is in a confirmed downtrend (LH/LL structure on the 4H). Price has rallied 60 points into the 152.80 zone — which is both a previous support (now resistance) AND a bearish order block from 3 sessions ago. A shooting star candle just closed at 152.75, showing rejection of the resistance. The setup: SELL with tight SL above the OB, TP at the next structural low.",
    setupSignal:   "Downtrend structure (LH/LL). Rally into bearish OB + flipped resistance (152.80). Shooting star rejection candle.",
    correctDir:    "SELL",
    recommendedSL: 30,
    recommendedTP: 90,
    analysisWin:   "Disciplined execution. You identified the downtrend structure, waited for the rally into the bearish OB, confirmed with a rejection candle, and sized appropriately. At 1:3 R:R, even a 33% win rate on this exact setup is profitable. That's the power of combining correct analysis with proper risk management.",
    analysisLoss:  "The trend was clearly DOWN and price rallied into a bearish OB with a rejection candle. Buying here means: fighting the 4H downtrend, buying into a bearish OB, and ignoring a shooting star. Any one of these is a reason not to buy — all three together is a strong sell. R:R matters: the setup offered 1:3, which means you can be wrong twice and still profit.",
    historyCandles: buildCandles(153.80, [
      { d: -1, body: 0.40, wick: 0.12 },
      { d: -1, body: 0.30, wick: 0.15 },
      { d:  1, body: 0.18, wick: 0.10 }, // lower high
      { d: -1, body: 0.35, wick: 0.12 },
      { d: -1, body: 0.28, wick: 0.15 },
      { d: -1, body: 0.22, wick: 0.10 }, // lower low
      { d:  1, body: 0.15, wick: 0.12 }, // lower high forming
      { d:  1, body: 0.10, wick: 0.14 },
      { d: -1, body: 0.30, wick: 0.10 },
      { d: -1, body: 0.25, wick: 0.12 },
      { d: -1, body: 0.18, wick: 0.08 }, // new lower low
      { d:  1, body: 0.25, wick: 0.10 }, // rally begins (retracement)
      { d:  1, body: 0.20, wick: 0.08 },
      { d:  1, body: 0.15, wick: 0.10 },
      { d:  1, body: 0.04, wick: 0.28, wickLow: 0.04 }, // shooting star at OB/resistance ← ENTRY
    ]),
    quiz: [
      {
        prompt: "You risk 2% per trade. After 5 consecutive losses, what should you do with your next trade size?",
        options: [
          "Risk 10% to recover faster",
          "Risk 0% — stop trading completely",
          "Continue risking 2% — the same disciplined amount",
          "Risk 4% — double up to recover",
        ],
        correctIndex: 2,
        explanation: "After losses, emotions push you to increase size to recover. This is the worst thing you can do. Continue with 2% risk. After 5 losses at 2%, you still have 90% of your capital. Position sizing discipline is what separates professionals from gamblers.",
      },
      {
        prompt: "A trader wins 40% of trades at 1:3 R:R. Another wins 70% at 1:1 R:R. Who is more profitable over 100 trades?",
        options: [
          "The 70% win rate trader — more wins = more money",
          "They're equal — win rate and R:R cancel out",
          "The 40% win rate trader at 1:3 R:R — the math strongly favors higher R:R",
          "It depends on the account size",
        ],
        correctIndex: 2,
        explanation: "100 trades at 40% win, 1:3 R:R: 40 wins × 3R = 120R gained, 60 losses × 1R = 60R lost. Net: +60R. 100 trades at 70% win, 1:1 R:R: 70 wins × 1R = 70R gained, 30 losses × 1R = 30R lost. Net: +40R. The 40% win rate trader profits MORE because of superior R:R. R:R ratio is more powerful than win rate.",
      },
      {
        prompt: "After a losing trade where you followed your rules perfectly, you should:",
        options: [
          "Immediately revenge trade to win the money back",
          "Quit trading for the day in frustration",
          "Accept it as a business expense, journal it, and look for the next high-quality setup",
          "Increase your risk on the next trade to compensate",
        ],
        correctIndex: 2,
        explanation: "A losing trade where you followed your rules IS a good trade. You can control the process, not the outcome. Losses are the cost of doing business in trading. Journaling it keeps your data clean. Taking the next quality setup calmly (same risk %) is professional behavior.",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LEVEL 5 — Live Simulation: Full Institutional Setup
  // ══════════════════════════════════════════════════════════════════════════
  {
    id:          5,
    icon:        "🏆",
    title:       "Live Simulation",
    subtitle:    "Full institutional setup — put it all together",
    xpReward:    500,
    coachQuote:  "Elite traders don't find trades. They wait for the market to bring a perfect trade to them. Patience is not passive — it is your most powerful weapon.",
    coachAuthor: "The Complete Trader",

    lessonEmoji: "🏆",
    willLearn: [
      "How to build a complete institutional trade setup from scratch",
      "The 5-step pre-trade checklist every pro uses",
      "How to manage a trade after entry (partial closes, trailing SL)",
      "Why patience and selectivity are the final boss of trading",
    ],
    lessonSections: [
      {
        icon: "🔎",
        title: "Step 1: Start With the Higher Timeframe",
        body: "Every institutional setup begins on the Daily or 4H chart. Identify the trend (HH/HL or LH/LL), the next significant structure level, and any unfilled FVGs. This is your macro context. Everything you do on the lower timeframe must align with this. If the Daily is bearish, you only look for sell setups on the 1H — never buys.",
        highlight: "Always start higher. Top-down analysis filters 80% of losing trades.",
        example: "Daily chart: downtrend, price approaching bearish OB at 1.1050. Drop to 4H: look for a bearish setup near 1.1050. Drop to 1H: wait for a bearish confirmation candle. Three-timeframe alignment = max probability.",
      },
      {
        icon: "📋",
        title: "The 5-Step Pre-Trade Checklist",
        body: "Before entering ANY trade, run this checklist: (1) What is the higher TF trend direction? (2) Is there a liquidity pool that has been swept? (3) Is there an OB or FVG in the entry zone? (4) Is price showing a confirmation candle? (5) Is the R:R at least 1:2? If any answer is 'no' — DO NOT ENTER. Wait for the next setup.",
        highlight: "5 checkboxes. All green = trade. Any red = skip. No exceptions.",
        example: "HF trend: Bullish ✓. Liquidity sweep below equal lows ✓. Bullish OB at retest ✓. Bullish engulfing confirmation ✓. R:R = 1:3 ✓. All 5 green → ENTER BUY with full conviction.",
      },
      {
        icon: "🎛️",
        title: "Trade Management After Entry",
        body: "Professional traders don't set and forget. Once price moves 1:1 in your favor (profit equals risk), move SL to breakeven. At 1:2, consider taking 50% profit (partial close). Let the remaining 50% run to the full TP. This approach ensures you NEVER lose on a trade that was once in profit by 2R — while maximizing the upside.",
        highlight: "At 1:1 → move SL to breakeven. At 1:2 → close 50%. Let 50% run.",
        example: "Enter BUY at 1.0880, SL at 1.0855 (25 pips risk), TP at 1.0980 (100 pips). Price hits 1.0905 (+1:1) → SL to 1.0880 (breakeven). Price hits 1.0930 (+2:1) → close half. Let the rest run to 1.0980.",
      },
      {
        icon: "⏳",
        title: "Patience — Your Final Weapon",
        body: "Most profitable setups appear 2-4 times per week on a given pair, not 10 times a day. Overtrading is the #1 cause of profitable strategy failure. Set your price alert at the zone. Walk away. When price arrives, run your checklist. Enter if all criteria are met. Miss it if they're not. The next setup is coming.",
        highlight: "2-4 high-quality setups per week beats 20 low-quality trades. Volume kills edge.",
        example: "Your best setup (OB + FVG + structure confluence) appears twice this week. You take both. You pass on 8 other 'looks good' trades. The two setups hit TP. The 8 you skipped? Six would have been losses. Selectivity WON.",
      },
    ],
    keyRules: [
      "Always start analysis on Daily/4H before touching the 1H chart",
      "Use the 5-step checklist — all 5 must be green before entering",
      "Move SL to breakeven at 1:1 profit. Take partial at 1:2",
      "Target 2-4 high-quality setups per week — not 10 per day",
      "If you can't clearly explain all 5 checklist points — don't trade it",
    ],

    pair:          "XAUUSD",
    pairLabel:     "XAU/USD",
    timeframe:     "1H",
    storyTitle:    "Gold — 5-Confluence Institutional Buy Setup",
    storyContext:  "XAU/USD Daily: bullish trend with HH/HL structure. 4H: price pulled back into a major demand zone and swept the sell-side liquidity below $2,285 equal lows (stop hunt). On the 1H, the sweep created a bullish engulfing above a bullish order block at $2,287-$2,296. The OB overlaps with an unfilled FVG. Confirmation: momentum has already shifted with a BOS on the 1H. All 5 checklist items are green. This is a full institutional buy setup.',",
    setupSignal:   "5-confluence: (1) Daily uptrend ✓ (2) Sell-side liquidity swept ✓ (3) Bullish OB + FVG ✓ (4) BOS + bullish engulfing confirmation ✓ (5) R:R = 1:3.5 ✓",
    correctDir:    "BUY",
    recommendedSL: 25,
    recommendedTP: 90,
    analysisWin:   "Masterclass execution. You ran through all 5 checklist points, identified every confluence (trend, sweep, OB, FVG, confirmation), and entered with full conviction. This is the complete institutional trading process. With 5 confluences aligned, you're entering at the highest probability the market can offer. This is how professionals build accounts.",
    analysisLoss:  "Every institutional criterion was aligned: daily trend up, liquidity swept below equal lows, bullish OB with FVG, 1H BOS, and 1:3.5 R:R. When all 5 checklist items are green — especially after a stop hunt that cleared sell-side liquidity — the probability heavily favors the trade direction. Review the 5-step checklist and identify which step you missed.",
    historyCandles: buildCandles(2265, [
      { d:  1, body: 8,  wick: 4  },
      { d:  1, body: 12, wick: 5  },
      { d: -1, body: 5,  wick: 7  },
      { d:  1, body: 10, wick: 4  }, // HH forming
      { d: -1, body: 8,  wick: 6  },
      { d: -1, body: 12, wick: 5  }, // pullback
      { d: -1, body: 10, wick: 6  },
      { d: -1, body: 6,  wick: 5  },
      { d: -1, body: 4,  wick: 8  }, // approaching equal lows
      { d: -1, body: 4,  wick: 6  },
      { d: -1, body: 2,  wick: 4  }, // at equal lows
      { d: -1, body: 2,  wick: 26, wickLow: 26 }, // SWEEP — massive wick below equal lows
      { d:  1, body: 16, wick: 4  }, // recovery + BOS on lower TF
      { d:  1, body: 12, wick: 5  }, // bullish engulfing from OB zone ← ENTRY
      { d:  1, body: 8,  wick: 6  }, // momentum building
    ]),
    quiz: [
      {
        prompt: "Before entering a trade, your checklist shows: HF trend ✓, Liquidity sweep ✓, OB/FVG ✓, but no confirmation candle, and R:R = 1:1.5. What should you do?",
        options: [
          "Enter immediately — 3 out of 5 is good enough",
          "Wait — 2 checklist items are not green (no confirmation, weak R:R)",
          "Enter half size",
          "Lower your TP to make the R:R look better",
        ],
        correctIndex: 1,
        explanation: "All 5 checklist items must be green before entering. No exceptions. A missing confirmation candle means you're entering based on hope, not confirmation. A 1:1.5 R:R means your long-term math doesn't work. Either wait for a confirmation candle and better entry for higher R:R, or pass on this trade entirely.",
      },
      {
        prompt: "Your trade is up 2:1 (you've made double your risk). What is the professional move?",
        options: [
          "Close the entire trade immediately — take the profit",
          "Add more to the position to maximize profit",
          "Move SL to breakeven and close 50% — let the other 50% run to full TP",
          "Move TP lower to lock in the 2:1",
        ],
        correctIndex: 2,
        explanation: "At 2:1 (2R profit), close 50% of the position to lock in gains. Move your SL on the remaining 50% to breakeven (or better). This guarantees the trade is now risk-free while keeping upside exposure. Professional trade management = you can NEVER lose on this trade from this point forward.",
      },
      {
        prompt: "A high-quality institutional setup (all 5 checks green) appears on Tuesday. You already took 3 lower-quality trades this week. What should you do?",
        options: [
          "Skip it — you've already traded this week",
          "Take it — this is the type of setup you should be trading. Quality always over quantity",
          "Take it but use half the normal risk",
          "Wait for next week — too many open positions",
        ],
        correctIndex: 1,
        explanation: "Quality always beats quantity. The 3 lower-quality trades you took earlier this week are the mistake — not this setup. A full 5-confluence institutional setup with proper R:R is exactly the trade you should be taking. If anything, this is the ONLY type of trade worth taking. Selectivity means saying no to 7 mediocre setups so you can say yes to 2 excellent ones.",
      },
    ],
  },
  {
    id: 6,
    icon: "📐",
    title: "Fibonacci Retracement",
    subtitle: "Golden ratio pullback entries for precision timing",
    xpReward: 130,
    coachQuote: "The Fibonacci sequence is woven into markets because it's woven into nature. When you see price pull back to the 61.8%, institutions are watching that exact level too. That's not coincidence — that's math.",
    coachAuthor: "Larry Williams",
    lessonEmoji: "📐",
    willLearn: [
      "How to draw Fibonacci retracement levels correctly on any chart",
      "Why the 61.8% golden ratio is the most powerful support/resistance level",
      "How to combine Fibonacci with Order Blocks for high-confluence entries",
      "How to set TP using the 161.8% Fibonacci extension target",
    ],
    lessonSections: [
      {
        icon: "📐",
        title: "What is Fibonacci Retracement?",
        body: "Fibonacci retracement uses ratios derived from the Fibonacci sequence to identify potential support and resistance zones. After a strong impulse move, price often retraces to these key levels — 38.2%, 50%, 61.8%, and 78.6% — before continuing in the original direction.",
        highlight: "The 61.8% level (the golden ratio) is where institutional orders are most commonly placed. It is the most reliable and widely watched Fibonacci level.",
        example: "GBP/USD rallies from 1.2500 to 1.2700 (200 pips). The 61.8% retracement = 1.2700 - (0.618 × 200 pips) = 1.2576. This becomes the primary BUY zone.",
      },
      {
        icon: "🎯",
        title: "Fibonacci + Order Block Confluence",
        body: "A Fibonacci level on its own is weak. When it aligns with an Order Block, a previous structure level, or a Fair Value Gap, the probability of a reaction multiplies significantly. Smart money does not simply watch fibonacci — they watch fibonacci lines that overlap with their order zones.",
        highlight: "Fibonacci level + OB + structure = high-probability entry zone. Each added confluence factor multiplies the edge.",
        example: "EUR/USD makes a bullish impulse, then pulls back to the 61.8% level. That same zone has a bullish OB from two days ago. London session opens. Institutions push price upward from the confluence — exactly as expected.",
      },
      {
        icon: "📏",
        title: "Fibonacci Extensions as TP Targets",
        body: "Fibonacci extensions project where price may travel after the retracement ends. The key extension targets are 127.2%, 161.8% (the golden extension), and 261.8%. For most institutional setups, the 161.8% extension is the primary runner target. SL should sit 5-10 pips below the 78.6% level — if price breaks 78.6%, the retracement is likely invalidated.",
        highlight: "Set your Take Profit at the 161.8% Fibonacci extension of the original impulse. This is the most mathematically grounded TP target available.",
        example: "Impulse: 1.0800 → 1.0900. Entry at 61.8% pullback (~1.0838). TP at 161.8% extension = 1.0800 + (1.618 × 100 pips) = 1.0962. SL at 78.6% = ~1.0824.",
      },
    ],
    keyRules: [
      "Draw from swing low to swing high for BUY setups; swing high to swing low for SELL setups",
      "The 61.8% level is the golden ratio — treat it as the highest-probability entry zone",
      "Only enter when Fibonacci coincides with at least one structural element (OB, FVG, S&R)",
      "Place SL 5-10 pips beyond the 78.6% level — a break invalidates the setup",
      "Target the 161.8% Fibonacci extension as your primary Take Profit",
    ],
    pair: "GBPUSD",
    pairLabel: "GBP/USD",
    timeframe: "H4",
    storyTitle: "The Golden Pullback",
    storyContext: "GBP/USD has completed a strong bullish impulse following better-than-expected UK GDP data. Price rallied from 1.2620 to 1.2820 (200 pips). You draw the Fibonacci tool from the swing low to swing high. Price is now pulling back and approaching the 61.8% retracement at 1.2696 — which aligns with a bullish Order Block formed last Tuesday. London is about to open.",
    setupSignal: "61.8% Fibonacci retracement + bullish OB confluence at 1.2696 — ideal BUY entry as London session opens",
    correctDir: "BUY",
    recommendedSL: 15,
    recommendedTP: 60,
    analysisWin: "You correctly identified the 61.8% Fibonacci + Order Block confluence. Institutional buyers were positioned at this exact level. Price bounced as expected and is now targeting the 161.8% extension. This is the power of Fibonacci when combined with structure — the confluence creates a magnet for smart money entries.",
    analysisLoss: "Even a high-probability setup can stop out. The 61.8% + OB confluence works over a large sample, not every single trade. Check whether there was higher timeframe resistance overhead that capped the move. Always respect the stop loss — it keeps your account alive for the next setup.",
    historyCandles: buildCandles(1.262, [
      { d: 1, body: 30, wick: 8,  wickLow: 5  },
      { d: 1, body: 25, wick: 6,  wickLow: 4  },
      { d: 1, body: 35, wick: 10, wickLow: 6  },
      { d: 1, body: 20, wick: 5,  wickLow: 3  },
      { d: 1, body: 40, wick: 12, wickLow: 8  },
      { d: 1, body: 25, wick: 8,  wickLow: 4  },
      { d: 1, body: 45, wick: 15, wickLow: 10 },
      { d: -1, body: 20, wick: 8, wickLow: 5  },
      { d: -1, body: 30, wick: 10, wickLow: 6 },
      { d: -1, body: 15, wick: 5, wickLow: 3  },
      { d: -1, body: 18, wick: 7, wickLow: 4  },
      { d: -1, body: 22, wick: 8, wickLow: 5  },
      { d: 1,  body: 8,  wick: 4, wickLow: 3  },
      { d: -1, body: 12, wick: 5, wickLow: 4  },
      { d: 1,  body: 6,  wick: 3, wickLow: 2  },
    ]),
    quiz: [
      {
        prompt: "The most important Fibonacci retracement level, known as the golden ratio, is:",
        options: ["38.2%", "50.0%", "61.8%", "78.6%"],
        correctIndex: 2,
        explanation: "The 61.8% level is derived from the golden ratio (φ ≈ 1.618). It is the most watched level by institutional traders and has the highest statistical probability of producing a bounce before price continues in the trend direction.",
      },
      {
        prompt: "When drawing Fibonacci for a BUY setup, you draw from:",
        options: ["Recent high to recent low", "Recent low to recent high", "Chronologically left to right always", "Any two significant price points"],
        correctIndex: 1,
        explanation: "For a BUY (bullish) setup, draw Fibonacci from the swing LOW to the swing HIGH. The retracement levels then mark potential support zones where price may find buyers before continuing upward.",
      },
      {
        prompt: "A 61.8% Fibonacci level aligns with a bullish order block. This combination is called:",
        options: ["A double bottom", "A confluence zone", "A breakout entry", "A news trade setup"],
        correctIndex: 1,
        explanation: "When multiple technical factors align at the same price level (e.g. Fibonacci + Order Block + previous structure), it creates a 'confluence zone.' Each overlapping factor adds evidence of institutional interest at that price, increasing the probability of a reaction.",
      },
      {
        prompt: "What is the primary Take Profit target after a 61.8% Fibonacci entry?",
        options: ["The 50% level (middle of the range)", "The 100% level (previous swing high)", "The 161.8% Fibonacci extension", "50 pips flat regardless of setup"],
        correctIndex: 2,
        explanation: "The 161.8% Fibonacci extension (the golden extension) is the most mathematically significant TP target after a retracement entry. Institutions commonly target this level as their primary exit, making it a high-probability area for price to reach before reversing.",
      },
    ],
  },
  {
    id: 7,
    icon: "🔗",
    title: "Confluence Trading",
    subtitle: "Where multiple signals agree — that is where you trade",
    xpReward: 145,
    coachQuote: "One signal is a guess. Two signals is a hint. Three signals is a trade. Never enter a position based on a single reason — institutions don't, and neither should you.",
    coachAuthor: "Anton Kreil",
    lessonEmoji: "🔗",
    willLearn: [
      "What confluence means and why it dramatically improves win rate",
      "The 5 most powerful confluence factors in forex trading",
      "How to score a setup before risking capital",
      "The minimum confluence threshold for a trade to be worth taking",
    ],
    lessonSections: [
      {
        icon: "🔗",
        title: "What is Confluence?",
        body: "Confluence means multiple independent technical factors pointing to the same conclusion at the same price level. When a Fibonacci 61.8%, a bullish Order Block, a Daily support zone, and a London session open all align at 1.0850 — that is a confluence zone. Each factor adds weight to the case. No single factor is reliable alone; together, they form an institutional magnet.",
        highlight: "A trade with 4 confluence factors is not 4× better than a trade with 1 factor. It is exponentially better — because each factor is independently attracting institutional order flow.",
        example: "EUR/USD pullback to 1.0850 where: (1) 61.8% Fibonacci sits, (2) a bullish OB is present, (3) a daily support level aligns, (4) it's the London session open. All 4 signals say BUY at the same level. That is confluence.",
      },
      {
        icon: "⭐",
        title: "The 5 Core Confluence Factors",
        body: "The most reliable confluence factors in institutional trading are: 1) Fibonacci levels (61.8%, 78.6%), 2) Order Blocks (bullish or bearish), 3) Fair Value Gaps (FVG/imbalance), 4) Market Structure (higher highs, higher lows, BOS, CHoCH), 5) Session timing (London/NY opens, session overlaps). Additional context factors: daily/weekly S&R levels, trend direction on higher timeframe, news environment.",
        highlight: "Always trade in the direction of the higher timeframe trend. A confluence zone that goes against the weekly trend is a lower-probability trade — even with multiple factors aligning.",
        example: "You see a 61.8% Fibonacci on the H1. Before trading it, check: Is the H4 in an uptrend? Is there an OB at this level? Is there a FVG nearby? Is it London open? If yes to 3+ of these — the trade is worth taking.",
      },
      {
        icon: "📊",
        title: "Scoring Your Setup",
        body: "Before entering any trade, score it: assign 1 point to each confluence factor present. A score of 1-2 = skip. A score of 3 = acceptable minimum. A score of 4+ = high-probability trade. This mechanical scoring process prevents you from entering low-quality setups during emotional market conditions. It also prevents overtrading — the enemy of consistent profitability.",
        highlight: "Set a personal minimum score (e.g. 3+ factors) and refuse to take any trade below it. This alone eliminates most losing trades from your record.",
        example: "Setup check before entry: Higher TF trend (YES +1) · Fibonacci 61.8% (YES +1) · Order Block (NO) · FVG (YES +1) · London open (YES +1) = Score 4/5. This trade meets the 3-point threshold. Execute.",
      },
    ],
    keyRules: [
      "Never trade a single signal alone — always require a minimum of 3 confluence factors",
      "Score every setup on paper before risking capital — no score, no trade",
      "Higher timeframe trend direction counts as a factor and must be checked first",
      "Session timing is a confluence factor — London and NY opens are the highest-probability windows",
      "A perfect-looking setup against the HTF trend is worth less than a moderate setup with the trend",
    ],
    pair: "EURUSD",
    pairLabel: "EUR/USD",
    timeframe: "H1",
    storyTitle: "The Perfect Storm",
    storyContext: "EUR/USD is in a clear uptrend on H4 (series of higher highs and higher lows). Price has pulled back on H1 and is now sitting at 1.0862 — which is the 61.8% Fibonacci retracement of the last bullish impulse. That same level contains a bullish Order Block from three days ago. It is 8:05 AM UTC — just 5 minutes into the London session. The RSI on H1 is showing divergence at this level. Four confluence factors are all pointing to the same trade.",
    setupSignal: "H4 uptrend + 61.8% Fibonacci + bullish OB + London open = 4-confluence BUY zone at 1.0862",
    correctDir: "BUY",
    recommendedSL: 18,
    recommendedTP: 72,
    analysisWin: "You correctly identified and executed on a 4-confluence setup. The combination of trend direction, Fibonacci, Order Block, and session timing created a high-probability entry. This is exactly how institutional traders think — they don't trade a chart, they trade a confluence of evidence.",
    analysisLoss: "Even 4-confluence setups lose sometimes. Markets are probabilistic, not deterministic. What matters is that over 100 trades at this quality level, the math works in your favour. One loss does not invalidate the strategy — it's data. Did you respect your SL? Good. That's the professional response.",
    historyCandles: buildCandles(1.0800, [
      { d: 1, body: 20, wick: 6, wickLow: 4 },
      { d: 1, body: 28, wick: 8, wickLow: 5 },
      { d: 1, body: 18, wick: 5, wickLow: 3 },
      { d: 1, body: 32, wick: 10, wickLow: 6 },
      { d: -1, body: 14, wick: 6, wickLow: 4 },
      { d: 1, body: 22, wick: 7, wickLow: 4 },
      { d: 1, body: 30, wick: 9, wickLow: 5 },
      { d: -1, body: 18, wick: 7, wickLow: 5 },
      { d: -1, body: 25, wick: 9, wickLow: 6 },
      { d: -1, body: 16, wick: 5, wickLow: 3 },
      { d: -1, body: 20, wick: 7, wickLow: 5 },
      { d: 1, body: 10, wick: 4, wickLow: 3 },
      { d: -1, body: 14, wick: 5, wickLow: 4 },
      { d: 1, body: 8, wick: 3, wickLow: 2 },
      { d: 1, body: 6, wick: 3, wickLow: 2 },
    ]),
    quiz: [
      {
        prompt: "Confluence in trading means:",
        options: [
          "Trading during high-volatility news events",
          "Multiple independent signals pointing to the same conclusion at the same price",
          "Using more than one trading platform simultaneously",
          "Combining fundamental and technical analysis only",
        ],
        correctIndex: 1,
        explanation: "Confluence is when multiple independent technical factors — Fibonacci, Order Blocks, structure, session timing — all agree on the same price level and direction. Each factor independently suggests institutional activity at that price, making the combined signal far more powerful than any single indicator.",
      },
      {
        prompt: "What is the minimum number of confluence factors most institutional traders require before entering a trade?",
        options: ["1 (any valid signal)", "2 (always two signals)", "3 or more (minimum threshold)", "5 always (strict rule)"],
        correctIndex: 2,
        explanation: "Most institutional traders and serious retail traders require a minimum of 3 confluence factors before entering. A score of 1-2 is too speculative. A score of 3+ indicates enough independent evidence of institutional activity to justify risking capital.",
      },
      {
        prompt: "You have a perfect 5-confluence setup, but the higher timeframe trend is bearish and you're planning to BUY. What should you do?",
        options: [
          "Take it — 5 confluence is enough to override the trend",
          "Take it with a smaller position size",
          "Be very cautious — counter-trend trades fail more often, even with high confluence",
          "Always trade against the trend for contrarian alpha",
        ],
        correctIndex: 2,
        explanation: "Even with 5 confluence factors, trading against the higher timeframe trend significantly reduces probability. The HTF trend represents the dominant order flow direction — institutions are positioned with the trend. Counter-trend trades can work but require exceptional evidence and tight risk management. The professional default is: trade with the trend.",
      },
      {
        prompt: "A EUR/USD setup has: 61.8% Fibonacci, bullish OB, and it's the London session open. The H4 trend is bullish. What is the score?",
        options: ["2/5 — not enough", "3/5 — meets the minimum threshold", "4/5 — strong setup", "5/5 — perfect setup"],
        correctIndex: 2,
        explanation: "Score: Higher TF trend (YES = 1) + 61.8% Fibonacci (YES = 1) + Order Block (YES = 1) + London open (YES = 1) = 4/5. This is a strong, high-confluence setup that comfortably exceeds the 3-point minimum threshold. The only missing factor is a Fair Value Gap (FVG). This is a solid trade worth taking.",
      },
    ],
  },
  {
    id: 8,
    icon: "🛡️",
    title: "Advanced Risk Management",
    subtitle: "Position sizing, drawdown control, and portfolio heat",
    xpReward: 160,
    coachQuote: "The primary job of a trader is not to make money. It is to not lose money. Profits come naturally when you master the skill of staying in the game long enough for your edge to play out.",
    coachAuthor: "Paul Tudor Jones",
    lessonEmoji: "🛡️",
    willLearn: [
      "How to calculate position size based on account risk percentage",
      "What 'portfolio heat' is and why it determines account survival",
      "How to implement a daily/weekly max loss rule professionally",
      "The mathematical truth behind the 1-2% risk rule",
    ],
    lessonSections: [
      {
        icon: "💰",
        title: "The Position Sizing Formula",
        body: "Position size = (Account balance × Risk %) ÷ (SL in pips × pip value). This formula is the most important calculation in trading. It determines how much to risk on every trade, based on where your stop loss sits — not based on how confident you feel. Emotion-based position sizing is the single fastest way to blow up an account.",
        highlight: "Never size a position based on how confident you feel. Always size based on the formula. Confidence is irrelevant — math is permanent.",
        example: "$10,000 account. Risk 1% = $100. SL = 20 pips. Pip value (0.01 lot) = $0.10. Position size = $100 ÷ (20 × $0.10 per pip per 0.01 lot) = 0.5 lot. This is the exact lot size to risk $100 on this trade.",
      },
      {
        icon: "🔥",
        title: "Portfolio Heat & Correlated Risk",
        body: "Portfolio heat is the total percentage of your account currently at risk across all open trades. If you have 3 open trades each risking 1% = 3% portfolio heat. The maximum safe portfolio heat is typically 3-5% for institutional traders. But the hidden danger is correlation: EUR/USD, GBP/USD, and EUR/GBP are all correlated USD pairs. If USD news hits, all three can hit their stops simultaneously — tripling your actual loss.",
        highlight: "Check currency correlation before opening multiple trades. If two pairs share USD as the counter, they are correlated — treat them as one risk unit, not two.",
        example: "You're long EUR/USD and short USD/CHF. Both positions are essentially 'short USD.' A strong USD news spike will hit BOTH stop losses. Your effective risk is doubled even though you think you have two separate 1% trades.",
      },
      {
        icon: "📉",
        title: "Drawdown Rules & Circuit Breakers",
        body: "Professional traders set maximum loss rules: a daily max loss (e.g. -3%) and a weekly max loss (e.g. -6%). When the limit is hit, trading stops for the day/week — no exceptions. This is called a 'circuit breaker.' Prop firms enforce these rules. Independent traders must self-enforce them. Without circuit breakers, a bad day can cascade into an account-destroying week through revenge trading and emotional decision-making.",
        highlight: "Set a daily max loss rule and treat it like a stop loss for your account — not a guideline, a hard rule. When it's hit, stop trading. Come back tomorrow.",
        example: "Daily loss limit: 3% ($300 on $10,000 account). After 3 losing trades, you've lost $300. The computer closes automatically and you do not trade again today. Next morning: fresh mindset, full analysis. No revenge. No 'making it back.'",
      },
    ],
    keyRules: [
      "Always calculate position size with the formula — never size by feeling",
      "Maximum risk per trade: 1-2% of account balance",
      "Maximum portfolio heat: 3-5% across all open trades simultaneously",
      "Check currency correlation before opening multiple positions",
      "Set a daily max loss circuit breaker and follow it with zero exceptions",
    ],
    pair: "XAUUSD",
    pairLabel: "XAU/USD",
    timeframe: "H4",
    storyTitle: "Managing the Gold Trade",
    storyContext: "XAU/USD (Gold) has been in a strong downtrend on the daily chart, making lower highs and lower lows. After a brief pullback, price has risen into a key bearish supply zone at 2,338.50, where a bearish Order Block coincides with the 61.8% Fibonacci retracement of the last bearish impulse. The 4H candle has formed a shooting star (bearish rejection candle) at this level. New York session has just opened.",
    setupSignal: "Daily downtrend + bearish OB at 2,338.50 + 61.8% Fibonacci + rejection candle = SELL setup on NY open",
    correctDir: "SELL",
    recommendedSL: 20,
    recommendedTP: 60,
    analysisWin: "You correctly identified the bearish Order Block + Fibonacci confluence and went SELL in the direction of the daily trend. Professional risk management means you already calculated your position size before entering — you knew exactly how many dollars you were risking before the trade opened. That's the difference between a professional and a gambler.",
    analysisLoss: "The stop was hit. Professional response: review the setup for execution errors, then move on. Was your position size within 1-2% of account? Good. Did you follow your entry rules exactly? If yes — this is just variance. If no — identify the mistake and document it in your trading journal.",
    historyCandles: buildCandles(2365, [
      { d: -1, body: 80, wick: 20, wickLow: 15 },
      { d: -1, body: 60, wick: 15, wickLow: 10 },
      { d: -1, body: 90, wick: 25, wickLow: 18 },
      { d: -1, body: 50, wick: 18, wickLow: 12 },
      { d: -1, body: 70, wick: 22, wickLow: 16 },
      { d: 1,  body: 40, wick: 15, wickLow: 10 },
      { d: 1,  body: 55, wick: 18, wickLow: 12 },
      { d: 1,  body: 45, wick: 14, wickLow: 9  },
      { d: 1,  body: 30, wick: 12, wickLow: 8  },
      { d: 1,  body: 60, wick: 20, wickLow: 14 },
      { d: 1,  body: 35, wick: 12, wickLow: 8  },
      { d: -1, body: 20, wick: 30, wickLow: 8  },
      { d: 1,  body: 15, wick: 25, wickLow: 10 },
      { d: -1, body: 25, wick: 10, wickLow: 6  },
      { d: -1, body: 10, wick: 8,  wickLow: 4  },
    ]),
    quiz: [
      {
        prompt: "You have a $10,000 account, risk 1%, and your SL is 25 pips. Pip value is $0.10 per 0.01 lot. What is the correct position size?",
        options: ["0.1 lot", "0.4 lot", "1.0 lot", "2.0 lots"],
        correctIndex: 1,
        explanation: "Formula: ($10,000 × 1%) ÷ (25 pips × pip value per 0.01 lot × 1000) = $100 ÷ (25 × $0.10 × 100) = $100 ÷ $250... Wait: $100 ÷ (25 × $0.10 per pip per 0.01 lot) = $100 ÷ $2.50 = 40 × 0.01 lot = 0.4 lot. Answer: 0.4 lot risks exactly $100 (1%) on a 25-pip SL.",
      },
      {
        prompt: "What is 'portfolio heat' and why does it matter?",
        options: [
          "The temperature of the trading room — it affects decision-making",
          "The total % of account currently at risk across all open positions simultaneously",
          "The volatility reading of the current chart timeframe",
          "The number of losing trades in the current session",
        ],
        correctIndex: 1,
        explanation: "Portfolio heat is the total percentage of your account currently at risk across all open trades. If you have 5 trades each risking 1% = 5% heat. The danger: correlated pairs can all hit their SLs simultaneously, turning 5% heat into a 5% single-event loss. Professional traders cap total portfolio heat at 3-5% maximum.",
      },
      {
        prompt: "You are long EUR/USD and long GBP/USD at the same time. What hidden risk does this create?",
        options: [
          "None — these are two completely separate pairs",
          "Double commission costs",
          "Correlation risk — both pairs move against USD, so a USD spike could hit both SLs",
          "Technical conflict because they share the same chart patterns",
        ],
        correctIndex: 2,
        explanation: "EUR/USD and GBP/USD are both positively correlated — both move against USD. If strong USD news hits (e.g. a surprise NFP), both pairs can drop sharply simultaneously, hitting both stop losses at once. Your effective exposure is double what each individual trade risk suggests. Always check correlation before stacking positions.",
      },
      {
        prompt: "You've hit your daily loss limit of 3%. What is the professional response?",
        options: [
          "Take one more trade to try to recover — use a wider SL for more room",
          "Stop trading for the day — no exceptions. Come back fresh tomorrow",
          "Switch to a smaller timeframe to find faster recovery trades",
          "Double your position size on the next trade to recover quicker",
        ],
        correctIndex: 1,
        explanation: "When your daily max loss limit is hit, trading stops. Full stop. The circuit breaker exists precisely to prevent what happens next: revenge trading, emotional sizing, and cascading losses. Every professional trader — including prop firm traders — has a hard daily stop. Your job after hitting the limit is to close the platform, review your trades, and come back tomorrow with a clear mind.",
      },
    ],
  },
  {
    id: 9,
    icon: "🧠",
    title: "Trading Psychology",
    subtitle: "The mental edge that separates consistent traders from the rest",
    xpReward: 175,
    coachQuote: "Trading is 20% strategy and 80% psychology. You can have the best system in the world and still blow your account if your mindset isn't right. The enemy is not the market — it's the six inches between your ears.",
    coachAuthor: "Mark Douglas",
    lessonEmoji: "🧠",
    willLearn: [
      "What FOMO is and the exact mental trap it creates",
      "How revenge trading destroys accounts — the psychology behind it",
      "How to build trading discipline through process-based thinking",
      "The trader's mindset framework used by institutional professionals",
    ],
    lessonSections: [
      {
        icon: "😨",
        title: "FOMO — The Silent Account Killer",
        body: "Fear Of Missing Out (FOMO) causes traders to chase price after a move has already started, entering late with poor R:R. The brain sees a big green candle and triggers the same dopamine circuit as gambling. This bypasses your trading rules entirely. Institutional traders never chase — they have pre-planned entry zones and if price misses the zone, the trade is skipped. Period.",
        highlight: "If you missed the entry, you missed the trade. A setup that has already moved significantly is not a setup anymore — it is a different trade with different risk. Never chase.",
        example: "EUR/USD breaks out and you planned to buy the retest of the breakout level at 1.0850. Price instead shoots up to 1.0890 without retesting. The FOMO response: buy at 1.0890 anyway. The professional response: watch the move, wait for a new setup. The FOMO trade risked 40 pips to get 10 pips of remaining space to TP.",
      },
      {
        icon: "😡",
        title: "Revenge Trading — How Accounts Die",
        body: "Revenge trading is entering a new trade immediately after a loss, driven by the emotional need to 'get the money back.' It is one of the most well-documented paths to account destruction. The emotional state after a loss is the worst possible state to be making trading decisions in. Cortisol levels are elevated. Risk perception is distorted. Objectivity is gone.",
        highlight: "After a loss, your job is to stop, review, and wait. Not to immediately enter another trade. The market will always be there tomorrow — your account might not.",
        example: "You lose 20 pips on a GBP/USD trade. Immediately you go back in with double the size to 'make it back quickly.' That second trade also loses. You've now lost 40 pips in 10 minutes. This cycle is how traders lose weeks of gains in a single session.",
      },
      {
        icon: "🧘",
        title: "The Process-Based Mindset",
        body: "Consistent profitable traders are process-focused, not outcome-focused. They judge trades by whether their rules were followed — not by whether the trade won or lost. A trade that followed all 5 rules and still lost is a GOOD trade. A trade that broke 2 rules and happened to win is a BAD trade. This mental framework is what separates professionals from gamblers. The outcome of any single trade is irrelevant over a large enough sample size.",
        highlight: "After every trade, ask: 'Did I follow my rules exactly?' If yes — that is a successful trade regardless of profit or loss. Your only job is to execute your edge consistently.",
        example: "Your entry checklist has 5 items. Trade A: all 5 checked, trade loses. Trade B: only 3 checked (you were impatient), trade wins. Which was the better trade? Trade A. Because the process was correct. Trade B was gambling that happened to pay off.",
      },
    ],
    keyRules: [
      "If you missed the entry zone — the trade is over. Never chase price",
      "After a loss, wait at least 30 minutes before evaluating a new trade",
      "Never increase position size to recover a loss — this is the path to a blown account",
      "Judge every trade on process (rule compliance), not outcome (win/loss)",
      "Track your psychology in your trading journal alongside your technical analysis",
    ],
    pair: "USDJPY",
    pairLabel: "USD/JPY",
    timeframe: "H1",
    storyTitle: "The Discipline Test",
    storyContext: "USD/JPY is in a clear downtrend on the H4 chart. Price has rallied on H1 and is approaching a key bearish Order Block at 151.85 — which also aligns with the 61.8% Fibonacci retracement of the last bearish leg. You've been waiting for this level for two hours. As price approaches, a bearish engulfing candle forms at 151.84. The London/NY overlap session has just started. This is your planned setup, executing exactly as expected.",
    setupSignal: "H4 downtrend + bearish OB at 151.85 + 61.8% Fibonacci + bearish engulfing + session overlap = SELL at plan",
    correctDir: "SELL",
    recommendedSL: 20,
    recommendedTP: 80,
    analysisWin: "You executed with discipline — you waited for your level, the candle confirmed, and you entered as planned. No FOMO. No hesitation. No impulsive deviation from the plan. This is what professional trading looks like. The win is secondary; the process was primary. That's what makes this trade successful regardless of outcome.",
    analysisLoss: "The setup was correct — the execution was professional. Sometimes the market takes out even well-planned trades. The key question: did you follow your process? Did you wait for the level, get the confirmation, size correctly, and place the SL at the right place? If yes — document this trade as a process win and move on. The edge will play out over many trades, not just this one.",
    historyCandles: buildCandles(150.80, [
      { d: -1, body: 30, wick: 8,  wickLow: 5  },
      { d: -1, body: 40, wick: 12, wickLow: 8  },
      { d: -1, body: 25, wick: 8,  wickLow: 5  },
      { d: -1, body: 50, wick: 15, wickLow: 10 },
      { d: -1, body: 35, wick: 10, wickLow: 7  },
      { d: 1,  body: 20, wick: 7,  wickLow: 5  },
      { d: 1,  body: 30, wick: 10, wickLow: 6  },
      { d: 1,  body: 25, wick: 8,  wickLow: 5  },
      { d: 1,  body: 18, wick: 6,  wickLow: 4  },
      { d: 1,  body: 35, wick: 12, wickLow: 8  },
      { d: 1,  body: 22, wick: 8,  wickLow: 5  },
      { d: 1,  body: 28, wick: 10, wickLow: 6  },
      { d: -1, body: 12, wick: 25, wickLow: 6  },
      { d: 1,  body: 8,  wick: 5,  wickLow: 3  },
      { d: -1, body: 10, wick: 6,  wickLow: 4  },
    ]),
    quiz: [
      {
        prompt: "FOMO in trading causes traders to:",
        options: [
          "Take smaller position sizes than necessary",
          "Chase price after a move has already started, entering with poor R:R",
          "Wait too long before entering a trade",
          "Over-analyse setups until the trade opportunity passes",
        ],
        correctIndex: 1,
        explanation: "FOMO (Fear Of Missing Out) causes traders to chase price after it has already moved significantly from the ideal entry zone. This results in entering with a much larger SL (because price is now further from structure) and a much smaller remaining TP distance — fundamentally destroying the R:R ratio of the trade.",
      },
      {
        prompt: "What is 'revenge trading'?",
        options: [
          "Trading against a specific market maker to beat them",
          "Taking a counter-trend trade to challenge the market direction",
          "Entering an immediate new trade after a loss to emotionally recover the money",
          "Increasing lot size on winning trades to maximize momentum",
        ],
        correctIndex: 2,
        explanation: "Revenge trading is the impulse to immediately re-enter the market after a loss with the emotional goal of recovering money. It is driven by cortisol (stress hormone) and bypasses all analytical processes. Revenge trading is one of the single most documented causes of account destruction because losses compound rapidly under an emotional state.",
      },
      {
        prompt: "You followed all 5 rules of your trading plan but the trade lost. According to process-based trading psychology, this trade was:",
        options: [
          "A failure — the goal is to make money, not follow rules",
          "A success — process compliance is what matters, not outcome",
          "Borderline — you should have used fewer rules for flexibility",
          "Evidence that your system needs to change immediately",
        ],
        correctIndex: 1,
        explanation: "In process-based trading, a trade is judged on rule compliance, not outcome. A losing trade that followed all 5 rules is a process success — your edge simply didn't play out this time. Over 100 trades, rule-compliant execution will yield the expected statistical outcome. A winning trade that broke rules is a process failure, even though it made money.",
      },
      {
        prompt: "You just lost your daily max of 3% in two trades. What is the professional response?",
        options: [
          "Switch to a lower timeframe to find smaller, lower-risk trades",
          "Take one more trade — use a very tight SL to limit further risk",
          "Stop trading for the day, journal the trades, and return tomorrow",
          "Double down on the next setup to recover — the market owes you",
        ],
        correctIndex: 2,
        explanation: "Once the daily max loss is hit, trading stops completely. The brain in a losing state is neurochemically different from the brain in a neutral state — cortisol impairs rational decision-making and elevates risk tolerance in counterproductive ways. The professional move is to stop, journal both trades objectively, and return tomorrow with a fresh psychological baseline.",
      },
    ],
  },
];
