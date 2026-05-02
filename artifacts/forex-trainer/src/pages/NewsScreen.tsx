import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Fireflies } from "../components/shared";

// ─── Types ────────────────────────────────────────────────────────────────────

interface NewsItem {
  title:       string;
  description: string;
  link:        string;
  pubDate:     string;
  source:      string;
  relevance:   number;
  tag?:        string;
}

// ─── Pair config ──────────────────────────────────────────────────────────────

const PAIRS = [
  { id: "XAUUSD",  label: "XAU/USD", emoji: "🥇", desc: "Gold vs US Dollar",        color: "amber" },
  { id: "EURUSD",  label: "EUR/USD", emoji: "🇪🇺", desc: "Euro vs US Dollar",         color: "blue"  },
  { id: "GBPUSD",  label: "GBP/USD", emoji: "🇬🇧", desc: "British Pound vs Dollar",   color: "purple"},
  { id: "USDJPY",  label: "USD/JPY", emoji: "🇯🇵", desc: "Dollar vs Japanese Yen",    color: "red"   },
  { id: "BTCUSD",  label: "BTC/USD", emoji: "₿",   desc: "Bitcoin vs US Dollar",      color: "orange"},
  { id: "GLOBAL",  label: "Global",  emoji: "🌍",  desc: "Geopolitical & Macro news", color: "cyan"  },
] as const;

type PairId = typeof PAIRS[number]["id"];

const COLOR_MAP: Record<string, { active: string; bg: string; border: string; dot: string }> = {
  amber:  { active: "bg-amber-500 text-black",   bg: "bg-amber-500/10",  border: "border-amber-500/30",  dot: "bg-amber-400"  },
  blue:   { active: "bg-blue-500 text-white",    bg: "bg-blue-500/10",   border: "border-blue-500/30",   dot: "bg-blue-400"   },
  purple: { active: "bg-purple-500 text-white",  bg: "bg-purple-500/10", border: "border-purple-500/30", dot: "bg-purple-400" },
  red:    { active: "bg-red-500 text-white",      bg: "bg-red-500/10",    border: "border-red-500/30",    dot: "bg-red-400"    },
  orange: { active: "bg-orange-500 text-black",  bg: "bg-orange-500/10", border: "border-orange-500/30", dot: "bg-orange-400" },
  cyan:   { active: "bg-cyan-500 text-black",    bg: "bg-cyan-500/10",   border: "border-cyan-500/30",   dot: "bg-cyan-400"   },
};

