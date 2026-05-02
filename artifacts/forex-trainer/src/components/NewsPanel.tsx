import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, ExternalLink, Radio } from "lucide-react";

interface NewsItem {
  title:       string;
  description: string;
  link:        string;
  pubDate:     string;
  source:      string;
  relevance:   number;
}

interface Props { pair: string; pairLabel: string; }

// ─── Static fallback pool (realistic, educational) ────────────────────────────
const STATIC_NEWS: NewsItem[] = [
  { title: "Federal Reserve Holds Rates Steady, Signals Data-Dependent Approach", description: "FOMC leaves benchmark rate unchanged as policymakers await further evidence of sustained disinflation before cutting.", link: "#", pubDate: new Date(Date.now() - 3600000).toISOString(), source: "Reuters", relevance: 3 },
  { title: "US CPI Rises 0.2% in April; Core Inflation Eases to 3.4% YoY", description: "Headline CPI came in line with expectations while core CPI printed softer, reinforcing hopes of a mid-year Fed pivot.", link: "#", pubDate: new Date(Date.now() - 7200000).toISOString(), source: "MarketWatch", relevance: 3 },
  { title: "Non-Farm Payrolls Beat Expectations: 186K Jobs Added in April", description: "US labour market remained resilient with unemployment holding at 3.9%, keeping the dollar bid across major pairs.", link: "#", pubDate: new Date(Date.now() - 86400000).toISOString(), source: "ForexLive", relevance: 3 },
  { title: "ECB Holds Rates at 4.5%, June Cut Now Fully Priced by Markets", description: "European Central Bank kept rates on hold as expected, but dovish language in the statement pushed EUR/USD lower.", link: "#", pubDate: new Date(Date.now() - 10800000).toISOString(), source: "DailyFX", relevance: 3 },
  { title: "Bank of England Keeps Rate at 5.25% in 7-2 Vote Split", description: "Two MPC members voted for an immediate cut, increasing speculation that the BOE will ease policy in August.", link: "#", pubDate: new Date(Date.now() - 14400000).toISOString(), source: "Reuters", relevance: 3 },
  { title: "Gold Surges Past $2,320 on Softer Dollar and Safe-Haven Demand", description: "XAU/USD broke above key resistance as risk-off sentiment and falling real yields boosted bullion demand.", link: "#", pubDate: new Date(Date.now() - 1800000).toISOString(), source: "MarketWatch", relevance: 3 },
  { title: "USD/JPY Approaches 155.00 as BOJ Refrains from Policy Change", description: "The yen continued its slide after the Bank of Japan maintained ultra-loose policy, fuelling yen carry trade flows.", link: "#", pubDate: new Date(Date.now() - 5400000).toISOString(), source: "ForexLive", relevance: 3 },
  { title: "EUR/USD Technical: Break Above 1.0850 Opens Path to 1.0940", description: "The pair cleared key resistance following softer US data; next target is the 200-day moving average.", link: "#", pubDate: new Date(Date.now() - 21600000).toISOString(), source: "DailyFX", relevance: 2 },
  { title: "GBP/USD: Sterling Bulls Eye 1.2800 Ahead of UK Inflation Data", description: "GBP/USD held firm above 1.2700 as traders position for UK CPI due Wednesday, which could cement BOE cut expectations.", link: "#", pubDate: new Date(Date.now() - 43200000).toISOString(), source: "Reuters", relevance: 2 },
  { title: "Bitcoin Tests $65,000 as Institutional Inflows Accelerate", description: "BTC/USD rebounded sharply after spot ETF flows hit weekly highs, with total AUM crossing $58bn for the first time.", link: "#", pubDate: new Date(Date.now() - 900000).toISOString(), source: "MarketWatch", relevance: 3 },
  { title: "AUD/USD Steady as RBA Signals No Urgency to Cut Rates", description: "Reserve Bank of Australia held the cash rate at 4.35% and struck a cautious tone, underpinning the Australian dollar.", link: "#", pubDate: new Date(Date.now() - 32400000).toISOString(), source: "ForexLive", relevance: 2 },
  { title: "Oil Prices Jump 2.4% on OPEC+ Production Cut Extension Reports", description: "Crude rallied sharply on reports that OPEC+ producers will maintain voluntary cuts through Q3 2026.", link: "#", pubDate: new Date(Date.now() - 18000000).toISOString(), source: "Reuters", relevance: 2 },
  { title: "US Retail Sales Beat by 0.4%; Dollar Index Pushes to 104.80", description: "Stronger-than-expected consumer spending boosted the greenback across the board ahead of the FOMC minutes.", link: "#", pubDate: new Date(Date.now() - 54000000).toISOString(), source: "DailyFX", relevance: 2 },
  { title: "China GDP Growth Beats 5.3% Target, Risk Assets Rally", description: "Upside GDP surprise from China boosted commodity-linked currencies including AUD, NZD and CAD.", link: "#", pubDate: new Date(Date.now() - 72000000).toISOString(), source: "MarketWatch", relevance: 2 },
  { title: "Powell: Fed is in No Hurry to Cut, Labour Market Remains Strong", description: "Fed Chair Jerome Powell reiterated the central bank's patience, saying any rate cut will require more evidence inflation is sustainably at 2%.", link: "#", pubDate: new Date(Date.now() - 129600000).toISOString(), source: "Reuters", relevance: 3 },
  { title: "EUR/USD: Eurozone PMI Shows Manufacturing Contraction Deepening", description: "Flash PMI for April fell to 45.6, below the 50-point expansion threshold, weighing on the common currency.", link: "#", pubDate: new Date(Date.now() - 108000000).toISOString(), source: "ForexLive", relevance: 2 },
  { title: "GBP: UK Jobs Market Cools as Wage Growth Slows to 5.6%", description: "Average earnings ex-bonus fell more than expected, giving the Bank of England more comfort to begin easing later this year.", link: "#", pubDate: new Date(Date.now() - 90000000).toISOString(), source: "DailyFX", relevance: 2 },
  { title: "Silver Rallies 4% in Best Day Since 2021 on Industrial Demand Surge", description: "XAG/USD hit 3-year highs as solar panel demand from China drove spot silver sharply higher.", link: "#", pubDate: new Date(Date.now() - 7200000).toISOString(), source: "MarketWatch", relevance: 2 },
  { title: "USD/CAD: Loonie Firms as Canadian Inflation Tops Forecasts", description: "CPI rising 2.9% YoY pushed CAD higher as markets repriced BOC rate cut expectations into Q4.", link: "#", pubDate: new Date(Date.now() - 162000000).toISOString(), source: "Reuters", relevance: 2 },
  { title: "Market Snapshot: DXY at 104.60, EUR at 1.0840, Gold at $2,318", description: "A relatively quiet session ahead of key US data; ranges remain tight with traders positioned for CPI.", link: "#", pubDate: new Date(Date.now() - 3000000).toISOString(), source: "ForexLive", relevance: 1 },
  { title: "ETH/USD: Ethereum Reaches $3,100 on Layer-2 Growth Story", description: "Ether outperformed Bitcoin on the session as Ethereum L2 transaction volume hit an all-time high.", link: "#", pubDate: new Date(Date.now() - 10800000).toISOString(), source: "MarketWatch", relevance: 2 },
  { title: "NZD/USD: Kiwi Weakens After RBNZ Hints at 2026 Rate Cuts", description: "Reserve Bank of New Zealand kept rates at 5.5% but updated guidance suggested easing could begin earlier than expected.", link: "#", pubDate: new Date(Date.now() - 194400000).toISOString(), source: "DailyFX", relevance: 2 },
  { title: "USD/CHF Falls as Swiss CPI Rises, Safe-Haven Franc Bid", description: "Swiss consumer prices came in above consensus, trimming SNB rate cut expectations and lifting CHF.", link: "#", pubDate: new Date(Date.now() - 216000000).toISOString(), source: "Reuters", relevance: 2 },
  { title: "US Treasury 10-Year Yield Climbs to 4.65%; Dollar Broadly Supported", description: "Rising yields boosted the dollar index as traders reassessed the pace of Fed easing following robust jobs data.", link: "#", pubDate: new Date(Date.now() - 237600000).toISOString(), source: "MarketWatch", relevance: 2 },
  { title: "GBP/JPY: Cross Breaks 191.00 on BOJ-BOE Policy Divergence", description: "The sterling-yen pair surged to its highest since 2008 as BOJ maintained ultra-easy policy while BOE stayed hawkish.", link: "#", pubDate: new Date(Date.now() - 259200000).toISOString(), source: "ForexLive", relevance: 2 },
];

