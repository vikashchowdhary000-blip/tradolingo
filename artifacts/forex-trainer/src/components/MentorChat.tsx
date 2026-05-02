import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MentorContext {
  symbol?: string;
  xp?: number;
  streak?: number;
  currentPrice?: number;
  activeTrade?: { dir: string; entry: number; sl: number; tp: number; livePips: number; dec: number; };
  recentTrades?: Array<{ dir: string; sym: string; outcome: string; pips: number }>;
}

export interface ChartAction {
  type: "DRAW_LINE" | "ADD_INDICATOR";
  // DRAW_LINE
  price?: number;
  label?: string;
  color?: "green" | "red" | "yellow" | "blue" | "white";
  // ADD_INDICATOR
  name?: string;
  period?: number;
}

interface Msg { role: "user" | "assistant"; content: string; }

interface Props {
  context:   MentorContext;
  onAction?: (actions: ChartAction[]) => void;
}

// ─── Speech Recognition singleton ────────────────────────────────────────────
const _w = typeof window !== "undefined" ? (window as any) : null;
const SR: (new () => SpeechRecognitionLike) | null = _w
  ? (_w.SpeechRecognition ?? _w.webkitSpeechRecognition ?? null)
  : null;

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

// ─── Quick prompts ────────────────────────────────────────────────────────────
const QUICK = [
  "Mark key support & resistance",
  "Add EMA 20 indicator",
  "Analyse my last trades",
  "What's the R:R on my open trade?",
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function MentorChat({ context, onAction }: Props) {
  const [msgs,       setMsgs]       = useState<Msg[]>([]);
  const [input,      setInput]      = useState("");
  const [busy,       setBusy]       = useState(false);
  const [partial,    setPartial]    = useState("");
  const [voiceOn,    setVoiceOn]    = useState(false);
  const [listening,  setListening]  = useState(false);
  const [speaking,   setSpeaking]   = useState(false);

  const bottomRef  = useRef<HTMLDivElement>(null);
  const taRef      = useRef<HTMLTextAreaElement>(null);
  const srRef      = useRef<SpeechRecognitionLike | null>(null);
  const audioRef   = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, partial]);

  // ── TTS playback ────────────────────────────────────────────────────────────
  const speak = useCallback(async (text: string) => {
    if (!voiceOn || !text.trim()) return;
    setSpeaking(true);
    try {
      const resp = await fetch("/api/mentor/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.slice(0, 300) }),
      });
      if (!resp.ok) return;
      const blob = await resp.blob();
      const url  = URL.createObjectURL(blob);
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => setSpeaking(false);
      await audio.play();
    } catch {
      setSpeaking(false);
    }
  }, [voiceOn]);

  // ── Send message ─────────────────────────────────────────────────────────────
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
      let pendingActions: ChartAction[] | null = null;

      outer: while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const raw = decoder.decode(value, { stream: true });
        for (const line of raw.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          try {
            const obj = JSON.parse(line.slice(6));
            if (obj.content) {
              full += obj.content;
              setPartial(full);
            }
            if (obj.chartActions) {
              pendingActions = obj.chartActions as ChartAction[];
            }
            if (obj.done || obj.error) {
              const finalText = obj.error ?? full;
              setMsgs(m => [...m, { role: "assistant", content: finalText }]);
              setPartial("");
              setBusy(false);
              if (pendingActions?.length) {
                onAction?.(pendingActions);
              }
              speak(finalText);
              break outer;
            }
          } catch { /* skip malformed */ }
        }
      }
    } catch {
      setMsgs(m => [...m, { role: "assistant", content: "Connection error — try again." }]);
      setPartial("");
      setBusy(false);
    }
  }, [msgs, busy, context, onAction, speak]);

  // ── Speech Recognition (STT) ────────────────────────────────────────────────
  const toggleListen = useCallback(() => {
    if (!SR) return;
    if (listening) {
      srRef.current?.stop();
      setListening(false);
      return;
    }
    const sr = new SR();
    srRef.current = sr;
    sr.lang = "en-US";
    sr.continuous = false;
    sr.interimResults = true;

    sr.onresult = (e: any) => {
      const transcript = Array.from(e.results as any[])
        .map((r: any) => r[0].transcript)
        .join("");
      setInput(transcript);
    };
    sr.onend = () => {
      setListening(false);
      // Auto-send if we have a transcript
      setInput(prev => {
        if (prev.trim()) {
          // Small delay to let state settle
          setTimeout(() => {
            setInput(p => { if (p.trim()) send(p); return ""; });
          }, 200);
        }
        return prev;
      });
    };
    sr.onerror = () => setListening(false);

    sr.start();
    setListening(true);
  }, [listening, send]);

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-[#040c1a]">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="px-3 py-2 border-b border-slate-800 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-violet-950 border border-violet-800 flex items-center justify-center text-xs">🧠</div>
            <div>
              <div className="text-white text-xs font-bold leading-none">Mentor</div>
              <div className="text-slate-600 text-[9px] leading-none mt-0.5">AI Trading Coach</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Voice toggle */}
            <button
              onClick={() => {
                if (voiceOn && audioRef.current) { audioRef.current.pause(); setSpeaking(false); }
                setVoiceOn(v => !v);
              }}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[9px] font-bold transition-all ${
                voiceOn
                  ? "bg-violet-950/80 border-violet-700 text-violet-400"
                  : "bg-slate-900 border-slate-800 text-slate-600 hover:text-slate-400"
              }`}
              title={voiceOn ? "Disable voice output" : "Enable voice output"}
            >
              {speaking ? (
                <span className="flex gap-0.5 items-end h-3">
                  {[0,1,2].map(i => (
                    <span key={i} className="w-0.5 bg-violet-400 rounded-full animate-bounce"
                      style={{ height: `${[8,12,6][i]}px`, animationDelay: `${i*100}ms` }} />
                  ))}
                </span>
              ) : (
                <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
                </svg>
              )}
              <span>{voiceOn ? "ON" : "OFF"}</span>
            </button>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
              <span className="text-violet-400 text-[9px] font-bold">ONLINE</span>
            </div>
          </div>
        </div>

        {/* Context badges */}
        {(context.activeTrade || (context.recentTrades && context.recentTrades.length > 0)) && (
          <div className="flex items-center gap-1 mt-1.5 flex-wrap">
            {context.activeTrade && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold ${
                context.activeTrade.dir === "BUY"
                  ? "bg-emerald-950/60 border-emerald-800/60 text-emerald-500"
                  : "bg-red-950/60 border-red-800/60 text-red-500"
              }`}>● {context.activeTrade.dir} OPEN</span>
            )}
            {context.recentTrades && context.recentTrades.length > 0 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded border bg-slate-900 border-slate-700 text-slate-500">
                {context.recentTrades.length} trades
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

      {/* ── Messages ──────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2.5 min-h-0">

        {msgs.length === 0 && !busy && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2">
            <div className="w-5 h-5 rounded-md bg-violet-950 border border-violet-800 flex items-center justify-center text-xs shrink-0 mt-0.5">🧠</div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl rounded-tl-sm px-3 py-2 text-slate-300 text-xs leading-relaxed">
              I'm Mentor — your AI trading coach. Ask me to mark levels, add indicators, or analyse your performance.
              {context.activeTrade && (
                <span className="block mt-1 text-slate-500">
                  I can see your open {context.activeTrade.dir} trade right now.
                </span>
              )}
            </div>
          </motion.div>
        )}

        {msgs.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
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
                  <span className="whitespace-pre-wrap">{partial}
                    <span className="inline-block w-0.5 h-3 bg-violet-400 ml-0.5 animate-pulse" />
                  </span>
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

      {/* ── Quick prompts ─────────────────────────────────────────────────── */}
      {msgs.length === 0 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5 shrink-0">
          {QUICK.map(q => (
            <button key={q} onClick={() => send(q)} disabled={busy}
              className="text-[9px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700 transition-all disabled:opacity-30">
              {q}
            </button>
          ))}
        </div>
      )}

      {/* ── Input ─────────────────────────────────────────────────────────── */}
      <div className="px-3 pb-3 pt-2 border-t border-slate-800 shrink-0">
        <div className="flex gap-1.5 items-end">
          {/* Mic button */}
          {SR && (
            <button
              onClick={toggleListen}
              disabled={busy}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all shrink-0 disabled:opacity-30 ${
                listening
                  ? "bg-red-950 border-red-700 text-red-400 animate-pulse"
                  : "bg-slate-900 border-slate-800 text-slate-600 hover:text-slate-300 hover:border-slate-700"
              }`}
              title={listening ? "Stop recording" : "Hold to speak"}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/>
              </svg>
            </button>
          )}

          <textarea
            ref={taRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            disabled={busy}
            placeholder={listening ? "Listening…" : "Ask Mentor or say a command…"}
            rows={1}
            className={`flex-1 bg-slate-900 border rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-700 resize-none focus:outline-none transition-colors leading-relaxed disabled:opacity-50 ${
              listening ? "border-red-800/60 placeholder-red-800/60" : "border-slate-800 focus:border-violet-800/60"
            }`}
            style={{ minHeight: 34, maxHeight: 80 }}
          />

          {/* Send button */}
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
