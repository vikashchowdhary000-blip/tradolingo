import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Landing from "./pages/Landing";
import DiagnosticBoard from "./pages/DiagnosticBoard";
import Login from "./pages/Login";
import LevelSelect from "./pages/LevelSelect";
import Beginner from "./pages/Beginner";
import Pro from "./pages/Pro";
import Advanced from "./pages/Advanced";
import ChartPage from "./pages/Chart";
import NewsScreen from "./pages/NewsScreen";
import Profile from "./pages/Profile";
import Challenges from "./pages/Challenges";
import TradingBattle from "./pages/TradingBattle";
import FriendDashboard from "./pages/FriendDashboard";
import AmbienceToggle from "./components/AmbienceToggle";
import SwordCursor from "./components/SwordCursor";
import type { UserProfile } from "./lib/api";
import type { FriendProfile } from "./utils/friends";

type Screen =
  | "landing" | "diagnostic" | "login" | "level-select"
  | "beginner" | "pro" | "advanced" | "chart" | "news"
  | "profile" | "challenges" | "trading-battle" | "friend-dashboard";

const fade = {
  initial:    { opacity: 0 },
  animate:    { opacity: 1 },
  exit:       { opacity: 0 },
  transition: { duration: 0.3 },
};

export default function App() {
  useEffect(() => { document.documentElement.classList.add("dark"); }, []);

  const [screen,        setScreen]        = useState<Screen>("landing");
  const [user,          setUser]          = useState<UserProfile | null>(null);
  const [viewingFriend, setViewingFriend] = useState<FriendProfile | null>(null);

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    setScreen("level-select");
  };

  const handleLogout = () => {
    setUser(null);
    setScreen("landing");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <SwordCursor />
      <AmbienceToggle />
      <AnimatePresence mode="wait">

        {screen === "landing" && (
          <motion.div key="landing" {...fade}>
            <Landing onStart={() => setScreen("diagnostic")} />
          </motion.div>
        )}

        {screen === "diagnostic" && (
          <motion.div key="diagnostic" {...fade}>
            <DiagnosticBoard onComplete={() => setScreen("login")} />
          </motion.div>
        )}

        {screen === "login" && (
          <motion.div key="login" {...fade}>
            <Login onLogin={handleLogin} />
          </motion.div>
        )}

        {screen === "level-select" && (
          <motion.div key="level-select" {...fade}>
            <LevelSelect
              onSelect={(mode) => setScreen(mode)}
              onProfile={() => setScreen("profile")}
              onChallenges={() => setScreen("challenges")}
              onBattle={() => setScreen("trading-battle")}
              onLogout={handleLogout}
            />
          </motion.div>
        )}

        {screen === "beginner" && (
          <motion.div key="beginner" {...fade}>
            <Beginner
              onBack={() => setScreen("level-select")}
              userId={user?.id}
              initialXP={user?.xp ?? 0}
            />
          </motion.div>
        )}

        {screen === "pro" && (
          <motion.div key="pro" {...fade}>
            <Pro onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "advanced" && (
          <motion.div key="advanced" {...fade}>
            <Advanced onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "chart" && (
          <motion.div key="chart" {...fade}>
            <ChartPage onBack={() => setScreen("level-select")} userId={user?.id} />
          </motion.div>
        )}

        {screen === "news" && (
          <motion.div key="news" {...fade}>
            <NewsScreen onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "profile" && (
          <motion.div key="profile" {...fade}>
            <Profile
              onBack={() => setScreen("level-select")}
              onViewFriend={(f) => { setViewingFriend(f); setScreen("friend-dashboard"); }}
              onLogout={handleLogout}
            />
          </motion.div>
        )}

        {screen === "challenges" && (
          <motion.div key="challenges" {...fade}>
            <Challenges onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "trading-battle" && (
          <motion.div key="trading-battle" {...fade}>
            <TradingBattle onBack={() => setScreen("level-select")} />
          </motion.div>
        )}

        {screen === "friend-dashboard" && viewingFriend && (
          <motion.div key="friend-dashboard" {...fade}>
            <FriendDashboard
              friend={viewingFriend}
              onBack={() => setScreen("profile")}
              onChallenge={() => setScreen("challenges")}
              onBattle={() => setScreen("trading-battle")}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
