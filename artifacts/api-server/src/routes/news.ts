import { Router, type IRouter } from "express";

const router: IRouter = Router();

// ─── Pair keyword maps ────────────────────────────────────────────────────────
const PAIR_KEYWORDS: Record<string, string[]> = {
  XAUUSD:  ["gold", "xau", "precious metal", "bullion", "commodity", "safe haven", "inflation", "ounce"],
  EURUSD:  ["eur", "euro", "ecb", "european", "eurozone", "lagarde", "germany", "france", "eu economy"],
  GBPUSD:  ["gbp", "pound", "sterling", "boe", "bank of england", "british", "uk", "bailey", "uk economy"],
  USDJPY:  ["jpy", "yen", "boj", "bank of japan", "japan", "japanese", "ueda", "yen carry"],
  BTCUSD:  ["bitcoin", "btc", "crypto", "cryptocurrency", "digital asset", "blockchain", "defi"],
  AUDUSD:  ["aud", "australian dollar", "rba", "reserve bank australia", "australia", "iron ore"],
  GLOBAL:  [
    "war", "conflict", "geopolitical", "sanctions", "nato", "military", "tension",
    "tariff", "trade war", "embargo", "crisis", "election", "recession", "collapse",
    "federal reserve", "central bank", "rate hike", "rate cut", "fomc", "ecb meeting",
    "powell", "yellen", "imf", "world bank", "gdp", "cpi", "nfp", "inflation",
    "oil", "energy", "opec", "brent", "wti", "commodity",
  ],
};

const USD_KEYWORDS = [
  "usd", "dollar", "fed", "federal reserve", "fomc", "cpi", "nfp",
  "interest rate", "powell", "inflation", "gdp", "treasury",
];

interface NewsItem {
  title:       string;
  description: string;
  link:        string;
  pubDate:     string;
  source:      string;
  relevance:   number;
  tag?:        string;
}

// ─── Simple RSS parser ───────────────────────────────────────────────────────
function stripCdata(s: string): string {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}
function extractTag(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (!m) return "";
  return stripCdata(m[1]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function fetchRSS(url: string, source: string, tag?: string): Promise<NewsItem[]> {
  try {
    const resp = await fetch(url, {
      headers: { "User-Agent": "TradeTrainer/1.0 (Educational)" },
      signal:  AbortSignal.timeout(7000),
    });
    if (!resp.ok) return [];
    const xml   = await resp.text();
    const items: NewsItem[] = [];
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const raw = m[1];
      const title = extractTag(raw, "title");
      if (!title) continue;
      items.push({
        title,
        description: extractTag(raw, "description").slice(0, 240),
        link:        extractTag(raw, "link") || extractTag(raw, "guid"),
        pubDate:     extractTag(raw, "pubDate"),
        source,
        relevance:   0,
        tag,
      });
    }
    return items;
  } catch {
    return [];
  }
}

// ─── GET /api/news?pair=XAUUSD ───────────────────────────────────────────────
router.get("/news", async (req, res) => {
  const raw  = (req.query.pair as string ?? "XAUUSD").toUpperCase().replace("/", "").replace(":", "");
  const pair = raw in PAIR_KEYWORDS ? raw : "XAUUSD";

  const pairKws = PAIR_KEYWORDS[pair]!;
  const allKws  = pair === "GLOBAL" ? pairKws : [...pairKws, ...USD_KEYWORDS];

  // Fetch from all sources in parallel
  const settled = await Promise.allSettled([
    fetchRSS("https://www.forexlive.com/feed/news",                                 "ForexLive",   "forex"),
    fetchRSS("https://www.dailyfx.com/feeds/all",                                   "DailyFX",     "forex"),
    fetchRSS("https://feeds.bbci.co.uk/news/business/rss.xml",                     "BBC Business","business"),
    fetchRSS("https://feeds.content.dowjones.io/public/rss/mw_realtimeheadlines",  "MarketWatch", "markets"),
    fetchRSS("https://feeds.reuters.com/reuters/businessNews",                      "Reuters",     "geopolitical"),
    fetchRSS("https://feeds.reuters.com/reuters/worldNews",                         "Reuters World","geopolitical"),
    fetchRSS("https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664", "CNBC", "markets"),
  ]);

  let all: NewsItem[] = [];
  for (const s of settled) {
    if (s.status === "fulfilled") all.push(...s.value);
  }

  // Score relevance
  all = all.map(item => {
    const text = `${item.title} ${item.description}`.toLowerCase();
    const hits  = allKws.filter(k => text.includes(k)).length;
    return { ...item, relevance: hits };
  });

  // For GLOBAL: only show items with at least 1 hit
  if (pair === "GLOBAL") {
    all = all.filter(i => i.relevance >= 1);
  }

  // Sort: relevance first, then by tag priority
  all.sort((a, b) => {
    if (b.relevance !== a.relevance) return b.relevance - a.relevance;
    // forex sources first for currency pairs
    if (pair !== "GLOBAL") {
      if (a.tag === "forex" && b.tag !== "forex") return -1;
      if (b.tag === "forex" && a.tag !== "forex") return 1;
    }
    return 0;
  });

  // Deduplicate by title prefix
  const seen = new Set<string>();
  const deduped = all.filter(item => {
    const key = item.title.slice(0, 60).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  res.json({ pair, items: deduped.slice(0, 25) });
});

export default router;
