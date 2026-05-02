import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface MentorContext {
  symbol?: string;
  xp?: number;
  streak?: number;
  activeTrade?: {
    dir: string; entry: number; sl: number; tp: number; livePips: number;
    dec: number;
  };
  recentTrades?: Array<{ dir: string; sym: string; outcome: string; pips: number }>;
}

interface Msg { role: "user" | "assistant"; content: string; }

const QUICK = [
  "Analyse my last trades",
  "Am I overtrading?",
  "Rate my risk management",
  "What should I focus on?",
];

export default function MentorChat({ context }: { context: MentorContext }) {
  const [msgs,    setMsgs]    = useState<Msg[]>([]);
  const [input,   setInput]   = useState("");
  const [busy,    setBusy]    = useState(false);
  const [partial, setPartial] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const taRef     = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, partial]);

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: trimmed }];
    setMsgs(history);
    setInput("");
    setBusy(true);
    setPartial("");

    try {
      const resp = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, context }),
      });

      if (!resp.body) throw new Error("No body");
      const reader  = resp.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const raw = decoder.decode(value, { stream: true });
        for (const line of raw.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          try {
            const obj = JSON.parse(line.slice(6));
            if (obj.content) { full += obj.content; setPartial(full); }
            if (obj.done || obj.error) {
              setMsgs(m => [...m, { role: "assistant", content: obj.error ?? full }]);
              setPartial("");
              setBusy(false);
            }
          } catch { /* skip malformed */ }
        }
      }
    } catch {
      setMsgs(m => [...m, { role: "assistant", content: "Connection error — try again." }]);
      setPartial("");
      setBusy(false);
    }
  }, [msgs, busy, context]);

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  return (
    <div className="flex flex-col h-full bg-[#040c1a]">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="px-3 py-2 border-b border-slate-800 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-violet-950 border border-violet-800 flex items-center justify-center text-xs">🧠</div>
            <div>
              <div className="text-white text-xs font-bold leading-none">Mentor</div>
              <div className="text-slate-600 text-[9px] leading-none mt-0.5">AI Trading Coach</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
            <span className="text-violet-400 text-[9px] font-bold">ONLINE</span>
          </div>
        </div>

        {/* Context badges */}
        {(context.activeTrade || (context.recentTrades && context.recentTrades.length > 0)) && (
          <div className="flex items-center gap-1 mt-2 flex-wrap">
            {context.activeTrade && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold ${
                context.activeTrade.dir === "BUY"
                  ? "bg-emerald-950/60 border-emerald-800/60 text-emerald-500"
                  : "bg-red-950/60 border-red-800/60 text-red-500"
              }`}>
                ● {context.activeTrade.dir} OPEN
              </span>
            )}
            {context.recentTrades && context.recentTrades.length > 0 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded border bg-slate-900 border-slate-700 text-slate-500">
                {context.recentTrades.length} trades loaded
              </span>
            )}
            {context.xp !== undefined && (
              <span className="text-[9px] px-1.5 py-0.5 rounded border bg-slate-900 border-slate-700 text-slate-500">
                {context.xp} XP
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Messages ───────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2.5 min-h-0">

        {/* Welcome / empty state */}
        {msgs.length === 0 && !busy && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2">
            <div className="w-5 h-5 rounded-md bg-violet-950 border border-violet-800 flex items-center justify-center text-xs shrink-0 mt-0.5">🧠</div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl rounded-tl-sm px-3 py-2 text-slate-300 text-xs leading-relaxed">
              I'm Mentor — your AI trading coach. Ask me to review your trades, explain a concept, or discuss your strategy.
              {context.activeTrade && (
                <span className="block mt-1 text-slate-500">
                  I can see your open {context.activeTrade.dir} position right now.
                </span>
              )}
            </div>
          </motion.div>
        )}

        {msgs.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {m.role === "assistant" && (
              <div className="w-5 h-5 rounded-md bg-violet-950 border border-violet-800 flex items-center justify-center text-xs shrink-0 mt-0.5">🧠</div>
            )}
            <div className={`rounded-xl px-3 py-2 text-xs leading-relaxed max-w-[88%] whitespace-pre-wrap ${
              m.role === "user"
                ? "bg-slate-800 text-slate-200 rounded-tr-sm border border-slate-700"
                : "bg-slate-900 border border-slate-800 text-slate-300 rounded-tl-sm"
            }`}>
              {m.content}
            </div>
          </motion.div>
        ))}

        {/* Streaming bubble */}
        <AnimatePresence>
          {busy && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-2">
              <div className="w-5 h-5 rounded-md bg-violet-950 border border-violet-800 flex items-center justify-center text-xs shrink-0 mt-0.5">🧠</div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl rounded-tl-sm px-3 py-2 text-slate-300 text-xs leading-relaxed max-w-[88%]">
                {partial ? (
                  <span className="whitespace-pre-wrap">{partial}<span className="inline-block w-0.5 h-3 bg-violet-400 ml-0.5 animate-pulse" /></span>
                ) : (
                  <span className="flex items-center gap-1">
                    {[0, 150, 300].map(d => (
                      <span key={d} className="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* ── Quick prompts ──────────────────────────────────────────────── */}
      {msgs.length === 0 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5 shrink-0">
          {QUICK.map(q => (
            <button
              key={q}
              onClick={() => send(q)}
              disabled={busy}
              className="text-[9px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700 transition-all disabled:opacity-30"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* ── Input ──────────────────────────────────────────────────────── */}
      <div className="px-3 pb-3 pt-2 border-t border-slate-800 shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            ref={taRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            disabled={busy}
            placeholder="Ask Mentor…"
            rows={1}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-700 resize-none focus:outline-none focus:border-violet-800/60 transition-colors leading-relaxed disabled:opacity-50"
            style={{ minHeight: 34, maxHeight: 80 }}
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || busy}
            className="w-8 h-8 rounded-xl bg-violet-950 border border-violet-800 hover:bg-violet-900 hover:border-violet-600 disabled:opacity-30 flex items-center justify-center transition-all shrink-0"
          >
            <svg className="w-3.5 h-3.5 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m-7 7l7-7 7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
