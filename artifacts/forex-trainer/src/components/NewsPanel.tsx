import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface NewsItem {
  title:       string;
  description: string;
  link:        string;
  pubDate:     string;
  source:      string;
  relevance:   number;
}

interface Props {
  pair: string;  // e.g. "XAUUSD"
  pairLabel: string; // e.g. "XAU/USD"
}

// Source badge colors
const SOURCE_COLORS: Record<string, string> = {
  "ForexLive":   "bg-blue-950 border-blue-800 text-blue-400",
  "DailyFX":     "bg-violet-950 border-violet-800 text-violet-400",
  "MarketWatch": "bg-orange-950 border-orange-800 text-orange-400",
  "BBC Business":"bg-red-950 border-red-800 text-red-400",
};

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const ms   = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(ms / 60_000);
  if (isNaN(mins) || mins < 0) return "";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NewsPanel({ pair, pairLabel }: Props) {
  const [items,   setItems]   = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState(0);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`/api/news?pair=${pair}`);
      if (!resp.ok) throw new Error("Failed to load");
      const data = await resp.json();
      setItems(data.items ?? []);
      setLastFetch(Date.now());
    } catch {
      setError("Could not load news. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, [pair]);

  // Fetch on mount and when pair changes
  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const iv = setInterval(() => {
      if (Date.now() - lastFetch > 5 * 60_000) fetchNews();
    }, 60_000);
    return () => clearInterval(iv);
  }, [lastFetch, fetchNews]);

  const highRelevance = items.filter(i => i.relevance >= 2);
  const other = items.filter(i => i.relevance < 2);
  const display = [...highRelevance, ...other];

  return (
    <div className="h-full flex flex-col bg-[#040c1a]">

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold uppercase tracking-widest text-slate-600">Market News</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded border bg-emerald-950 border-emerald-900 text-emerald-600">{pairLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          {lastFetch > 0 && (
            <span className="text-[8px] text-slate-700">Updated {timeAgo(new Date(lastFetch).toISOString())}</span>
          )}
          <button
            onClick={fetchNews}
            disabled={loading}
            className="w-5 h-5 flex items-center justify-center text-slate-700 hover:text-slate-400 transition-colors disabled:opacity-30"
            title="Refresh"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <AnimatePresence mode="wait">
          {loading && items.length === 0 && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-2 text-slate-700"
            >
              <div className="w-5 h-5 border-2 border-slate-700 border-t-slate-500 rounded-full animate-spin" />
              <span className="text-[9px]">Loading market news…</span>
            </motion.div>
          )}

          {error && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-2 text-slate-600 px-4 text-center"
            >
              <span className="text-lg">📡</span>
              <span className="text-xs">{error}</span>
              <button onClick={fetchNews} className="text-[9px] px-2 py-1 rounded border border-slate-800 hover:border-slate-700 text-slate-600 hover:text-slate-400 transition-all">
                Retry
              </button>
            </motion.div>
          )}

          {!loading && !error && display.length === 0 && (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full gap-2 text-slate-700 px-4 text-center"
            >
              <span className="text-lg">📰</span>
              <span className="text-xs">No news found for {pairLabel} right now.</span>
            </motion.div>
          )}

          {display.length > 0 && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {display.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex gap-2 px-3 py-2 border-b border-slate-800/40 hover:bg-slate-900/30 transition-colors group"
                >
                  {/* Left: relevance dot */}
                  <div className="mt-1 shrink-0">
                    <div className={`w-1.5 h-1.5 rounded-full ${item.relevance >= 2 ? "bg-emerald-500" : "bg-slate-800"}`} />
                  </div>

                  {/* Center: content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <span className={`text-[8px] px-1 py-0.5 rounded border font-bold ${SOURCE_COLORS[item.source] ?? "bg-slate-900 border-slate-800 text-slate-600"}`}>
                        {item.source}
                      </span>
                      {item.relevance >= 3 && (
                        <span className="text-[8px] text-emerald-600 font-semibold">● HIGH RELEVANCE</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-300 leading-snug line-clamp-2 group-hover:text-white transition-colors">
                      {item.title}
                    </div>
                    {item.description && (
                      <div className="text-[9px] text-slate-600 leading-snug mt-0.5 line-clamp-1">{item.description}</div>
                    )}
                    <div className="text-[8px] text-slate-700 mt-0.5">{timeAgo(item.pubDate)}</div>
                  </div>

                  {/* Right: link */}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 mt-1 w-5 h-5 flex items-center justify-center rounded text-slate-700 hover:text-slate-300 hover:bg-slate-800 transition-all"
                      title="Open article"
                      onClick={e => e.stopPropagation()}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3 h-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                </motion.div>
              ))}

              {/* Footer */}
              <div className="px-3 py-2 text-[8px] text-slate-800 text-center border-t border-slate-900">
                Sources: ForexLive · DailyFX · MarketWatch · BBC Business · For education only
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
