import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ChartLine {
  id: string;
  price: number;
  label: string;
  color: "green" | "red" | "yellow" | "blue" | "white";
}

interface Props {
  lines: ChartLine[];
  visRange: { low: number; high: number };
  dec: number;
  onRemove: (id: string) => void;
}

const COLOR_MAP: Record<ChartLine["color"], { stroke: string; text: string; bg: string; border: string }> = {
  green:  { stroke: "#4ade80", text: "text-emerald-400", bg: "bg-emerald-950/80", border: "border-emerald-700" },
  red:    { stroke: "#f87171", text: "text-red-400",     bg: "bg-red-950/80",     border: "border-red-700"     },
  yellow: { stroke: "#fbbf24", text: "text-yellow-400",  bg: "bg-yellow-950/80",  border: "border-yellow-700"  },
  blue:   { stroke: "#60a5fa", text: "text-blue-400",    bg: "bg-blue-950/80",    border: "border-blue-700"    },
  white:  { stroke: "#e2e8f0", text: "text-slate-300",   bg: "bg-slate-800/80",   border: "border-slate-600"   },
};

export default function ChartOverlay({ lines, visRange, dec, onRemove }: Props) {
  const rangeSpan = visRange.high - visRange.low;
  if (rangeSpan <= 0 || lines.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      <AnimatePresence>
        {lines.map(line => {
          const rawPct = (1 - (line.price - visRange.low) / rangeSpan) * 100;
          const pct    = Math.max(2, Math.min(96, rawPct));
          const c      = COLOR_MAP[line.color] ?? COLOR_MAP.white;

          return (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
              className="absolute left-0 right-0 pointer-events-none"
              style={{ top: `${pct}%` }}
            >
              {/* Dashed horizontal rule */}
              <svg className="absolute inset-0 w-full overflow-visible" height="1" style={{ top: 0 }}>
                <line
                  x1="0" y1="0.5" x2="100%" y2="0.5"
                  stroke={c.stroke}
                  strokeWidth="1"
                  strokeDasharray="6 4"
                  opacity="0.7"
                />
              </svg>

              {/* Label pill on right */}
              <div
                className="absolute right-2 flex items-center gap-1 pointer-events-auto"
                style={{ transform: "translateY(-50%)" }}
              >
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[9px] font-bold ${c.bg} ${c.border}`}>
                  <span className={c.text}>{line.label}</span>
                  <span className={`font-mono ${c.text} opacity-70`}>{line.price.toFixed(dec)}</span>
                  <button
                    onClick={() => onRemove(line.id)}
                    className={`${c.text} opacity-50 hover:opacity-100 transition-opacity ml-0.5`}
                    title="Remove line"
                  >
                    ×
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Range indicator — small label bottom-left */}
      {lines.length > 0 && (
        <div className="absolute bottom-2 left-2 text-[8px] text-slate-700 bg-[#020617]/60 px-1.5 py-0.5 rounded">
          {lines.length} level{lines.length !== 1 ? "s" : ""} marked
        </div>
      )}
    </div>
  );
}
