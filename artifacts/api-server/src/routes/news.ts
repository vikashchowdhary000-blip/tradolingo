import { Router, type IRouter } from "express";

const router: IRouter = Router();

// ─── Pair keyword maps ───────────────────────────────────────────────────────
const PAIR_KEYWORDS: Record<string, string[]> = {
  XAUUSD: ["gold", "xau", "precious metal", "bullion", "commodity", "safe haven", "inflation"],
  EURUSD: ["eur", "euro", "ecb", "european", "eurozone", "lagarde", "germany", "france"],
  GBPUSD: ["gbp", "pound", "sterling", "boe", "bank of england", "british", "uk", "bailey"],
  USDJPY: ["jpy", "yen", "boj", "bank of japan", "japan", "japanese", "ueda"],
  BTCUSD: ["bitcoin", "btc", "crypto", "cryptocurrency", "digital asset", "blockchain"],
};
const USD_KEYWORDS = ["usd", "dollar", "fed", "federal reserve", "fomc", "cpi", "nfp", "interest rate", "powell", "inflation", "gdp"];

interface NewsItem {
  title:       string;
  description: string;
  link:        string;
  pubDate:     string;
  source:      string;
  relevance:   number;
}

// ─── Simple RSS parser (no external deps) ───────────────────────────────────
function stripCdata(s: string): string {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}
function extractTag(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (!m) return "";
  return stripCdata(m[1]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function fetchRSS(url: string, source: string): Promise<NewsItem[]> {
  const resp = await fetch(url, {
    headers: { "User-Agent": "TradeTrainer/1.0" },
    signal:  AbortSignal.timeout(6000),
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
      description: extractTag(raw, "description").slice(0, 220),
      link:        extractTag(raw, "link") || extractTag(raw, "guid"),
      pubDate:     extractTag(raw, "pubDate"),
      source,
      relevance:   0,
    });
  }
  return items;
}

// ─── GET /api/news?pair=XAUUSD ───────────────────────────────────────────────
router.get("/news", async (req, res) => {
  const raw  = (req.query.pair as string ?? "XAUUSD").toUpperCase().replace("/", "").replace(":", "");
  const pair = raw in PAIR_KEYWORDS ? raw : "XAUUSD";

  const pairKws = PAIR_KEYWORDS[pair]!;
  const allKws  = [...pairKws, ...USD_KEYWORDS];

  const sources = [
    fetchRSS("https://www.forexlive.com/feed/news",                      "ForexLive"),
    fetchRSS("https://feeds.bbci.co.uk/news/business/rss.xml",           "BBC Business"),
    fetchRSS("https://feeds.content.dowjones.io/public/rss/mw_realtimeheadlines", "MarketWatch"),
    fetchRSS("https://www.dailyfx.com/feeds/all",                        "DailyFX"),
  ];

  const settled = await Promise.allSettled(sources);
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

  // Sort: higher relevance first, then by recency (we don't parse date, so stable sort)
  all.sort((a, b) => b.relevance - a.relevance);

  // Deduplicate by title prefix
  const seen = new Set<string>();
  const deduped = all.filter(item => {
    const key = item.title.slice(0, 50).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  res.json({ pair, items: deduped.slice(0, 20) });
});

export default router;
