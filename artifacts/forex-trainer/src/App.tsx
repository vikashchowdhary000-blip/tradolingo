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
import AnimusTransition from "./components/AnimusTransition";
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

  const [screen, setScreen] = useState<Screen>("landing");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [viewingFriend, setViewingFriend] = useState<FriendProfile | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const go = (next: Screen) => {
    setTransitioning(true);
    setTimeout(() => {
      setScreen(next);
      setTimeout(() => setTransitioning(false), 220);
    }, 120);
  };

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    go("level-select");
  };

  const handleLogout = () => {
    setUser(null);
    go("landing");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <SwordCursor />
      <AnimusTransition active={transitioning} />
      <AmbienceToggle />
      <AnimatePresence mode="wait">
        {screen === "landing" && <motion.div key="landing" {...fade}><Landing onStart={() => go("diagnostic")} /></motion.div>}
        {screen === "diagnostic" && <motion.div key="diagnostic" {...fade}><DiagnosticBoard onComplete={() => go("login")} /></motion.div>}
        {screen === "login" && <motion.div key="login" {...fade}><Login onLogin={handleLogin} /></motion.div>}
        {screen === "level-select" && <motion.div key="level-select" {...fade}><LevelSelect onSelect={(mode) => go(mode)} onProfile={() => go("profile")} onChallenges={() => go("challenges")} onBattle={() => go("trading-battle")} onLogout={handleLogout} /></motion.div>}
        {screen === "beginner" && <motion.div key="beginner" {...fade}><Beginner onBack={() => go("level-select")} userId={user?.id} initialXP={user?.xp ?? 0} /></motion.div>}
        {screen === "pro" && <motion.div key="pro" {...fade}><Pro onBack={() => go("level-select")} /></motion.div>}
        {screen === "advanced" && <motion.div key="advanced" {...fade}><Advanced onBack={() => go("level-select")} /></motion.div>}
        {screen === "chart" && <motion.div key="chart" {...fade}><ChartPage onBack={() => go("level-select")} userId={user?.id} /></motion.div>}
        {screen === "news" && <motion.div key="news" {...fade}><NewsScreen onBack={() => go("level-select")} /></motion.div>}
        {screen === "profile" && <motion.div key="profile" {...fade}><Profile onBack={() => go("level-select")} onViewFriend={(f) => { setViewingFriend(f); go("friend-dashboard"); }} onLogout={handleLogout} /></motion.div>}
        {screen === "challenges" && <motion.div key="challenges" {...fade}><Challenges onBack={() => go("level-select")} /></motion.div>}
        {screen === "trading-battle" && <motion.div key="trading-battle" {...fade}><TradingBattle onBack={() => go("level-select")} /></motion.div>}
        {screen === "friend-dashboard" && viewingFriend && <motion.div key="friend-dashboard" {...fade}><FriendDashboard friend={viewingFriend} onBack={() => go("profile")} onChallenge={() => go("challenges")} onBattle={() => go("trading-battle")} /></motion.div>}
      </AnimatePresence>
    </div>
  );
}
