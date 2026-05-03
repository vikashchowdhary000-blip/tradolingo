import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BloodDrop {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

interface Slash {
  id: number;
  x: number;
  y: number;
  angle: number;
  width: number;
}

interface Splatter {
  id: number;
  x: number;
  y: number;
  scale: number;
}

// ─── Sword SVG ────────────────────────────────────────────────────────────────

function SwordIcon({ swinging }: { swinging: boolean }) {
  return (
    <svg
      width="42" height="42"
      viewBox="0 0 42 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        transform: swinging ? "rotate(20deg)" : "rotate(0deg)",
        transition: "transform 0.1s ease-out",
        filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.8))",
      }}
    >
      {/* Blade */}
      <path d="M3 3 L24 24" stroke="url(#bladeGrad)" strokeWidth="3" strokeLinecap="round"/>
      {/* Blade edge */}
      <path d="M4 2 L25 23" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.45"/>
      {/* Blood smear on blade */}
      <path d="M9 9 Q15 11 12 17" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round" opacity="0.7"/>
      <circle cx="10" cy="10" r="1.2" fill="#dc2626" opacity="0.6"/>
      {/* Crossguard */}
      <path d="M19 27 L29 17" stroke="url(#guardGrad)" strokeWidth="5" strokeLinecap="round"/>
      <path d="M20 27 L29 18" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
      {/* Grip wrap */}
      <path d="M27 27 L36 36" stroke="url(#gripGrad)" strokeWidth="5" strokeLinecap="round"/>
      <path d="M28 27.5 L36 35.5" stroke="#a16207" strokeWidth="2" strokeLinecap="round" opacity="0.45"/>
      {/* Grip wrapping lines */}
      <path d="M29 29 L31 27" stroke="#92400e" strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
      <path d="M31 31 L33 29" stroke="#92400e" strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
      <path d="M33 33 L35 31" stroke="#92400e" strokeWidth="1.2" strokeLinecap="round" opacity="0.5"/>
      {/* Pommel */}
      <circle cx="37" cy="37" r="3.5" fill="url(#pommelGrad)"/>
      <circle cx="37" cy="37" r="1.8" fill="#fde68a" opacity="0.7"/>
      <defs>
        <linearGradient id="bladeGrad" x1="3" y1="3" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f1f5f9"/>
          <stop offset="1" stopColor="#94a3b8"/>
        </linearGradient>
        <linearGradient id="guardGrad" x1="19" y1="27" x2="29" y2="17" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b45309"/>
          <stop offset="1" stopColor="#d97706"/>
        </linearGradient>
        <linearGradient id="gripGrad" x1="27" y1="27" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7c2d12"/>
          <stop offset="1" stopColor="#9a3412"/>
        </linearGradient>
        <radialGradient id="pommelGrad" cx="50%" cy="50%" r="50%">
          <stop stopColor="#d97706"/>
          <stop offset="1" stopColor="#92400e"/>
        </radialGradient>
      </defs>
    </svg>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SwordCursor() {
  const [pos, setPos]         = useState({ x: -200, y: -200 });
  const [swinging, setSwinging] = useState(false);
  const [visible, setVisible]   = useState(false);
  const [drops, setDrops]     = useState<BloodDrop[]>([]);
  const [slashes, setSlashes]   = useState<Slash[]>([]);
  const [splatters, setSplatters] = useState<Splatter[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    // Hide native cursor
    const style = document.createElement("style");
    style.id   = "__sword_cursor_style";
    style.textContent = "body, body * { cursor: none !important; }";
    document.head.appendChild(style);

    const onEnter = () => setVisible(true);
    const onLeave = () => setVisible(false);
    const onMove  = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };

    const onClick = (e: MouseEvent) => {
      setSwinging(true);
      setTimeout(() => setSwinging(false), 220);

      const id = nextId.current++;
      const cx = e.clientX;
      const cy = e.clientY;
      const colors = ["#dc2626", "#b91c1c", "#991b1b", "#ef4444"];

      // Blood drops
      const newDrops: BloodDrop[] = Array.from({ length: 9 }).map((_, i) => ({
        id:    id * 200 + i,
        x:     cx,
        y:     cy,
        vx:    (Math.random() - 0.5) * 100,
        vy:    Math.random() * -90 - 10,
        size:  4 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));
      setDrops(d => [...d, ...newDrops]);
      setTimeout(() => setDrops(d => d.filter(b => !newDrops.find(nb => nb.id === b.id))), 1400);

      // Slash mark
      const newSlash: Slash = {
        id,
        x:     cx,
        y:     cy,
        angle: -50 + (Math.random() * 18 - 9),
        width: 80 + Math.random() * 60,
      };
      setSlashes(s => [...s, newSlash]);
      setTimeout(() => setSlashes(s => s.filter(sl => sl.id !== id)), 700);

      // Splatter blob
      const newSplatter: Splatter = { id, x: cx, y: cy, scale: 0.8 + Math.random() * 0.6 };
      setSplatters(s => [...s, newSplatter]);
      setTimeout(() => setSplatters(s => s.filter(sp => sp.id !== id)), 900);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseenter", onEnter);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("click",      onClick);

    return () => {
      document.getElementById("__sword_cursor_style")?.remove();
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseenter", onEnter);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("click",      onClick);
    };
  }, []);

  return (
    <>
      {/* The sword cursor */}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.15 }}
            style={{
              position:       "fixed",
              left:           pos.x,
              top:            pos.y,
              transform:      "translate(-2px, -2px)",
              pointerEvents:  "none",
              zIndex:         2147483647,
              userSelect:     "none",
            }}
          >
            <SwordIcon swinging={swinging} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blood drops */}
      {drops.map(drop => (
        <motion.div
          key={drop.id}
          style={{
            position:      "fixed",
            left:          drop.x,
            top:           drop.y,
            width:         drop.size,
            height:        drop.size,
            borderRadius:  "50%",
            background:    drop.color,
            pointerEvents: "none",
            zIndex:        2147483645,
            boxShadow:     `0 0 6px ${drop.color}88`,
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: drop.vx, y: drop.vy + 100, opacity: 0, scale: 0.2 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      ))}

      {/* Splash splatter */}
      {splatters.map(sp => (
        <motion.div
          key={sp.id}
          style={{
            position:      "fixed",
            left:          sp.x - 16,
            top:           sp.y - 16,
            width:         32,
            height:        32,
            borderRadius:  "40% 60% 55% 45% / 50% 40% 60% 50%",
            background:    "radial-gradient(circle, #dc2626 0%, #991b1b 60%, transparent 100%)",
            pointerEvents: "none",
            zIndex:        2147483644,
            transform:     `scale(${sp.scale})`,
            filter:        "blur(1.5px)",
          }}
          initial={{ opacity: 0.9, scale: sp.scale }}
          animate={{ opacity: 0, scale: sp.scale * 2.2 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        />
      ))}

      {/* Slash marks */}
      {slashes.map(sl => (
        <motion.div
          key={sl.id}
          style={{
            position:        "fixed",
            left:            sl.x - sl.width / 2,
            top:             sl.y - 1,
            width:           sl.width,
            height:          3,
            background:      "linear-gradient(90deg, transparent, #dc2626 15%, #991b1b 85%, transparent)",
            transform:       `rotate(${sl.angle}deg)`,
            transformOrigin: "center",
            pointerEvents:   "none",
            zIndex:          2147483643,
            filter:          "blur(0.6px)",
          }}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      ))}
    </>
  );
}
