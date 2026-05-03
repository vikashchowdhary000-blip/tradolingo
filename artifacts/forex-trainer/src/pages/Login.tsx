import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Zap, Unlock, BarChart2, Users, ChevronRight, Gift, RefreshCw } from "lucide-react";
import { Button, Fireflies, TradolingoLogo } from "../components/shared";
import { loginUser, type UserProfile } from "../lib/api";
import { setReferredBy } from "../utils/referral";

type Step = "phone" | "otp";

const COUNTRY_CODES = [
  { code: "+1",  flag: "🇺🇸", label: "US" },
  { code: "+44", flag: "🇬🇧", label: "UK" },
  { code: "+91", flag: "🇮🇳", label: "IN" },
  { code: "+971",flag: "🇦🇪", label: "AE" },
  { code: "+234",flag: "🇳🇬", label: "NG" },
  { code: "+55", flag: "🇧🇷", label: "BR" },
  { code: "+81", flag: "🇯🇵", label: "JP" },
  { code: "+86", flag: "🇨🇳", label: "CN" },
  { code: "+49", flag: "🇩🇪", label: "DE" },
  { code: "+33", flag: "🇫🇷", label: "FR" },
];

const PERKS = [
  { Icon: Zap,      text: "XP & streak saved"     },
  { Icon: Unlock,   text: "Progress tracking"      },
  { Icon: BarChart2,text: "Compete with friends"   },
  { Icon: Users,    text: "Friend challenges"      },
];

function genOTP(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ─── OTP Input ────────────────────────────────────────────────────────────────
function OTPInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...value];
    next[i] = digit;
    onChange(next);
    if (digit && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      onChange(pasted.split(""));
      refs.current[5]?.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={el => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ""}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKey(i, e)}
          onPaste={handlePaste}
          className={`w-11 h-14 rounded-xl border text-white text-xl font-black text-center outline-none transition-all duration-200 ${
            value[i]
              ? "bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.55)] shadow-[0_0_12px_rgba(74,222,128,0.25)]"
              : "bg-[rgba(74,222,128,0.03)] border-[rgba(74,222,128,0.15)] focus:border-[rgba(74,222,128,0.4)] focus:bg-[rgba(74,222,128,0.07)]"
          }`}
        />
      ))}
    </div>
  );
}