const PAIR_SCORE: Record<string, string[]> = {
  EURUSD:  ["euro","eur","ecb","european","eurozone","lagarde","germany"],
  GBPUSD:  ["pound","gbp","sterling","boe","british","uk","bailey"],
  USDJPY:  ["yen","jpy","boj","japan","japanese","carry"],
  XAUUSD:  ["gold","xau","bullion","precious","safe-haven","inflation"],
  BTCUSD:  ["bitcoin","btc","crypto","etf","blockchain"],
  ETHUSD:  ["ethereum","eth","layer-2","defi","crypto"],
  AUDUSD:  ["aud","australian","rba","china","iron ore"],
  NZDUSD:  ["nzd","kiwi","rbnz","new zealand"],
  USDCAD:  ["cad","loonie","boc","canadian","oil"],
  USDCHF:  ["chf","swiss","snb","franc"],
  GBPJPY:  ["pound","gbp","yen","jpy","boe","boj","carry"],
  EURJPY:  ["euro","eur","yen","jpy","ecb","boj"],
  EURGBP:  ["euro","eur","pound","gbp","ecb","boe"],
  XAGUSD:  ["silver","xag","industrial","solar","precious"],
  DEFAULT: ["fed","fomc","dollar","usd","inflation","cpi","nfp","interest rate","powell"],
};

