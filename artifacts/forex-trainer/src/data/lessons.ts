export interface LessonSection {
  icon:       string;
  title:      string;
  body:       string;
  highlight?: string;
  example?:   string;
}

export interface LessonData {
  levelId:    number;
  emoji:      string;
  title:      string;
  subtitle:   string;
  willLearn:  string[];
  sections:   LessonSection[];
  keyRules:   string[];
}

export const LESSONS: LessonData[] = [
  // ─── Level 0: What is Forex ──────────────────────────────────────────────
  {
    levelId:  0,
    emoji:    "🌍",
    title:    "What is Forex?",
    subtitle: "Understand the world's biggest market",
    willLearn: [
      "What trading actually is",
      "What the Forex market is",
      "How to read a currency pair",
      "The difference between BUY and SELL",
    ],
    sections: [
      {
        icon: "💡",
        title: "What is Trading?",
        body: "Trading is buying something at one price and selling it at a higher (or lower) price to make a profit. Simple as that. You can trade currencies, stocks, gold, or Bitcoin — all follow the same idea.",
        highlight: "Buy low, sell high — OR — sell high, buy back lower.",
        example: "You buy a cup at $1. Later it's worth $2. You sell it. Profit: $1. That's trading.",
      },
      {
        icon: "💱",
        title: "What is Forex?",
        body: "Forex = Foreign Exchange. It's where currencies are bought and sold. The Forex market is the biggest market in the world — over $7 TRILLION traded every single day. Banks, companies, and traders like us all participate.",
        highlight: "Forex is open 24 hours a day, 5 days a week.",
        example: "When you travel and exchange dollars for euros at the airport — that's Forex.",
      },
      {
        icon: "📊",
        title: "Currency Pairs",
        body: "In Forex, you always trade one currency against another. This is called a currency pair. EUR/USD means Euros vs US Dollars. The first currency is what you're buying or selling. The second is what you're using to pay.",
        highlight: "EUR/USD = How many US Dollars does 1 Euro cost?",
        example: "EUR/USD = 1.0850 means 1 Euro costs 1.0850 Dollars.",
      },
      {
        icon: "🥇",
        title: "What is XAU/USD?",
        body: "XAU is the symbol for Gold. XAU/USD tells you how many US Dollars one ounce of gold is worth. Gold is one of the most popular pairs for beginner traders because it moves clearly and reacts strongly to news.",
        highlight: "XAU = Gold · USD = US Dollar",
        example: "XAU/USD = 2318.50 means 1 ounce of gold costs $2,318.50.",
      },
      {
        icon: "⬆️⬇️",
        title: "Buy vs Sell",
        body: "Every trade you take is either a BUY or a SELL. BUY means you think the price will go UP. SELL means you think the price will go DOWN. You make money when the price moves in your predicted direction.",
        highlight: "BUY = Long position · SELL = Short position",
        example: "If EUR/USD is 1.0850 and you think it'll rise to 1.0900 — you BUY.",
      },
    ],
    keyRules: [
      "Always trade a pair — you're always selling one currency to buy another",
      "BUY when you expect the price to go UP",
      "SELL when you expect the price to go DOWN",
      "Profit comes from the difference between your entry and exit price",
    ],
  },

  // ─── Level 1: Candlesticks ────────────────────────────────────────────────
  {
    levelId:  1,
    emoji:    "🕯️",
    title:    "Reading Candles",
    subtitle: "The language of price movement",
    willLearn: [
      "What a candlestick is",
      "The difference between the body and wick",
      "How to spot a bullish vs bearish candle",
      "What the candle is telling you",
    ],
    sections: [
      {
        icon: "📅",
        title: "What is a Candlestick?",
        body: "A candlestick shows you exactly what price did in a specific time period. If you're on a 1-hour chart, each candle shows the full story of what happened in that hour. One candle = one time period of price action.",
        highlight: "One candle tells you: Open, High, Low, and Close prices.",
        example: "On a 15-minute chart, you get a new candle every 15 minutes.",
      },
      {
        icon: "🧱",
        title: "Body vs Wick",
        body: "Every candle has two parts. The BODY is the thick rectangle — it shows where price opened and closed. The WICK (also called shadow) is the thin line above/below the body — it shows the highest and lowest point price reached during that time.",
        highlight: "Body = where price opened and closed · Wick = price extremes",
        example: "A candle with a long upper wick means buyers tried to push price up but sellers rejected it.",
      },
      {
        icon: "🟢",
        title: "Bullish Candle (Green)",
        body: "A GREEN candle means price closed HIGHER than it opened. Buyers were in control. The bottom of the body = where the candle opened. The top of the body = where it closed. Green = price went up.",
        highlight: "Green candle = Buyers won. Price went UP.",
        example: "Opens at $100, closes at $110 → Green candle.",
      },
      {
        icon: "🔴",
        title: "Bearish Candle (Red)",
        body: "A RED candle means price closed LOWER than it opened. Sellers were in control. The top of the body = where the candle opened. The bottom of the body = where it closed. Red = price went down.",
        highlight: "Red candle = Sellers won. Price went DOWN.",
        example: "Opens at $110, closes at $100 → Red candle.",
      },
    ],
    keyRules: [
      "Green candle = price went UP during that period",
      "Red candle = price went DOWN during that period",
      "Body shows open → close · Wick shows the full high & low",
      "Long wicks show rejection — price tried to go there but was pushed back",
      "The bigger the body, the stronger the move",
    ],
  },

  // ─── Level 2: Trends ─────────────────────────────────────────────────────
  {
    levelId:  2,
    emoji:    "📈",
    title:    "Market Trends",
    subtitle: "Trade WITH the market, not against it",
    willLearn: [
      "What an uptrend looks like",
      "What a downtrend looks like",
      "What a sideways market is",
      "Why trading with the trend is safer",
    ],
    sections: [
      {
        icon: "🌊",
        title: "What is a Trend?",
        body: "A trend is the general direction the market is moving over time. Price never moves in a straight line — it zigzags up and down. But inside those zigzags, there's usually a clear overall direction. That direction is the trend.",
        highlight: "\"The trend is your friend\" — the most important rule in trading.",
        example: "Even if price dips for 3 days, if the overall direction is up, the trend is UP.",
      },
      {
        icon: "🚀",
        title: "Uptrend",
        body: "In an uptrend, price makes Higher Highs (HH) and Higher Lows (HL). Each peak is higher than the last. Each pullback holds above the previous pullback. This shows buyers are consistently stronger than sellers.",
        highlight: "Higher Highs + Higher Lows = Uptrend",
        example: "Price goes 100 → 120 → 115 → 135 → 130 → 150. That's an uptrend.",
      },
      {
        icon: "📉",
        title: "Downtrend",
        body: "In a downtrend, price makes Lower Highs (LH) and Lower Lows (LL). Each peak is lower than the last. Each bounce is weaker. This shows sellers are consistently stronger than buyers.",
        highlight: "Lower Highs + Lower Lows = Downtrend",
        example: "Price goes 150 → 130 → 135 → 110 → 120 → 90. That's a downtrend.",
      },
      {
        icon: "↔️",
        title: "Sideways (Range)",
        body: "When there's no clear uptrend or downtrend, the market moves sideways — bouncing between a price ceiling (resistance) and a price floor (support). This is called a Range or Consolidation. Avoid trading in the middle of a range.",
        highlight: "Sideways = No clear trend. Price bounces in a box.",
        example: "Price keeps hitting $100 as a ceiling and $90 as a floor — ranging.",
      },
    ],
    keyRules: [
      "BUY in uptrends · SELL in downtrends",
      "Never try to predict trend reversals as a beginner",
      "Uptrend = Higher Highs and Higher Lows",
      "Downtrend = Lower Highs and Lower Lows",
      "In a range, wait for a breakout before trading",
    ],
  },

  // ─── Level 3: Support & Resistance ───────────────────────────────────────
  {
    levelId:  3,
    emoji:    "🧱",
    title:    "Support & Resistance",
    subtitle: "The market has memory — learn to read it",
    willLearn: [
      "What support and resistance levels are",
      "Why price reacts to these levels",
      "How to identify them on a chart",
      "How to use them in your trading",
    ],
    sections: [
      {
        icon: "🏗️",
        title: "What is Support?",
        body: "Support is a price level where buyers have repeatedly stepped in to push price back up. Think of it as a FLOOR — price falls down, hits this level, and bounces back up. The more times price bounces off a level, the stronger that support is.",
        highlight: "Support = Floor. Price bounces UP from here.",
        example: "If EUR/USD hits 1.0800 three times and bounces each time, 1.0800 is strong support.",
      },
      {
        icon: "🏰",
        title: "What is Resistance?",
        body: "Resistance is a price level where sellers have repeatedly stepped in to push price back down. Think of it as a CEILING — price rises up, hits this level, and gets rejected. The more times price fails at a level, the stronger that resistance is.",
        highlight: "Resistance = Ceiling. Price bounces DOWN from here.",
        example: "If XAU/USD keeps failing to break above $2,350, that's strong resistance.",
      },
      {
        icon: "🔄",
        title: "When Levels Flip",
        body: "Here's the magic: when price BREAKS THROUGH a support level, that support becomes the new resistance. And when price breaks through resistance, it becomes the new support. Traders call this a 'flip' and it's one of the most reliable patterns in trading.",
        highlight: "Broken Support → becomes Resistance · Broken Resistance → becomes Support",
        example: "Price breaks below $1.0800 support → $1.0800 now acts as resistance on the way back up.",
      },
      {
        icon: "🎯",
        title: "How to Spot Them",
        body: "To find support and resistance levels, zoom out on your chart and look for price areas where the market reversed multiple times. Draw horizontal lines across the top of bounces (resistance) and the bottom of bounces (support). The more touches, the stronger.",
        highlight: "More touches = stronger level. 3+ touches = very reliable.",
        example: "A level touched 5 times over 6 months is far stronger than one touched twice last week.",
      },
    ],
    keyRules: [
      "Support = price bounces UP · Resistance = price bounces DOWN",
      "The more times a level is tested, the stronger it is",
      "Broken support becomes resistance — and vice versa",
      "BUY near strong support · SELL near strong resistance",
      "Never enter in the middle — wait for price to reach a key level",
    ],
  },

  // ─── Level 4: Entry Basics ────────────────────────────────────────────────
  {
    levelId:  4,
    emoji:    "🎯",
    title:    "Entry Basics",
    subtitle: "When and how to open your first trade",
    willLearn: [
      "When is the right time to enter a trade",
      "What confirmation looks like",
      "How to find high-probability setups",
      "What mistakes beginners make when entering",
    ],
    sections: [
      {
        icon: "⏱️",
        title: "Timing is Everything",
        body: "Most beginners enter trades too early — before there's confirmation. A trade setup is when the conditions look good. But you need CONFIRMATION before you actually enter. Confirmation is evidence that the market is moving in your expected direction.",
        highlight: "Wait for the candle to CLOSE — never trade on an unfinished candle.",
        example: "You think price will bounce at support. Wait for a green candle to CLOSE above support — that's confirmation.",
      },
      {
        icon: "🔍",
        title: "Confluence",
        body: "The best trades have multiple reasons to win. Confluence means several signals are all pointing the same direction at the same time. Example: price is at support AND the trend is up AND a bullish candle just formed — three reasons to BUY.",
        highlight: "More confluence = higher probability trade.",
        example: "Support zone + uptrend + bullish candle close = strong BUY confluence.",
      },
      {
        icon: "🎪",
        title: "Where to Enter",
        body: "The best entries are at key levels — support, resistance, or trend lines. Never chase price in the middle of a big move. Wait for price to come to YOU. Enter near the level, with a stop loss just beyond it. This gives you the best risk vs reward.",
        highlight: "Enter at key levels — not in the middle of a move.",
        example: "Price runs up from 1.0800 to 1.0900. Don't chase it at 1.0900 — wait for a pullback to 1.0840.",
      },
      {
        icon: "❌",
        title: "Common Entry Mistakes",
        body: "1. Entering before confirmation. 2. Chasing price after a big move. 3. Trading based on emotions, not the chart. 4. Entering every candle without a plan. 5. Ignoring the trend direction. Avoid these and you're already ahead of 80% of beginners.",
        highlight: "No plan = no trade. Simple as that.",
        example: "\"I feel like it's going up\" is not a trading plan. \"Price is at support with a bullish close\" is.",
      },
    ],
    keyRules: [
      "Always wait for candle CLOSE before entering",
      "Look for 2-3 confluent reasons before taking a trade",
      "Enter at key levels — support, resistance, or trend lines",
      "Never chase price — let price come to your level",
      "Have a plan for both winning AND losing before you enter",
    ],
  },

  // ─── Level 5: Risk Management ─────────────────────────────────────────────
  {
    levelId:  5,
    emoji:    "🛡️",
    title:    "Risk Management",
    subtitle: "Protect your capital — this is the most important level",
    willLearn: [
      "What a Stop Loss is and why you MUST use one",
      "What Take Profit is and how to set it",
      "What Risk-Reward Ratio means",
      "How to size your position correctly",
    ],
    sections: [
      {
        icon: "🛑",
        title: "Stop Loss — Your Lifeline",
        body: "A Stop Loss (SL) is an automatic exit order that closes your trade if price moves against you by a set amount. It limits how much money you can lose on a single trade. NEVER trade without a stop loss — this is the #1 rule of professional trading.",
        highlight: "Stop Loss = The maximum you're willing to lose on this trade.",
        example: "You BUY at $2,300. Stop Loss at $2,280. If price drops to $2,280, trade closes automatically. You lost $20 — not your entire account.",
      },
      {
        icon: "✅",
        title: "Take Profit — Lock In Gains",
        body: "A Take Profit (TP) is an automatic exit order that closes your trade when price reaches your target. It locks in your profit without you needing to watch the screen. Set your TP at the next key level — resistance for buys, support for sells.",
        highlight: "Take Profit = Where you plan to exit with profit.",
        example: "You BUY at $2,300. Take Profit at $2,340. When price hits $2,340, trade closes. Profit: $40 per ounce.",
      },
      {
        icon: "⚖️",
        title: "Risk-Reward Ratio",
        body: "Risk-Reward (R:R) compares how much you risk vs. how much you aim to win. A 1:2 ratio means for every $1 you risk, you're trying to make $2. Professionals aim for at least 1:2. This means even if you lose half your trades, you still make money overall.",
        highlight: "Always aim for at least 1:2 Risk-to-Reward.",
        example: "SL = 20 pips, TP = 40 pips → R:R = 1:2. You only need to win 35% of trades to be profitable.",
      },
      {
        icon: "📐",
        title: "Position Sizing",
        body: "Position size = how large your trade is. A bigger trade = bigger profits AND bigger losses. As a rule, never risk more than 1-2% of your total account on a single trade. If you have $1,000, risk only $10-$20 per trade. This protects you from blowing your account.",
        highlight: "Never risk more than 1-2% of your account per trade.",
        example: "$10,000 account → maximum risk per trade = $100-$200.",
      },
    ],
    keyRules: [
      "ALWAYS set a Stop Loss — no exceptions, ever",
      "Minimum Risk-Reward of 1:2 — aim for 1:3 or better",
      "Never risk more than 1-2% of your account per trade",
      "Set Take Profit at the next key level of support or resistance",
      "The goal is to survive long enough to get good — protect your capital first",
    ],
  },
];
