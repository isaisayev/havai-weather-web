"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/context";
import { supabase } from "@/lib/supabase";
import {
  CloudSun, Mail, Lock, Eye, EyeOff, User,
  ArrowRight, Sparkles, Globe,
} from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: EASE },
});

type Tab = "login" | "register";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://weathermind-nu.vercel.app";

function Field({
  icon: Icon, type = "text", placeholder, value, onChange, right,
}: {
  icon: React.ElementType; type?: string; placeholder: string;
  value: string; onChange: (v: string) => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="relative">
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: "rgba(255,255,255,0.28)" }}>
        <Icon size={15} strokeWidth={1.8} />
      </div>
      <input
        type={type} placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={type === "password" ? "current-password" : "off"}
        className="w-full pl-10 pr-10 py-3 rounded-xl text-sm outline-none transition-all duration-200"
        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)",
          color: "rgba(238,242,255,0.88)" }}
        onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(75,142,239,0.55)"; e.currentTarget.style.background = "rgba(75,142,239,0.06)"; }}
        onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
      />
      {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
    </div>
  );
}

export default function AuthPage() {
  const { lang, setLang, demoLogin } = useApp();
  const router = useRouter();

  const [tab, setTab]         = useState<Tab>("login");
  const [email, setEmail]     = useState("");
  const [name, setName]       = useState("");
  const [pw, setPw]           = useState("");
  const [showPw, setShowPw]   = useState(false);
  const [error, setError]     = useState("");
  const [info, setInfo]       = useState("");
  const [loading, setLoading] = useState(false);
  const az = lang === "az";

  /* ── Real Supabase login ──────────────────────────────────────────── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setInfo("");
    if (!email) { setError(az ? "E-poçt daxil edin" : "Enter your email"); return; }
    if (!pw)    { setError(az ? "Şifrə daxil edin"  : "Enter your password"); return; }

    setLoading(true);
    try {
      if (tab === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password: pw });
        if (err) throw err;
        router.push("/hava");
      } else {
        const { error: err } = await supabase.auth.signUp({
          email, password: pw,
          options: {
            data: { full_name: name || email.split("@")[0] },
            emailRedirectTo: `${APP_URL}/sso-callback`,
          },
        });
        if (err) throw err;
        setInfo(az
          ? "Qeydiyyat uğurlu! E-poçtunuzu yoxlayın (təsdiq linki göndərildi)."
          : "Registration successful! Check your email to confirm your account.");
      }
    } catch (err: any) {
      const msg = err?.message ?? "";
      if (msg.includes("Invalid login")) {
        setError(az ? "E-poçt və ya şifrə səhvdir." : "Invalid email or password.");
      } else if (msg.includes("already registered")) {
        setError(az ? "Bu e-poçt artıq qeydiyyatdan keçib." : "Email already registered. Sign in instead.");
      } else if (msg.includes("Password should be")) {
        setError(az ? "Şifrə ən az 6 simvol olmalıdır." : "Password must be at least 6 characters.");
      } else {
        setError(msg || (az ? "Xəta baş verdi." : "An error occurred."));
      }
    } finally {
      setLoading(false);
    }
  }

  /* ── Google OAuth ─────────────────────────────────────────────────── */
  async function handleGoogle() {
    setLoading(true); setError("");
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${APP_URL}/sso-callback` },
    });
    if (err) { setError(err.message); setLoading(false); }
  }

  /* ── Demo login (test) ────────────────────────────────────────────── */
  async function handleDemo(plan: "free" | "premium" = "free") {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    demoLogin("demo@havai.app", plan === "premium" ? "Demo Premium" : "Demo İstifadəçi", plan);
    router.push("/hava");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <motion.div animate={{ scale:[1,1.12,1], opacity:[0.18,0.32,0.18] }}
          transition={{ duration:10, repeat:Infinity, ease:"easeInOut" }}
          style={{ position:"absolute", width:700, height:700, left:"50%", top:"-10%",
            transform:"translateX(-50%)",
            background:"radial-gradient(circle, rgba(75,142,239,0.22) 0%, transparent 65%)" }} />
        <motion.div animate={{ scale:[1,1.08,1], opacity:[0.12,0.22,0.12] }}
          transition={{ duration:14, repeat:Infinity, ease:"easeInOut", delay:3 }}
          style={{ position:"absolute", width:400, height:400, right:"-5%", bottom:"10%",
            background:"radial-gradient(circle, rgba(129,140,248,0.20) 0%, transparent 65%)" }} />
      </div>

      <div className="w-full max-w-sm relative z-10">

        {/* Logo */}
        <motion.div {...fadeUp(0)} className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background:"linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow:"0 0 24px rgba(75,142,239,0.45)" }}>
              <CloudSun size={20} className="text-white" strokeWidth={1.6} />
            </div>
            <span className="text-2xl font-bold tracking-tight"
              style={{ color:"rgba(238,242,255,0.92)", fontFamily:"var(--font-playfair),serif" }}>
              HAVAİ
            </span>
          </Link>

          {/* Tab switcher */}
          <div className="flex p-1 rounded-2xl w-full"
            style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)" }}>
            {(["login","register"] as Tab[]).map((t) => (
              <button key={t} onClick={() => { setTab(t); setError(""); setInfo(""); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200"
                style={tab===t
                  ? { background:"rgba(75,142,239,0.18)", border:"1px solid rgba(75,142,239,0.28)", color:"rgba(186,218,255,0.92)" }
                  : { background:"transparent", border:"1px solid transparent", color:"rgba(255,255,255,0.38)" }}>
                {t==="login" ? (az?"Giriş":"Sign In") : (az?"Qeydiyyat":"Register")}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Card */}
        <motion.div {...fadeUp(0.06)}>
          <div className="rounded-2xl p-6"
            style={{ background:"rgba(8,13,34,0.88)", border:"1px solid rgba(75,142,239,0.16)",
              backdropFilter:"blur(20px)", boxShadow:"0 24px 64px rgba(0,0,0,0.5)" }}>

            <AnimatePresence mode="wait">
              <motion.form key={tab}
                initial={{ opacity:0, x: tab==="login" ? -12 : 12 }}
                animate={{ opacity:1, x:0 }}
                exit={{ opacity:0, x: tab==="login" ? 12 : -12 }}
                transition={{ duration:0.22, ease:EASE }}
                onSubmit={handleSubmit} className="space-y-3">

                {tab==="register" && (
                  <Field icon={User} placeholder={az?"Ad Soyad":"Full name"}
                    value={name} onChange={setName} />
                )}

                <Field icon={Mail} type="email"
                  placeholder={az?"E-poçt ünvanı":"Email address"}
                  value={email} onChange={(v) => { setEmail(v); setError(""); }} />

                <Field icon={Lock} type={showPw?"text":"password"}
                  placeholder={az?"Şifrə (min. 6 simvol)":"Password (min. 6 chars)"}
                  value={pw} onChange={setPw}
                  right={
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="cursor-pointer" style={{ color:"rgba(255,255,255,0.28)" }}>
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  } />

                {error && (
                  <p className="text-xs text-center" style={{ color:"rgba(252,165,165,0.85)" }}>⚠ {error}</p>
                )}
                {info && (
                  <p className="text-xs text-center" style={{ color:"rgba(134,239,172,0.90)" }}>✓ {info}</p>
                )}

                <motion.button type="submit" disabled={loading}
                  whileHover={{ scale:1.01 }} whileTap={{ scale:0.98 }}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white cursor-pointer transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ background:"linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow:"0 4px 20px rgba(75,142,239,0.35)" }}>
                  {loading
                    ? <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
                    : <ArrowRight size={15} strokeWidth={2.5} />}
                  {loading
                    ? (az?"Giriş edilir...":"Signing in...")
                    : tab==="login" ? (az?"Daxil ol":"Sign in") : (az?"Qeydiyyatdan keç":"Create account")}
                </motion.button>
              </motion.form>
            </AnimatePresence>

            {/* Google OAuth */}
            <motion.button
              whileHover={{ scale:1.01 }} whileTap={{ scale:0.98 }}
              onClick={handleGoogle} disabled={loading}
              className="w-full mt-3 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)",
                color:"rgba(238,242,255,0.80)" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
              </svg>
              {az ? "Google ilə daxil ol" : "Continue with Google"}
            </motion.button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px" style={{ background:"rgba(255,255,255,0.07)" }} />
              <span className="text-[11px]" style={{ color:"rgba(255,255,255,0.22)" }}>
                {az?"test rejimi":"test mode"}
              </span>
              <div className="flex-1 h-px" style={{ background:"rgba(255,255,255,0.07)" }} />
            </div>

            {/* Demo buttons */}
            <div className="flex gap-2">
              <motion.button whileHover={{ scale:1.01 }} whileTap={{ scale:0.98 }}
                onClick={() => handleDemo("free")} disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(238,242,255,0.60)" }}>
                <Sparkles size={13} strokeWidth={1.8} />
                Demo
              </motion.button>
              <motion.button whileHover={{ scale:1.01 }} whileTap={{ scale:0.98 }}
                onClick={() => handleDemo("premium")} disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                style={{ background:"rgba(251,191,36,0.12)", border:"1px solid rgba(251,191,36,0.28)", color:"rgba(251,191,36,0.92)" }}>
                <Sparkles size={13} strokeWidth={1.8} />
                Demo Premium
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div {...fadeUp(0.12)} className="flex items-center justify-between mt-6 px-1">
          <p className="text-xs" style={{ color:"rgba(255,255,255,0.22)" }}>© 2025 HAVAİ</p>
          <button onClick={() => setLang(lang==="az"?"en":"az")}
            className="flex items-center gap-1.5 text-xs cursor-pointer"
            style={{ color:"rgba(255,255,255,0.30)" }}>
            <Globe size={11} />
            {lang==="az"?"EN":"AZ"}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
