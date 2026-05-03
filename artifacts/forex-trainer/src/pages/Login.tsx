import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone, Mail, Lock, User, Zap, Unlock, BarChart2, Users,
  Gift, RefreshCw, Eye, EyeOff, Check, AlertCircle, ChevronLeft, KeyRound
} from "lucide-react";
import { Button, Fireflies, TradolingoLogo } from "../components/shared";
import { loginUser, type UserProfile } from "../lib/api";
import { setReferredBy } from "../utils/referral";

// ─── Account Registry (localStorage) ──────────────────────────────────────────

interface Account {
  id:        number;
  username:  string;
  email:     string;
  phone:     string;
  password:  string;
  createdAt: string;
}

const ACCOUNTS_KEY = "tradolingo_accounts";

function getAccounts(): Account[] {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "[]"); } catch { return []; }
}
function saveAccounts(accounts: Account[]): void {
  try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch {}
}
function normalizeEmail(e: string): string { return e.trim().toLowerCase(); }
function normalizePhone(p: string): string { return p.replace(/\D/g, ""); }
function findByEmail(email: string): Account | null {
  return getAccounts().find(a => normalizeEmail(a.email) === normalizeEmail(email)) ?? null;
}
function findByPhone(phone: string): Account | null {
  return getAccounts().find(a => normalizePhone(a.phone) === normalizePhone(phone)) ?? null;
}
function createAccount(data: Omit<Account, "id" | "createdAt">): Account {
  const accounts = getAccounts();
  const account: Account = { ...data, id: Date.now(), createdAt: new Date().toISOString() };
  accounts.push(account);
  saveAccounts(accounts);
  return account;
}

// ─── Types ────────────────────────────────────────────────────────────────────

type AuthMode = "choose" | "register-form" | "register-otp" | "login-email" | "login-phone" | "login-otp";

const COUNTRY_CODES = [
  { code: "+1",   flag: "🇺🇸", label: "US" },
  { code: "+44",  flag: "🇬🇧", label: "UK" },
  { code: "+91",  flag: "🇮🇳", label: "IN" },
  { code: "+971", flag: "🇦🇪", label: "AE" },
  { code: "+234", flag: "🇳🇬", label: "NG" },
  { code: "+55",  flag: "🇧🇷", label: "BR" },
  { code: "+81",  flag: "🇯🇵", label: "JP" },
  { code: "+86",  flag: "🇨🇳", label: "CN" },
  { code: "+49",  flag: "🇩🇪", label: "DE" },
  { code: "+33",  flag: "🇫🇷", label: "FR" },
];

function genOTP(): string { return String(Math.floor(100000 + Math.random() * 900000)); }

// ─── OTP Input ────────────────────────────────────────────────────────────────

function OTPInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const handleChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...value]; next[i] = digit; onChange(next);
    if (digit && i < 5) refs.current[i + 1]?.focus();
  };
  const handleKey = (i: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus();
  };
  const handlePaste = (e: React.ClipboardEvent) => {
    const p = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (p.length === 6) { onChange(p.split("")); refs.current[5]?.focus(); }
  };
  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <input key={i} ref={el => { refs.current[i] = el; }}
          type="text" inputMode="numeric" maxLength={1} value={value[i] ?? ""}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKey(i, e)} onPaste={handlePaste}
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

// ─── Input Field ──────────────────────────────────────────────────────────────

function Field({ label, icon: Icon, type, value, onChange, placeholder, maxLength, suffix, error }: {
  label: string; icon: typeof User; type?: string; value: string;
  onChange: (v: string) => void; placeholder: string; maxLength?: number;
  suffix?: React.ReactNode; error?: boolean;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">{label}</label>
      <div className={`flex items-center gap-2 border rounded-xl px-4 py-3 transition-all ${
        error ? "bg-[rgba(248,113,113,0.05)] border-[rgba(248,113,113,0.3)]"
               : "bg-[rgba(74,222,128,0.04)] border-[rgba(74,222,128,0.12)] focus-within:border-[rgba(74,222,128,0.45)] focus-within:bg-[rgba(74,222,128,0.07)]"
      }`}>
        <Icon className="w-4 h-4 text-white/20 shrink-0" strokeWidth={1.8} />
        <input
          type={isPassword && !show ? "password" : (type ?? "text")}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          autoCapitalize="none"
          autoCorrect="off"
          className="flex-1 bg-transparent text-white placeholder-white/15 focus:outline-none text-sm"
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(v => !v)} className="text-white/25 hover:text-white/55 transition-colors">
            {show ? <EyeOff className="w-4 h-4" strokeWidth={1.8} /> : <Eye className="w-4 h-4" strokeWidth={1.8} />}
          </button>
        )}
        {suffix}
      </div>
    </div>
  );
}

