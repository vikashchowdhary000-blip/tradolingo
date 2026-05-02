export interface LessonSection {
  icon:       string;
  title:      string;
  body:       string;
  highlight?: string;
  example?:   string;
}

export interface LessonData {
  levelId:     number;
  emoji:       string;
  title:       string;
  subtitle:    string;
  xpReward:    number;
  coachQuote:  string;
  coachAuthor: string;
  willLearn:   string[];
  sections:    LessonSection[];
  keyRules:    string[];
}

export const LESSONS: LessonData[] = [

  // ─── Level 0: What is Forex ──────────────────────────────────────────────────
  {
    levelId:     0,
    emoji:       "🌍",
    title:       "What is Forex?",
    subtitle:    "Understand the world's biggest market",
    xpReward:    100,
    coachQuote:  "Every professional trader started exactly where you are right now. Master the basics completely — they never become irrelevant, no matter how advanced you get.",
    coachAuthor: "Start Where Everyone Starts",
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

  // ─── Level 1: Candlestick Basics ─────────────────────────────────────────────
  {
    levelId:     1,
    emoji:       "🕯️",
    title:       "Reading Candles",
    subtitle:    "The language of price movement",
    xpReward:    100,
    coachQuote:  "Candles don't lie. They show you exactly what happened between buyers and sellers in that period. Learn to read them and the market speaks to you directly.",
    coachAuthor: "Reading the Language of Price",
    willLearn: [
      "What a candlestick is",
      "The difference between the body and wick",
      "How to spot a bullish vs bearish candle",
      "What the candle is actually telling you",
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

  // ─── Level 2: Trend Basics ───────────────────────────────────────────────────
  {
    levelId:     2,
    emoji:       "📈",
    title:       "Market Trends",
    subtitle:    "Trade WITH the market, not against it",
    xpReward:    120,
    coachQuote:  "The beginner who only trades with the trend will outperform the expert who fights it. Trend direction is always your first question — before anything else.",
    coachAuthor: "Trading With the Flow",
    willLearn: [
      "What an uptrend looks like",
      "What a downtrend looks like",
      "What a sideways market is",
      "Why trading with the trend is always safer",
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

  // ─── Level 3: Support & Resistance ───────────────────────────────────────────
  {
    levelId:     3,
    emoji:       "🧱",
    title:       "Support & Resistance",
    subtitle:    "The market has memory — learn to read it",
    xpReward:    130,
    coachQuote:  "Price has memory. The levels where big players made decisions before — they'll defend those decisions again. Mark your levels, be patient, and let price come to you.",
    coachAuthor: "The Market Never Forgets",
    willLearn: [
      "What support and resistance levels are",
      "Why price reacts to these levels repeatedly",
      "How to identify them on a chart",
      "How to use them to find entries and exits",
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

  // ─── Level 4: Entry Basics ───────────────────────────────────────────────────
  {
    levelId:     4,
    emoji:       "🎯",
    title:       "Entry Basics",
    subtitle:    "When and how to open your first trade",
    xpReward:    130,
    coachQuote:  "Where you enter determines how much you have to risk. A great entry makes risk management easy. A poor entry makes it almost impossible.",
    coachAuthor: "Precision Is Everything",
    willLearn: [
      "When is the right time to enter a trade",
      "What confirmation looks like",
      "How to find high-probability setups",
      "The mistakes beginners make when entering",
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

  // ─── Level 5: Risk Management ────────────────────────────────────────────────
  {
    levelId:     5,
    emoji:       "🛡️",
    title:       "Risk Management",
    subtitle:    "Protect your capital — this is the most important level",
    xpReward:    150,
    coachQuote:  "The traders who last years — not months — all share one quality: they protect their capital above everything else. A small loss is a lesson. A big loss is a disaster.",
    coachAuthor: "Survive to Thrive",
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

  // ─── Level 6: Currency Pairs ─────────────────────────────────────────────────
  {
    levelId:     6,
    emoji:       "💱",
    title:       "Currency Pairs",
    subtitle:    "Know your battlefield before you trade",
    xpReward:    150,
    coachQuote:  "Different pairs have different personalities. EUR/USD is steady and reliable. GBP is emotional and volatile. JPY reacts to global risk. Know your pair's character before you trade it.",
    coachAuthor: "Know Your Battlefield",
    willLearn: [
      "What the base and quote currencies mean",
      "The difference between majors, minors, and exotics",
      "Which pairs have the tightest spreads",
      "How to read a currency pair quote",
    ],
    sections: [
      {
        icon: "📋",
        title: "Base and Quote Currency",
        body: "Every pair has two currencies. The BASE is first — it's what you're buying or selling. The QUOTE is second — it's the pricing currency. EUR/USD: EUR is base, USD is quote. The price tells you how much quote you get for 1 unit of base.",
        highlight: "First = Base. Second = Quote. Price = cost of 1 base in quote.",
        example: "EUR/USD = 1.0850 → 1 Euro costs 1.0850 US Dollars.",
      },
      {
        icon: "⭐",
        title: "Major Pairs",
        body: "Major pairs all include the US Dollar paired with one of the world's top currencies (EUR, GBP, JPY, CHF, CAD, AUD, NZD). They have the highest volume, tightest spreads, and most stable price action. Best for beginners.",
        highlight: "Majors = USD + top currency. Best liquidity, lowest spreads.",
        example: "EUR/USD, GBP/USD, USD/JPY, AUD/USD — all major pairs.",
      },
      {
        icon: "🔀",
        title: "Cross Pairs (Minors)",
        body: "Cross pairs (minors) don't include the USD. Examples: EUR/GBP, GBP/JPY, EUR/JPY. They tend to have slightly wider spreads than majors and can be more volatile. Some traders love them for their bigger moves.",
        highlight: "No USD in the pair = Cross pair. More volatile, wider spreads.",
        example: "GBP/JPY is called the 'Dragon' — it can move 100-200 pips in a day.",
      },
      {
        icon: "🌶️",
        title: "Exotic Pairs",
        body: "Exotic pairs mix a major currency with an emerging market currency — USD/TRY, EUR/ZAR, USD/MXN. They often have very wide spreads, low liquidity, and sharp sudden moves. Avoid them as a beginner.",
        highlight: "Exotics = exciting but expensive and risky. Start with majors.",
        example: "USD/TRY can have spreads of 30-100+ pips versus 1-2 pips for EUR/USD.",
      },
    ],
    keyRules: [
      "Start with major pairs — lowest spreads and most predictable behavior",
      "EUR/USD is the world's most liquid pair — ideal for beginners",
      "Base currency is first, quote is second — price = 1 base in quote",
      "Avoid exotics until you have at least 6 months of experience",
      "Know the spread before entering — it's your immediate cost",
    ],
  },

  // ─── Level 7: Moving Averages ────────────────────────────────────────────────
  {
    levelId:     7,
    emoji:       "〰️",
    title:       "Moving Averages",
    subtitle:    "Smooth out the noise, find the trend",
    xpReward:    150,
    coachQuote:  "An indicator doesn't predict the future — it organizes the past. Use moving averages to understand what HAS happened and confirm your bias. Never let them replace your judgment.",
    coachAuthor: "Tools, Not Predictions",
    willLearn: [
      "What a Moving Average is and how it works",
      "The difference between SMA and EMA",
      "How the Golden Cross and Death Cross work",
      "How professionals use the 200 MA",
    ],
    sections: [
      {
        icon: "📊",
        title: "What is a Moving Average?",
        body: "A Moving Average (MA) calculates the average closing price over N periods and draws it as a line on your chart. It smooths out the noise of individual candles to reveal the underlying trend direction. The longer the period, the smoother — but slower to react.",
        highlight: "MA = trend filter. It removes noise and shows direction.",
        example: "20 MA = average of last 20 closing prices. When price is above it — bullish bias.",
      },
      {
        icon: "⚡",
        title: "SMA vs EMA",
        body: "Simple Moving Average (SMA) = weights all periods equally. Exponential Moving Average (EMA) = gives more weight to recent prices, so it reacts faster. EMA is better for active trading. SMA is better for identifying long-term trends.",
        highlight: "EMA = faster, more reactive. SMA = smoother, slower.",
        example: "A 50 EMA will hug price tighter and respond faster to a reversal than a 50 SMA.",
      },
      {
        icon: "✨",
        title: "Golden Cross",
        body: "A Golden Cross happens when the fast MA (50-period) crosses ABOVE the slow MA (200-period). This signals a shift to long-term bullish momentum. Many institutional traders and algorithms react to this signal — it becomes self-fulfilling.",
        highlight: "50 MA above 200 MA = Golden Cross = long-term bullish signal.",
        example: "S&P 500 golden cross in early 2023 signaled a major bull run that followed.",
      },
      {
        icon: "💀",
        title: "Death Cross",
        body: "A Death Cross happens when the fast MA (50-period) crosses BELOW the slow MA (200-period). This signals a shift to long-term bearish momentum — the opposite of the Golden Cross. Often triggers institutional selling.",
        highlight: "50 MA below 200 MA = Death Cross = long-term bearish signal.",
        example: "Bitcoin's Death Cross in 2022 preceded the crypto market's extended decline.",
      },
    ],
    keyRules: [
      "Price above MA = bullish bias · Price below MA = bearish bias",
      "Golden Cross (50 above 200) = long-term bull signal",
      "Death Cross (50 below 200) = long-term bear signal",
      "MAs confirm trends — they do NOT predict reversals",
      "Use the 200 MA as the big-picture direction filter",
    ],
  },

  // ─── Level 8: Chart Patterns ─────────────────────────────────────────────────
  {
    levelId:     8,
    emoji:       "🔷",
    title:       "Chart Patterns",
    subtitle:    "Human psychology leaves the same footprints every time",
    xpReward:    175,
    coachQuote:  "Patterns exist because human psychology repeats. Fear, greed, and indecision always leave the same marks on a chart. Learn to recognize those marks and you see the crowd's emotion directly.",
    coachAuthor: "History Always Rhymes",
    willLearn: [
      "What a Double Top and Double Bottom are",
      "How to recognize a Hammer and Shooting Star",
      "What a Flag pattern signals",
      "What the Head and Shoulders pattern means",
    ],
    sections: [
      {
        icon: "🔠",
        title: "Double Top & Double Bottom",
        body: "A Double Top (M-shape) forms when price hits the same resistance twice and fails — sellers won both battles. A bearish reversal follows the neckline break. A Double Bottom (W-shape) is the opposite — price bounces twice from the same support, signaling a bullish reversal.",
        highlight: "Double Top = M = bearish reversal. Double Bottom = W = bullish reversal.",
        example: "EUR/USD hits 1.1000 twice and reverses both times — Double Top. Expect a drop.",
      },
      {
        icon: "🔨",
        title: "Hammer & Shooting Star",
        body: "A Hammer candle has a small body and a long LOWER wick — sellers tried to push price down but buyers hammered it back up. Bullish reversal. A Shooting Star is the opposite — small body, long UPPER wick — buyers tried to push higher but sellers rejected them hard. Bearish reversal.",
        highlight: "Hammer = buyers won at lows (bullish). Shooting Star = sellers won at highs (bearish).",
        example: "After a downtrend, a hammer at support = strong buy signal.",
      },
      {
        icon: "🚩",
        title: "Flag Pattern",
        body: "A flag is a brief, tight consolidation AGAINST the trend direction following a sharp move. It looks like a flag on a pole. After consolidating, price almost always breaks in the same direction as the original strong move — continuation pattern.",
        highlight: "Flag = rest before the next leg. Trade the breakout direction.",
        example: "Price surges up 80 pips (the pole), then consolidates with small bearish candles for a few periods (the flag). Then breaks up again.",
      },
      {
        icon: "🏔️",
        title: "Head and Shoulders",
        body: "Head & Shoulders is one of the most reliable reversal patterns: three peaks where the middle (head) is highest and the two outer (shoulders) are equal height. Drawing a line connecting the two troughs = the neckline. A close below the neckline confirms bearish reversal.",
        highlight: "Left shoulder, higher head, right shoulder = H&S. Break neckline = SELL.",
        example: "GBP/USD peaks at 1.28, pulls back, peaks higher at 1.30 (head), pulls back, peaks again at 1.28 (right shoulder). Break of 1.26 neckline = SELL.",
      },
    ],
    keyRules: [
      "Double Top (M) = bearish reversal signal at resistance",
      "Double Bottom (W) = bullish reversal signal at support",
      "Hammer = bullish reversal at lows · Shooting Star = bearish reversal at highs",
      "Flags are continuation patterns — trade with the prior trend",
      "Head & Shoulders neckline break = major reversal confirmation",
    ],
  },

  // ─── Level 9: Market Sessions ────────────────────────────────────────────────
  {
    levelId:     9,
    emoji:       "🌍",
    title:       "Market Sessions",
    subtitle:    "Be in the right market at the right time",
    xpReward:    175,
    coachQuote:  "The best traders aren't the busiest. They trade during the sessions where their pairs are alive with volume — then they step back. Timing your activity is as important as timing your entry.",
    coachAuthor: "Right Time, Right Market",
    willLearn: [
      "The four main trading sessions and their hours",
      "Why London and New York are the most powerful sessions",
      "Which pairs to trade in each session",
      "What gaps are and why weekend risk matters",
    ],
    sections: [
      {
        icon: "🕐",
        title: "The Four Sessions",
        body: "Forex runs 24/5 across four main sessions: Sydney (10pm–7am UTC), Tokyo/Asian (midnight–9am UTC), London (8am–5pm UTC), New York (1pm–10pm UTC). Each session has different pairs that are most active. The key is knowing which session is open when you trade.",
        highlight: "Forex never stops — it follows the sun around the world.",
        example: "Sydney opens Sunday evening (for you), then Tokyo, then London, then NY — one after another.",
      },
      {
        icon: "🏙️",
        title: "London Session — The Powerhouse",
        body: "London is the world's largest forex trading hub — handling around 34% of all daily forex volume. The biggest bank traders execute the largest orders here. This creates strong, sustained moves. EUR/USD, GBP/USD, and EUR/GBP are most active.",
        highlight: "London = biggest session. Best volatility. Best for EUR/USD and GBP pairs.",
        example: "London open (8am UTC) often triggers strong directional moves that set the tone for the whole day.",
      },
      {
        icon: "🗽",
        title: "London–New York Overlap",
        body: "The overlap of London and New York sessions (1pm–5pm UTC) is the highest-volume, highest-volatility window of the entire day. Both major financial centers are open simultaneously. Spreads tighten to their minimum, and trends move with the most conviction.",
        highlight: "London–NY overlap = peak volatility. Best time for most major pairs.",
        example: "US economic data (NFP, CPI) releases at 8:30am EST = right in this overlap window. Huge moves guaranteed.",
      },
      {
        icon: "⚠️",
        title: "Weekend Gaps and Risk",
        body: "The forex market closes Friday evening and reopens Sunday evening (Sydney). Any news over the weekend can cause price to 'gap' — open significantly above or below Friday's close. This is uncontrolled risk. Professionals avoid holding trades over the weekend.",
        highlight: "Never hold trades over the weekend if you want controlled risk.",
        example: "You hold EUR/USD long over the weekend. Surprise negative EU news breaks Saturday. Market gaps down 80 pips on Sunday open — your SL couldn't protect you at the right level.",
      },
    ],
    keyRules: [
      "London session = most volume, best for EUR/GBP pairs",
      "London–NY overlap (1pm–5pm UTC) = peak opportunity window",
      "Asian session = good for JPY, AUD, NZD pairs",
      "Avoid holding trades over the weekend — gap risk is real",
      "Trade during your pair's most active session for best execution",
    ],
  },

  // ─── Level 10: Trading Psychology ───────────────────────────────────────────
  {
    levelId:     10,
    emoji:       "🧠",
    title:       "Trading Psychology",
    subtitle:    "The mental edge that separates winners from losers",
    xpReward:    200,
    coachQuote:  "You can have the perfect strategy and still fail if your mindset is wrong. The market punishes impatience, greed, and fear without mercy. Master yourself first — the market rewards it.",
    coachAuthor: "The Mental Edge",
    willLearn: [
      "What FOMO is and why it destroys traders",
      "How revenge trading wipes accounts",
      "Why overtrading kills your edge",
      "How a trading plan protects you from yourself",
    ],
    sections: [
      {
        icon: "😨",
        title: "FOMO — Fear Of Missing Out",
        body: "FOMO causes traders to enter trades impulsively — usually after the move has already happened. You see price shooting up and panic-buy at the top. You've now entered with no plan, no defined risk, and at the worst possible price. FOMO is one of the fastest ways to blow an account.",
        highlight: "There's always another trade. Missing one is FREE. Chasing one costs you.",
        example: "Price rockets 100 pips up. FOMO makes you buy the top. Price reverses and you're immediately -50 pips with no clear stop level.",
      },
      {
        icon: "😡",
        title: "Revenge Trading",
        body: "Revenge trading = going back in immediately after a loss to 'win it back.' Your judgment is clouded by emotion. You increase your size to recover faster. You abandon your rules. This almost always results in a second — larger — loss.",
        highlight: "After a loss: close the screen. Walk away. Return when calm.",
        example: "You lose $200 on a trade. Angry, you open a $600 trade immediately. That loses too. You now need a 40% gain just to break even.",
      },
      {
        icon: "🤯",
        title: "Overtrading — Quality vs Quantity",
        body: "Overtrading means taking too many trades outside your strategy rules. Usually driven by boredom, FOMO, or the desire to 'make something happen.' Each extra trade adds spread cost, increases risk, and waters down your edge. 2 excellent trades a day beats 20 mediocre ones.",
        highlight: "Less is more. Every trade you skip that doesn't meet your criteria is a win.",
        example: "Your setup requires trend + support + confirmation. You only get 2 setups today. But boredom pushed you to take 6 more. The 2 setups hit TP. The 6 random ones? Four were losers.",
      },
      {
        icon: "📋",
        title: "The Trading Plan",
        body: "A trading plan pre-defines every rule: which pairs, which session, what setup, entry trigger, stop loss, take profit, max risk per trade. When you have a plan, emotion has nothing to control — the rules take over. Without a plan, every trade is an emotional decision.",
        highlight: "Plan your trade. Trade your plan. Deviate and you're gambling.",
        example: "Plan says: 'Only trade EUR/USD during London session at key S/R levels with a bullish close.' Stick to it. Your plan has your back when emotions push you toward bad trades.",
      },
    ],
    keyRules: [
      "FOMO trades almost always enter at the worst possible price — skip them",
      "After a loss: close the screen, walk away, return calm",
      "2-3 high-quality trades > 10 random low-quality trades",
      "Write your trading plan and follow it — every rule, every time",
      "Accepting a loss correctly is a WIN for your discipline",
    ],
  },
];
