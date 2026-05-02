import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import LevelSelect from "./pages/LevelSelect";
import Beginner from "./pages/Beginner";
import Pro from "./pages/Pro";
import Advanced from "./pages/Advanced";
import ChartPage from "./pages/Chart";
import AmbienceToggle from "./components/AmbienceToggle";
import type { UserProfile } from "./lib/api";

type Screen = "landing" | "login" | "level-select" | "beginner" | "pro" | "advanced" | "chart";

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const [screen, setScreen] = useState<Screen>("landing");
  const [user, setUser] = useState<UserProfile | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <AmbienceToggle />
      <AnimatePresence mode="wait">
        {screen === "landing" && (
          <motion.div key="landing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Landing onStart={() => setScreen("login")} />
          </motion.div>
        )}

        {screen === "login" && (
          <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Login onLogin={(profile) => { setUser(profile); setScreen("level-select"); }} />
          </motion.div>
        )}

        {screen === "level-select" && (
          <motion.div key="level-select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <LevelSelect onSelect={(mode) => setScreen(mode)} />
          </motion.div>
        )}

        {screen === "beginner" && (
          <motion.div key="beginner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Beginner
              onBack={() => setScreen("level-select")}
              userId={user?.id}
              initialXP={user?.xp ?? 0}
            />
          </motion.div>
        )}

        {screen === "pro" && (
          <motion.div key="pro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Pro onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "advanced" && (
          <motion.div key="advanced" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Advanced onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "chart" && (
          <motion.div key="chart" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <ChartPage onBack={() => setScreen("level-select")} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