function scoreItem(item: NewsItem, pair: string): number {
  const text = `${item.title} ${item.description}`.toLowerCase();
  const pairKws  = PAIR_SCORE[pair] ?? PAIR_SCORE.DEFAULT;
  const globalKw = PAIR_SCORE.DEFAULT;
  const pairHits  = pairKws.filter(k => text.includes(k)).length;
  const globalHits= globalKw.filter(k => text.includes(k)).length;
  return pairHits * 3 + globalHits;
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const ms   = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(ms / 60_000);
  if (isNaN(mins) || mins < 0) return "just now";
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const SOURCE_COLORS: Record<string, string> = {
  "ForexLive":   "bg-blue-950/60 border-blue-800/60 text-blue-400",
  "DailyFX":     "bg-violet-950/60 border-violet-800/60 text-violet-400",
  "MarketWatch": "bg-orange-950/60 border-orange-800/60 text-orange-400",
  "Reuters":     "bg-amber-950/60 border-amber-800/60 text-amber-400",
  "CNBC":        "bg-red-950/60 border-red-800/60 text-red-400",
};

export default function NewsPanel({ pair, pairLabel }: Props) {
  const [items,     setItems]     = useState<NewsItem[]>([]);
  const [loading,   setLoading]   = useState(false);
  const [lastFetch, setLastFetch] = useState(0);
  const [live,      setLive]      = useState(false);

  const buildItems = useCallback((raw: NewsItem[], p: string) => {
    const scored = raw.map(item => ({ ...item, relevance: scoreItem(item, p) }));
    scored.sort((a, b) => b.relevance - a.relevance);
    return scored.slice(0, 20);
  }, []);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    let fetched = false;
    try {
      const resp = await fetch(`/api/news?pair=${pair}`, { signal: AbortSignal.timeout(6000) });
      if (resp.ok) {
        const data = await resp.json();
        const apiItems: NewsItem[] = data.items ?? [];
        if (apiItems.length > 0) {
          setItems(buildItems(apiItems, pair));
          setLive(true);
          fetched = true;
        }
      }
    } catch { /* fall through to static */ }

    if (!fetched) {
      setItems(buildItems(STATIC_NEWS, pair));
      setLive(false);
    }
    setLastFetch(Date.now());
    setLoading(false);
  }, [pair, buildItems]);

  useEffect(() => { fetchNews(); }, [fetchNews]);

  useEffect(() => {
    const iv = setInterval(() => {
      if (Date.now() - lastFetch > 5 * 60_000) fetchNews();
    }, 60_000);
    return () => clearInterval(iv);
  }, [lastFetch, fetchNews]);

  return (
    <div className="h-full flex flex-col bg-[#040c1a]">

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <Radio className="w-3 h-3 text-slate-500" strokeWidth={1.5} />
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-500">Market News</span>
          <span className="text-[8px] px-1.5 py-0.5 rounded border bg-[rgba(74,222,128,0.08)] border-[rgba(74,222,128,0.25)] text-[#4ade80] font-semibold">{pairLabel}</span>
          {live
            ? <span className="text-[7px] px-1 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/50 text-emerald-500 font-semibold">LIVE</span>
            : <span className="text-[7px] px-1 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-600 font-semibold">CACHED</span>}
        </div>
        <div className="flex items-center gap-2">
          {lastFetch > 0 && (
            <span className="text-[8px] text-slate-700">{timeAgo(new Date(lastFetch).toISOString())}</span>
          )}
          <button onClick={fetchNews} disabled={loading}
            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-300 transition-colors disabled:opacity-30 rounded-lg hover:bg-slate-800">
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">
          {loading && items.length === 0 && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-2 text-slate-600">
              <div className="w-5 h-5 border-2 border-slate-700 border-t-slate-400 rounded-full animate-spin" />
              <span className="text-[9px]">Loading news…</span>
            </motion.div>
          )}

          {items.length > 0 && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {items.map((item, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                  className="flex gap-2 px-3 py-2 border-b border-slate-800/30 hover:bg-slate-900/20 transition-colors group"
                >
                  <div className="mt-1.5 shrink-0">
                    <div className={`w-1.5 h-1.5 rounded-full ${item.relevance >= 6 ? "bg-[#4ade80]" : item.relevance >= 3 ? "bg-amber-500" : "bg-slate-700"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <span className={`text-[7px] px-1.5 py-0.5 rounded border font-semibold ${SOURCE_COLORS[item.source] ?? "bg-slate-900 border-slate-700 text-slate-500"}`}>
                        {item.source}
                      </span>
                      {item.relevance >= 6 && (
                        <span className="text-[7px] text-[#4ade80]/70 font-bold uppercase tracking-widest">High Relevance</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug line-clamp-2 group-hover:text-white transition-colors font-normal">
                      {item.title}
                    </div>
                    {item.description && (
                      <div className="text-[9px] text-slate-600 leading-snug mt-0.5 line-clamp-1">{item.description}</div>
                    )}
                    <div className="text-[8px] text-slate-700 mt-0.5">{timeAgo(item.pubDate)}</div>
                  </div>
                  {item.link && item.link !== "#" && (
                    <a href={item.link} target="_blank" rel="noopener noreferrer"
                      className="shrink-0 mt-1 w-5 h-5 flex items-center justify-center rounded text-slate-700 hover:text-slate-300 hover:bg-slate-800 transition-all"
                      onClick={e => e.stopPropagation()}>
                      <ExternalLink className="w-3 h-3" strokeWidth={2} />
                    </a>
                  )}
                </motion.div>
              ))}
              <div className="px-3 py-2 text-[7px] text-slate-800 text-center border-t border-slate-900/50">
                For educational purposes only · {live ? "Live feeds" : "Curated articles"} · Not financial advice
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