const SOURCE_COLORS: Record<string, string> = {
  "ForexLive":    "bg-blue-950 border-blue-800 text-blue-400",
  "DailyFX":      "bg-violet-950 border-violet-800 text-violet-400",
  "MarketWatch":  "bg-orange-950 border-orange-800 text-orange-400",
  "BBC Business": "bg-red-950 border-red-800 text-red-400",
  "Reuters":      "bg-orange-950 border-orange-700 text-orange-300",
  "Reuters World":"bg-rose-950 border-rose-800 text-rose-400",
  "CNBC":         "bg-blue-950 border-blue-700 text-blue-300",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const ms   = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(ms / 60_000);
  if (isNaN(mins) || mins < 0) return "just now";
  if (mins < 2)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── News Card ────────────────────────────────────────────────────────────────

function NewsCard({ item, index }: { item: NewsItem; index: number }) {
  const isHigh = item.relevance >= 2;
  const isGeo  = item.tag === "geopolitical";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="flex gap-3 p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors group"
    >
      {/* Relevance dot */}
      <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
        <div className={`w-2 h-2 rounded-full ${isHigh ? "bg-[#4ade80] shadow-[0_0_6px_rgba(74,222,128,0.6)]" : "bg-white/15"}`} />
        {isGeo && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 opacity-70" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Source row */}
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold tracking-wide ${SOURCE_COLORS[item.source] ?? "bg-white/5 border-white/10 text-white/40"}`}>
            {item.source}
          </span>
          {isGeo && (
            <span className="text-[9px] text-amber-400 font-bold uppercase tracking-widest">🌍 Geopolitical</span>
          )}
          {isHigh && !isGeo && (
            <span className="text-[9px] text-[#4ade80] font-bold">● High relevance</span>
          )}
        </div>

        {/* Title */}
        <p className="text-sm text-white/80 leading-snug group-hover:text-white transition-colors line-clamp-2 font-medium">
          {item.title}
        </p>

        {/* Description */}
        {item.description && (
          <p className="text-xs text-white/35 leading-snug mt-1 line-clamp-2">{item.description}</p>
        )}

        {/* Time */}
        <p className="text-[10px] text-white/25 mt-1.5">{timeAgo(item.pubDate)}</p>
      </div>

      {/* Link */}
      {item.link && (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="shrink-0 mt-0.5 w-7 h-7 flex items-center justify-center rounded-lg text-white/20 hover:text-white/60 hover:bg-white/8 transition-all"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      )}
    </motion.div>
  );
}

// ─── News List ────────────────────────────────────────────────────────────────

function NewsList({ pairId }: { pairId: PairId }) {
  const [items,   setItems]   = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res  = await fetch(`/api/news?pair=${pairId}`);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setItems(data.items ?? []);
      setFetchedAt(Date.now());
    } catch {
      setError("Could not load news. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [pairId]);

  useEffect(() => { setItems([]); load(); }, [load]);

  // auto-refresh every 5 min
  useEffect(() => {
    const iv = setInterval(() => {
      if (Date.now() - fetchedAt > 5 * 60_000) load();
    }, 60_000);
    return () => clearInterval(iv);
  }, [fetchedAt, load]);

  if (loading && items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
        <p className="text-white/30 text-sm">Fetching latest news…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-center px-8">
        <div className="text-4xl">📡</div>
        <p className="text-white/50 text-sm">{error}</p>
        <button onClick={load} className="px-4 py-2 text-xs border border-white/10 rounded-xl hover:bg-white/5 text-white/40 hover:text-white/60 transition-all">
          Retry
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
        <div className="text-4xl">📰</div>
        <p className="text-white/40 text-sm">No news found for this pair right now.</p>
        <button onClick={load} className="px-4 py-2 text-xs border border-white/10 rounded-xl hover:bg-white/5 text-white/40 hover:text-white/60 transition-all">
          Refresh
        </button>
      </div>
    );
  }

  const high  = items.filter(i => i.relevance >= 2);
  const other = items.filter(i => i.relevance < 2);

  return (
    <div>
      {/* Refresh bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/[0.01]">
        <span className="text-[10px] text-white/25">
          {items.length} stories · updated {timeAgo(new Date(fetchedAt).toISOString())}
        </span>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-1.5 text-[10px] text-white/30 hover:text-white/60 transition-colors disabled:opacity-30">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={pairId} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {high.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-[rgba(74,222,128,0.04)]">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#4ade80]/60">
                  📈 Top Stories
                </span>
              </div>
              {high.map((item, i) => <NewsCard key={`h${i}`} item={item} index={i} />)}
            </div>
          )}
          {other.length > 0 && (
            <div>
              {high.length > 0 && (
                <div className="px-4 py-2 bg-white/[0.01]">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/25">
                    More News
                  </span>
                </div>
              )}
              {other.map((item, i) => <NewsCard key={`o${i}`} item={item} index={high.length + i} />)}
            </div>
          )}

          <div className="px-4 py-4 text-center">
            <p className="text-[10px] text-white/15">
              Sources: ForexLive · DailyFX · Reuters · MarketWatch · BBC · CNBC · For educational purposes only
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function NewsScreen({ onBack }: { onBack: () => void }) {
  const [activePair, setActivePair] = useState<PairId>("XAUUSD");
  const pair = PAIRS.find(p => p.id === activePair)!;
  const colors = COLOR_MAP[pair.color];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#060D06] to-[#0a1a0a] relative overflow-x-hidden">
      <Fireflies />
      <div className="relative z-10 flex flex-col min-h-screen max-w-2xl mx-auto w-full">

        {/* ── Header ────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 px-4 pt-6 pb-4 border-b border-white/5">
          <button onClick={onBack} className="text-white/30 hover:text-white/70 transition-colors p-1 -ml-1 shrink-0">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-black text-white">Market News</h1>
            <p className="text-white/35 text-xs mt-0.5">Live forex & geopolitical headlines</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ade80] opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4ade80]" />
            </span>
            <span className="text-[#4ade80] text-xs font-bold">LIVE</span>
          </div>
        </div>

        {/* ── Pair Selector ─────────────────────────────────────────────── */}
        <div className="px-4 py-4 border-b border-white/5">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-3">Select a pair</p>
          <div className="grid grid-cols-3 gap-2">
            {PAIRS.map(p => {
              const c    = COLOR_MAP[p.color];
              const isAct = p.id === activePair;
              return (
                <motion.button
                  key={p.id}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActivePair(p.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all text-left ${
                    isAct
                      ? `${c.bg} ${c.border} shadow-sm`
                      : "bg-white/[0.02] border-white/8 hover:bg-white/5 hover:border-white/15"
                  }`}
                >
                  <span className="text-base leading-none">{p.emoji}</span>
                  <div className="min-w-0">
                    <div className={`text-xs font-black leading-tight ${isAct ? "text-white" : "text-white/60"}`}>
                      {p.label}
                    </div>
                    <div className="text-[9px] text-white/25 leading-tight truncate">{p.desc}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* ── Active pair banner ────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePair}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mx-4 mt-4 mb-0 p-3 rounded-xl border ${colors.bg} ${colors.border} flex items-center gap-3`}
          >
            <span className="text-2xl">{pair.emoji}</span>
            <div className="flex-1">
              <div className="text-sm font-black text-white">{pair.label}</div>
              <div className="text-xs text-white/40">{pair.desc}</div>
            </div>
            {activePair === "GLOBAL" && (
              <div className="text-[9px] font-black uppercase tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg">
                Macro & Geo
              </div>
            )}
            {activePair !== "GLOBAL" && (
              <div className="text-[9px] font-black uppercase tracking-widest text-[#4ade80] bg-[rgba(74,222,128,0.08)] border border-[rgba(74,222,128,0.15)] px-2 py-1 rounded-lg">
                Forex Focus
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ── News List ────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto mt-4">
          <AnimatePresence mode="wait">
            <motion.div key={activePair} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <NewsList pairId={activePair} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Educational footer ───────────────────────────────────────── */}
        <div className="px-4 py-3 border-t border-white/5 bg-[rgba(74,222,128,0.02)]">
          <div className="flex items-start gap-2">
            <span className="text-sm shrink-0">💡</span>
            <p className="text-[10px] text-white/30 leading-relaxed">
              <strong className="text-white/40">Trading Tip:</strong> News creates volatility. Before major releases
              (NFP, CPI, rate decisions), widen your SL or wait for the dust to settle before entering.
              Geopolitical events can cause sudden, unpredictable moves.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