export default function Login({ onLogin }: { onLogin: (user: UserProfile) => void }) {
  const [step,          setStep]         = useState<Step>("phone");
  const [name,          setName]         = useState("");
  const [countryCode,   setCountryCode]  = useState(COUNTRY_CODES[0]);
  const [phone,         setPhone]        = useState("");
  const [referralCode,  setReferralCode] = useState("");
  const [showReferral,  setShowReferral] = useState(false);
  const [otp,           setOtp]          = useState<string[]>([]);
  const [generatedOtp,  setGeneratedOtp] = useState("");
  const [error,         setError]        = useState<string | null>(null);
  const [loading,       setLoading]      = useState(false);
  const [showCountry,   setShowCountry]  = useState(false);
  const [resendTimer,   setResendTimer]  = useState(30);
  const [canResend,     setCanResend]    = useState(false);

  // Resend countdown
  useEffect(() => {
    if (step !== "otp") return;
    setResendTimer(30);
    setCanResend(false);
    const iv = setInterval(() => {
      setResendTimer(t => {
        if (t <= 1) { setCanResend(true); clearInterval(iv); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [step]);

  const handleSendOTP = () => {
    if (!name.trim()) { setError("Please enter your display name."); return; }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 7) { setError("Please enter a valid phone number."); return; }
    setError(null);
    setLoading(true);
    const code = genOTP();
    setGeneratedOtp(code);
    if (referralCode.trim()) setReferredBy(referralCode.trim().toUpperCase());
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
    }, 900);
  };

  const handleVerify = async () => {
    const entered = otp.join("");
    if (entered.length < 6) { setError("Enter all 6 digits."); return; }
    if (entered !== generatedOtp) { setError("Incorrect OTP. Check the demo code below."); return; }
    setError(null);
    setLoading(true);
    const displayName = name.trim();
    try { localStorage.setItem("tradolingo_username", displayName); } catch {}
    try {
      const user = await loginUser(phone.trim());
      onLogin({ ...user, email: `${phone}@tradolingo.app` });
    } catch {
      setTimeout(() => onLogin({ id: Math.floor(Math.random() * 9999), email: `${phone}@tradolingo.app`, xp: 0, streak: 0 }), 400);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    if (!canResend) return;
    const code = genOTP();
    setGeneratedOtp(code);
    setOtp([]);
    setCanResend(false);
    setResendTimer(30);
  };

  const handleGuest = () => onLogin({ id: 0, email: "guest@tradolingo.app", xp: 0, streak: 0 });

  const otpComplete = otp.filter(Boolean).length === 6;
  const fullPhone = `${countryCode.code} ${phone}`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 relative overflow-hidden bg-[#040c0a]">
      <Fireflies count={40} />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl opacity-[0.06]"
          style={{ background: "radial-gradient(ellipse, #4ade80 0%, #22d3ee 60%, transparent 80%)" }} />
        <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-7">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.45, delay: 0.1 }}
            className="flex items-center justify-center gap-2 mb-3"
          >
            <TradolingoLogo size={36} />
            <span className="text-white text-2xl font-black">Tradolingo</span>
          </motion.div>
          <p className="text-white/35 text-sm font-normal">
            {step === "phone" ? "Create your account or sign in" : `Verify your number`}
          </p>
        </div>

        {/* Perks row */}
        {step === "phone" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 gap-2 mb-6"
          >
            {PERKS.map(p => (
              <div key={p.text} className="flex items-center gap-2 bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.1)] rounded-xl px-3 py-2">
                <p.Icon className="w-3.5 h-3.5 text-[#4ade80]/70 shrink-0" strokeWidth={1.8} />
                <span className="text-white/45 text-[10px] font-medium">{p.text}</span>
              </div>
            ))}
          </motion.div>
        )}

        {/* Card */}
        <div className="glass-dark rounded-3xl p-6 border border-[rgba(74,222,128,0.15)] shadow-[0_0_40px_rgba(74,222,128,0.07)]">

          <AnimatePresence mode="wait">

            {/* ─── Step 1: Phone ─────────────────────────────────────── */}
            {step === "phone" && (
              <motion.div
                key="phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-4"
              >
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Display Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your trading name"
                    maxLength={24}
                    className="bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl px-4 py-3 text-white placeholder-white/15 focus:outline-none focus:border-[rgba(74,222,128,0.45)] focus:bg-[rgba(74,222,128,0.07)] transition-all text-sm"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Phone Number</label>
                  <div className="flex gap-2">
                    {/* Country code */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowCountry(v => !v)}
                        className="h-full px-3 py-3 bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl text-white text-sm font-semibold flex items-center gap-1.5 hover:border-[rgba(74,222,128,0.3)] transition-colors whitespace-nowrap"
                      >
                        <span>{countryCode.flag}</span>
                        <span className="text-white/60">{countryCode.code}</span>
                      </button>
                      <AnimatePresence>
                        {showCountry && (
                          <motion.div
                            initial={{ opacity: 0, y: -6, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.97 }}
                            className="absolute top-full mt-1 left-0 z-50 bg-[#0a1a0f] border border-[rgba(74,222,128,0.2)] rounded-xl shadow-2xl overflow-hidden w-36"
                          >
                            {COUNTRY_CODES.map(cc => (
                              <button
                                key={cc.code}
                                type="button"
                                onClick={() => { setCountryCode(cc); setShowCountry(false); }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[rgba(74,222,128,0.08)] text-white/70 text-xs transition-colors"
                              >
                                <span>{cc.flag}</span>
                                <span className="font-semibold">{cc.code}</span>
                                <span className="text-white/35 ml-auto">{cc.label}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/[^\d\s\-()]/g, ""))}
                      placeholder="555 012 3456"
                      className="flex-1 bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl px-4 py-3 text-white placeholder-white/15 focus:outline-none focus:border-[rgba(74,222,128,0.45)] focus:bg-[rgba(74,222,128,0.07)] transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Referral code toggle */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowReferral(v => !v)}
                    className="flex items-center gap-2 text-[#4ade80]/60 hover:text-[#4ade80] text-xs font-semibold transition-colors"
                  >
                    <Gift className="w-3.5 h-3.5" strokeWidth={2} />
                    {showReferral ? "Hide referral code" : "Have a referral code? Get 10% off Advanced"}
                  </button>
                  <AnimatePresence>
                    {showReferral && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <input
                          type="text"
                          value={referralCode}
                          onChange={e => setReferralCode(e.target.value.toUpperCase())}
                          placeholder="TRADO-XXXXXX"
                          className="w-full mt-2 bg-[rgba(251,191,36,0.05)] border border-[rgba(251,191,36,0.2)] rounded-xl px-4 py-2.5 text-[#fbbf24] placeholder-white/15 focus:outline-none focus:border-[rgba(251,191,36,0.45)] transition-all text-sm font-mono tracking-widest"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Error */}
                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-amber-400 text-xs bg-amber-400/[0.08] rounded-xl px-3 py-2 border border-amber-400/20">
                    {error}
                  </motion.p>
                )}

                <Button variant="primary" size="lg" className="w-full" disabled={loading} onClick={handleSendOTP}>
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending OTP...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Phone className="w-4 h-4" strokeWidth={2} />
                      Send OTP
                    </span>
                  )}
                </Button>

                <div className="relative flex items-center gap-3">
                  <div className="flex-1 h-px bg-white/[0.06]" />
                  <span className="text-white/20 text-[10px] uppercase tracking-widest">or</span>
                  <div className="flex-1 h-px bg-white/[0.06]" />
                </div>

                <button
                  type="button"
                  onClick={handleGuest}
                  className="w-full py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-white/40 hover:text-white/65 hover:bg-white/[0.05] text-sm font-medium transition-all"
                >
                  Continue as Guest
                </button>
              </motion.div>
            )}

            {/* ─── Step 2: OTP ───────────────────────────────────────── */}
            {step === "otp" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-5"
              >
                <div className="text-center">
                  <div className="w-14 h-14 rounded-full bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.25)] flex items-center justify-center mx-auto mb-3">
                    <Phone className="w-6 h-6 text-[#4ade80]" strokeWidth={1.5} />
                  </div>
                  <p className="text-white font-bold text-sm">OTP sent to</p>
                  <p className="text-[#4ade80] text-sm font-black mt-0.5">{fullPhone}</p>
                  <button
                    type="button"
                    onClick={() => { setStep("phone"); setOtp([]); setError(null); }}
                    className="text-white/30 text-xs mt-1 hover:text-white/55 transition-colors"
                  >
                    Change number
                  </button>
                </div>

                {/* OTP boxes */}
                <OTPInput value={otp} onChange={setOtp} />

                {/* Demo OTP notice */}
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[rgba(251,191,36,0.07)] border border-[rgba(251,191,36,0.2)]">
                  <div className="w-6 h-6 rounded-full bg-[rgba(251,191,36,0.15)] flex items-center justify-center shrink-0 text-xs">⚡</div>
                  <div>
                    <p className="text-[10px] font-black text-amber-400/80 uppercase tracking-widest">Demo Mode — OTP</p>
                    <p className="text-amber-300 font-black text-xl tracking-[0.22em] mt-0.5">{generatedOtp}</p>
                    <p className="text-white/25 text-[9px] mt-0.5">In production this would be sent via SMS</p>
                  </div>
                </div>

                {error && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="text-red-400 text-xs bg-red-400/[0.08] rounded-xl px-3 py-2 border border-red-400/20 text-center">
                    {error}
                  </motion.p>
                )}

                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={loading || !otpComplete}
                  onClick={handleVerify}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Verifying...
                    </span>
                  ) : "Verify & Enter App →"}
                </Button>

                <div className="text-center">
                  {canResend ? (
                    <button
                      type="button"
                      onClick={handleResend}
                      className="flex items-center gap-1.5 text-[#4ade80] text-xs font-bold mx-auto hover:text-[#4ade80]/80 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" strokeWidth={2} />
                      Resend OTP
                    </button>
                  ) : (
                    <p className="text-white/25 text-xs">Resend in {resendTimer}s</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-white/12 text-xs text-center mt-4 leading-relaxed font-normal">
          No real money involved. Educational platform only.
        </p>
      </motion.div>
    </div>
  );
}