// ─── Error banner ─────────────────────────────────────────────────────────────

function ErrorBanner({ msg }: { msg: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-2 p-3 rounded-xl bg-[rgba(248,113,113,0.08)] border border-[rgba(248,113,113,0.25)] text-[#f87171] text-xs">
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
      <span>{msg}</span>
    </motion.div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ─── Main Login Component ─────────────────────────────────────────────────────

export default function Login({ onLogin }: { onLogin: (user: UserProfile) => void }) {
  const [mode,          setMode]         = useState<AuthMode>("choose");
  // Registration fields
  const [regName,       setRegName]      = useState("");
  const [regEmail,      setRegEmail]     = useState("");
  const [regPhone,      setRegPhone]     = useState("");
  const [regPassword,   setRegPassword]  = useState("");
  const [regPassword2,  setRegPassword2] = useState("");
  const [referralCode,  setReferralCode] = useState("");
  const [showReferral,  setShowReferral] = useState(false);
  const [countryCode,   setCountryCode]  = useState(COUNTRY_CODES[0]);
  const [showCountry,   setShowCountry]  = useState(false);
  // Login Email fields
  const [loginEmail,    setLoginEmail]   = useState("");
  const [loginPassword, setLoginPassword]= useState("");
  // Login Phone field
  const [loginPhone,    setLoginPhone]   = useState("");
  const [loginCC,       setLoginCC]      = useState(COUNTRY_CODES[0]);
  const [showLoginCC,   setShowLoginCC]  = useState(false);
  // OTP
  const [otp,           setOtp]          = useState<string[]>([]);
  const [generatedOtp,  setGeneratedOtp] = useState("");
  const [resendTimer,   setResendTimer]  = useState(30);
  const [canResend,     setCanResend]    = useState(false);
  // State
  const [error,         setError]        = useState<string | null>(null);
  const [loading,       setLoading]      = useState(false);
  const [fieldErrors,   setFieldErrors]  = useState<Record<string, boolean>>({});

  // OTP countdown
  useEffect(() => {
    if (mode !== "register-otp" && mode !== "login-otp") return;
    setResendTimer(30); setCanResend(false);
    const iv = setInterval(() => {
      setResendTimer(t => { if (t <= 1) { setCanResend(true); clearInterval(iv); return 0; } return t - 1; });
    }, 1000);
    return () => clearInterval(iv);
  }, [mode]);

  const completeLogin = async (identifier: string, account: Account) => {
    try { localStorage.setItem("tradolingo_username", account.username); } catch {}
    setLoading(true);
    try {
      const user = await loginUser(identifier);
      onLogin({ ...user, email: account.email });
    } catch {
      setTimeout(() => onLogin({ id: account.id, email: account.email, xp: 0, streak: 0 }), 400);
    } finally { setLoading(false); }
  };

  // ── Registration ─────────────────────────────────────────────────────────────

  const handleRegisterSubmit = () => {
    const errors: Record<string, boolean> = {};
    if (!regName.trim() || regName.trim().length < 2) errors.name = true;
    if (!regEmail.trim() || !regEmail.includes("@")) errors.email = true;
    if (!regPhone.trim() || regPhone.replace(/\D/g, "").length < 7) errors.phone = true;
    if (regPassword.length < 6) errors.password = true;
    if (regPassword !== regPassword2) errors.password2 = true;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) { setError("Please fix the fields highlighted above."); return; }

    // Duplicate checks
    if (findByEmail(regEmail)) {
      setError("An account with this email already exists. Try logging in instead.");
      setFieldErrors({ email: true }); return;
    }
    if (findByPhone(`${countryCode.code}${regPhone}`)) {
      setError("An account with this phone number already exists. Try logging in instead.");
      setFieldErrors({ phone: true }); return;
    }

    if (referralCode.trim()) setReferredBy(referralCode.trim().toUpperCase());
    setError(null);
    const code = genOTP();
    setGeneratedOtp(code);
    setLoading(true);
    setTimeout(() => { setLoading(false); setMode("register-otp"); }, 800);
  };

  const handleRegisterVerify = async () => {
    const entered = otp.join("");
    if (entered.length < 6) { setError("Enter all 6 digits."); return; }
    if (entered !== generatedOtp) { setError("Incorrect OTP. Use the demo code shown below."); return; }
    setError(null);
    const account = createAccount({
      username: regName.trim(),
      email: normalizeEmail(regEmail),
      phone: `${countryCode.code}${regPhone}`,
      password: regPassword,
    });
    await completeLogin(regPhone, account);
  };

  // ── Login Email ──────────────────────────────────────────────────────────────

  const handleLoginEmail = async () => {
    if (!loginEmail.trim() || !loginEmail.includes("@")) { setError("Enter a valid email address."); return; }
    if (!loginPassword.trim()) { setError("Enter your password."); return; }
    setError(null); setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const account = findByEmail(loginEmail);
    if (!account) { setError("No account found with this email. Create one instead."); setLoading(false); return; }
    if (account.password !== loginPassword) { setError("Incorrect password. Try again."); setLoading(false); return; }
    await completeLogin(loginEmail, account);
  };

  // ── Login Phone ──────────────────────────────────────────────────────────────

  const handleLoginPhoneSubmit = () => {
    if (!loginPhone.trim() || loginPhone.replace(/\D/g, "").length < 7) { setError("Enter a valid phone number."); return; }
    const fullPhone = `${loginCC.code}${loginPhone}`;
    const account = findByPhone(fullPhone);
    if (!account) { setError("No account found with this number. Create one instead."); return; }
    setError(null);
    const code = genOTP(); setGeneratedOtp(code);
    setLoading(true);
    setTimeout(() => { setLoading(false); setMode("login-otp"); }, 800);
  };

  const handleLoginOtpVerify = async () => {
    const entered = otp.join("");
    if (entered.length < 6) { setError("Enter all 6 digits."); return; }
    if (entered !== generatedOtp) { setError("Incorrect OTP."); return; }
    setError(null);
    const fullPhone = `${loginCC.code}${loginPhone}`;
    const account = findByPhone(fullPhone);
    if (!account) { setError("Account not found. Something went wrong."); return; }
    await completeLogin(loginPhone, account);
  };

  const handleResend = () => {
    if (!canResend) return;
    setGeneratedOtp(genOTP()); setOtp([]); setCanResend(false); setResendTimer(30);
  };

  const handleGuest = () => onLogin({ id: 0, email: "guest@tradolingo.app", xp: 0, streak: 0 });

  const go = (m: AuthMode) => { setMode(m); setError(null); setOtp([]); setFieldErrors({}); };

  const isRegOtp = mode === "register-otp";
  const isLoginOtp = mode === "login-otp";

  const phoneForDisplay = isRegOtp
    ? `${countryCode.code} ${regPhone}`
    : `${loginCC.code} ${loginPhone}`;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden bg-[#040c0a]">
      <Fireflies count={40} />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl opacity-[0.06]"
          style={{ background: "radial-gradient(ellipse, #4ade80 0%, #22d3ee 60%, transparent 80%)" }} />
        <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: "linear-gradient(rgba(74,222,128,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.5) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.45, delay: 0.1 }}
            className="flex items-center justify-center gap-2 mb-2">
            <TradolingoLogo size={34} />
            <span className="text-white text-2xl font-black">Tradolingo</span>
          </motion.div>
          <p className="text-white/30 text-sm font-normal">
            {mode === "choose"        ? "Create an account or sign in" :
             mode === "register-form" ? "Create your account" :
             mode === "register-otp"  ? "Verify your phone number" :
             mode === "login-email"   ? "Sign in with Email" :
             mode === "login-phone"   ? "Sign in with Phone" :
                                        "Verify your phone number"}
          </p>
        </div>

        {/* Back button for non-choose modes */}
        {mode !== "choose" && (
          <button onClick={() => go(mode === "register-otp" ? "register-form" : mode === "login-otp" ? "login-phone" : "choose")}
            className="flex items-center gap-1.5 text-white/30 hover:text-white/60 text-xs font-medium mb-4 transition-colors">
            <ChevronLeft className="w-4 h-4" strokeWidth={2} /> Back
          </button>
        )}

        {/* Card */}
        <div className="glass-dark rounded-3xl p-5 sm:p-6 border border-[rgba(74,222,128,0.15)] shadow-[0_0_40px_rgba(74,222,128,0.07)]">
          <AnimatePresence mode="wait">

            {/* ── CHOOSE ──────────────────────────────────────────────── */}
            {mode === "choose" && (
              <motion.div key="choose" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                className="flex flex-col gap-3">

                {/* Perks */}
                <div className="grid grid-cols-2 gap-2 mb-1">
                  {[
                    { icon: "📖", text: "Story-driven lessons"   },
                    { icon: "⚔️", text: "Battle Arena modes"     },
                    { icon: "🏆", text: "League rankings"        },
                    { icon: "💹", text: "Trading simulations"    },
                  ].map(p => (
                    <div key={p.text} className="flex items-center gap-2 bg-[rgba(74,222,128,0.05)] border border-[rgba(74,222,128,0.1)] rounded-xl px-3 py-2">
                      <span className="text-sm shrink-0">{p.icon}</span>
                      <span className="text-white/40 text-[10px] font-medium">{p.text}</span>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-white/[0.06] my-1" />

                {/* New account */}
                <button onClick={() => go("register-form")}
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-[rgba(74,222,128,0.12)] to-[rgba(34,211,238,0.07)] border border-[rgba(74,222,128,0.28)] hover:border-[rgba(74,222,128,0.5)] transition-all group text-left">
                  <div className="w-10 h-10 rounded-xl bg-[rgba(74,222,128,0.15)] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-[#4ade80]" strokeWidth={2} />
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-bold text-sm">Create Account</div>
                    <div className="text-white/35 text-[11px] mt-0.5">New to Tradolingo? Start here.</div>
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest bg-[rgba(74,222,128,0.15)] text-[#4ade80] px-2 py-0.5 rounded-full">Free</span>
                </button>

                {/* Login Email */}
                <button onClick={() => go("login-email")}
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.18] hover:bg-white/[0.05] transition-all text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-white/40" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="text-white font-bold text-sm">Log In with Email</div>
                    <div className="text-white/30 text-[11px] mt-0.5">Email address + password</div>
                  </div>
                </button>

                {/* Login Phone */}
                <button onClick={() => go("login-phone")}
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.18] hover:bg-white/[0.05] transition-all text-left">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-white/40" strokeWidth={1.8} />
                  </div>
                  <div>
                    <div className="text-white font-bold text-sm">Log In with Phone</div>
                    <div className="text-white/30 text-[11px] mt-0.5">Phone number + OTP</div>
                  </div>
                </button>

                <div className="relative flex items-center gap-3">
                  <div className="flex-1 h-px bg-white/[0.06]" />
                  <span className="text-white/20 text-[10px] uppercase tracking-widest">or</span>
                  <div className="flex-1 h-px bg-white/[0.06]" />
                </div>

                <button type="button" onClick={handleGuest}
                  className="w-full py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-white/35 hover:text-white/55 text-sm font-medium transition-all">
                  Continue as Guest (no account)
                </button>
              </motion.div>
            )}

            {/* ── REGISTER FORM ────────────────────────────────────────── */}
            {mode === "register-form" && (
              <motion.div key="register" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }}
                className="flex flex-col gap-3.5">

                {/* Account linking notice */}
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[rgba(74,222,128,0.06)] border border-[rgba(74,222,128,0.15)]">
                  <KeyRound className="w-4 h-4 text-[#4ade80]/70 shrink-0" strokeWidth={1.8} />
                  <p className="text-white/45 text-[11px] leading-snug">Your account links <span className="text-[#4ade80]">username, email, and phone</span> so you can log in any way.</p>
                </div>

                {/* Username */}
                <Field label="Display Name" icon={User} value={regName} onChange={setRegName}
                  placeholder="Your trading name" maxLength={24} error={fieldErrors.name} />

                {/* Email */}
                <Field label="Email Address" icon={Mail} type="email" value={regEmail} onChange={setRegEmail}
                  placeholder="you@example.com" error={fieldErrors.email} />

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="relative">
                      <button type="button" onClick={() => setShowCountry(v => !v)}
                        className="h-full px-3 py-3 bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl text-white text-sm font-semibold flex items-center gap-1.5 hover:border-[rgba(74,222,128,0.3)] transition-colors whitespace-nowrap">
                        <span>{countryCode.flag}</span>
                        <span className="text-white/60 text-xs">{countryCode.code}</span>
                      </button>
                      <AnimatePresence>
                        {showCountry && (
                          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                            className="absolute top-full mt-1 left-0 z-50 bg-[#0a1a0f] border border-[rgba(74,222,128,0.2)] rounded-xl shadow-2xl overflow-hidden w-36">
                            {COUNTRY_CODES.map(cc => (
                              <button key={cc.code} type="button"
                                onClick={() => { setCountryCode(cc); setShowCountry(false); }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[rgba(74,222,128,0.08)] text-white/70 text-xs transition-colors">
                                <span>{cc.flag}</span><span className="font-semibold">{cc.code}</span>
                                <span className="text-white/35 ml-auto">{cc.label}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <input type="tel" value={regPhone} onChange={e => setRegPhone(e.target.value.replace(/[^\d\s\-()]/g, ""))}
                      placeholder="555 012 3456"
                      className={`flex-1 border rounded-xl px-4 py-3 text-white placeholder-white/15 focus:outline-none transition-all text-sm ${
                        fieldErrors.phone
                          ? "bg-[rgba(248,113,113,0.05)] border-[rgba(248,113,113,0.3)]"
                          : "bg-[rgba(74,222,128,0.04)] border-[rgba(74,222,128,0.12)] focus:border-[rgba(74,222,128,0.45)]"
                      }`}
                    />
                  </div>
                </div>

                {/* Password */}
                <Field label="Password" icon={Lock} type="password" value={regPassword} onChange={setRegPassword}
                  placeholder="Min. 6 characters" error={fieldErrors.password} />
                <Field label="Confirm Password" icon={Lock} type="password" value={regPassword2} onChange={setRegPassword2}
                  placeholder="Repeat password" error={fieldErrors.password2} />

                {/* Referral */}
                <div>
                  <button type="button" onClick={() => setShowReferral(v => !v)}
                    className="flex items-center gap-2 text-[#4ade80]/50 hover:text-[#4ade80] text-xs font-semibold transition-colors">
                    <Gift className="w-3.5 h-3.5" strokeWidth={2} />
                    {showReferral ? "Hide referral code" : "Have a referral code? Get 10% off Advanced"}
                  </button>
                  <AnimatePresence>
                    {showReferral && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <input type="text" value={referralCode} onChange={e => setReferralCode(e.target.value.toUpperCase())}
                          placeholder="TRADO-XXXXXX"
                          className="w-full mt-2 bg-[rgba(251,191,36,0.05)] border border-[rgba(251,191,36,0.2)] rounded-xl px-4 py-2.5 text-[#fbbf24] placeholder-white/15 focus:outline-none focus:border-[rgba(251,191,36,0.45)] transition-all text-sm font-mono tracking-widest"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {error && <ErrorBanner msg={error} />}

                <Button variant="primary" size="lg" className="w-full mt-1" disabled={loading} onClick={handleRegisterSubmit}>
                  {loading ? <span className="flex items-center gap-2"><Spinner />Sending OTP...</span>
                           : <span className="flex items-center gap-2"><Phone className="w-4 h-4" strokeWidth={2} />Verify Phone & Create Account</span>}
                </Button>
              </motion.div>
            )}

            {/* ── REGISTER / LOGIN OTP ──────────────────────────────────── */}
            {(isRegOtp || isLoginOtp) && (
              <motion.div key="otp" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }}
                className="flex flex-col gap-5">
                <div className="text-center">
                  <div className="w-14 h-14 rounded-full bg-[rgba(74,222,128,0.12)] border border-[rgba(74,222,128,0.25)] flex items-center justify-center mx-auto mb-3">
                    <Phone className="w-6 h-6 text-[#4ade80]" strokeWidth={1.5} />
                  </div>
                  <p className="text-white font-bold text-sm">OTP sent to</p>
                  <p className="text-[#4ade80] text-sm font-black mt-0.5">{phoneForDisplay}</p>
                  <button type="button"
                    onClick={() => go(isRegOtp ? "register-form" : "login-phone")}
                    className="text-white/30 text-xs mt-1 hover:text-white/55 transition-colors">
                    Change number
                  </button>
                </div>
                <OTPInput value={otp} onChange={setOtp} />
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[rgba(251,191,36,0.07)] border border-[rgba(251,191,36,0.2)]">
                  <div className="w-6 h-6 rounded-full bg-[rgba(251,191,36,0.15)] flex items-center justify-center shrink-0 text-xs">⚡</div>
                  <div>
                    <p className="text-[10px] font-black text-amber-400/80 uppercase tracking-widest">Demo Mode — OTP</p>
                    <p className="text-amber-300 font-black text-xl tracking-[0.22em] mt-0.5">{generatedOtp}</p>
                    <p className="text-white/25 text-[9px] mt-0.5">In production this would be sent via SMS</p>
                  </div>
                </div>
                {error && <ErrorBanner msg={error} />}
                <Button variant="primary" size="lg" className="w-full"
                  disabled={loading || otp.filter(Boolean).length < 6}
                  onClick={isRegOtp ? handleRegisterVerify : handleLoginOtpVerify}>
                  {loading ? <span className="flex items-center gap-2"><Spinner />Verifying...</span>
                           : (isRegOtp ? "Create Account & Enter →" : "Verify & Sign In →")}
                </Button>
                <div className="text-center">
                  {canResend ? (
                    <button type="button" onClick={handleResend}
                      className="flex items-center gap-1.5 text-[#4ade80] text-xs font-bold mx-auto">
                      <RefreshCw className="w-3 h-3" strokeWidth={2} /> Resend OTP
                    </button>
                  ) : (
                    <p className="text-white/25 text-xs">Resend in {resendTimer}s</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* ── LOGIN EMAIL ───────────────────────────────────────────── */}
            {mode === "login-email" && (
              <motion.div key="login-email" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }}
                className="flex flex-col gap-4">
                <Field label="Email Address" icon={Mail} type="email" value={loginEmail} onChange={setLoginEmail}
                  placeholder="you@example.com" />
                <Field label="Password" icon={Lock} type="password" value={loginPassword} onChange={setLoginPassword}
                  placeholder="Your password" />
                {error && <ErrorBanner msg={error} />}
                <Button variant="primary" size="lg" className="w-full" disabled={loading} onClick={handleLoginEmail}>
                  {loading ? <span className="flex items-center gap-2"><Spinner />Signing in...</span>
                           : <span className="flex items-center gap-2"><Mail className="w-4 h-4" strokeWidth={2} />Sign In with Email</span>}
                </Button>
                <div className="text-center">
                  <button type="button" onClick={() => go("register-form")}
                    className="text-[#4ade80]/60 text-xs hover:text-[#4ade80] transition-colors font-medium">
                    No account? Create one →
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── LOGIN PHONE ───────────────────────────────────────────── */}
            {mode === "login-phone" && (
              <motion.div key="login-phone" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }}
                className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Phone Number</label>
                  <div className="flex gap-2">
                    <div className="relative">
                      <button type="button" onClick={() => setShowLoginCC(v => !v)}
                        className="h-full px-3 py-3 bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl text-white text-sm font-semibold flex items-center gap-1.5 hover:border-[rgba(74,222,128,0.3)] transition-colors whitespace-nowrap">
                        <span>{loginCC.flag}</span>
                        <span className="text-white/60 text-xs">{loginCC.code}</span>
                      </button>
                      <AnimatePresence>
                        {showLoginCC && (
                          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                            className="absolute top-full mt-1 left-0 z-50 bg-[#0a1a0f] border border-[rgba(74,222,128,0.2)] rounded-xl shadow-2xl overflow-hidden w-36">
                            {COUNTRY_CODES.map(cc => (
                              <button key={cc.code} type="button"
                                onClick={() => { setLoginCC(cc); setShowLoginCC(false); }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[rgba(74,222,128,0.08)] text-white/70 text-xs transition-colors">
                                <span>{cc.flag}</span><span className="font-semibold">{cc.code}</span>
                                <span className="text-white/35 ml-auto">{cc.label}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <input type="tel" value={loginPhone} onChange={e => setLoginPhone(e.target.value.replace(/[^\d\s\-()]/g, ""))}
                      placeholder="555 012 3456"
                      className="flex-1 bg-[rgba(74,222,128,0.04)] border border-[rgba(74,222,128,0.12)] rounded-xl px-4 py-3 text-white placeholder-white/15 focus:outline-none focus:border-[rgba(74,222,128,0.45)] transition-all text-sm"
                    />
                  </div>
                </div>
                {error && <ErrorBanner msg={error} />}
                <Button variant="primary" size="lg" className="w-full" disabled={loading} onClick={handleLoginPhoneSubmit}>
                  {loading ? <span className="flex items-center gap-2"><Spinner />Sending OTP...</span>
                           : <span className="flex items-center gap-2"><Phone className="w-4 h-4" strokeWidth={2} />Send OTP</span>}
                </Button>
                <div className="text-center">
                  <button type="button" onClick={() => go("register-form")}
                    className="text-[#4ade80]/60 text-xs hover:text-[#4ade80] transition-colors font-medium">
                    No account? Create one →
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        <p className="text-white/12 text-xs text-center mt-4 leading-relaxed">
          Educational platform only. No real money involved.
        </p>
      </motion.div>
    </div>
  );
}
