"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/context";
import {
  CloudSun, Mail, Lock, Eye, EyeOff, User,
  ArrowRight, Sparkles, Globe,
} from "lucide-react";

/* ── Animation ──────────────────────────────────────────────────────── */
const EASE = [0.16, 1, 0.3, 1] as const;
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: EASE },
});

type Tab = "login" | "register";

/* ── Input field ────────────────────────────────────────────────────── */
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
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        className="w-full pl-10 pr-10 py-3 rounded-xl text-sm outline-none transition-all duration-200"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.10)",
          color: "rgba(238,242,255,0.88)",
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(75,142,239,0.55)"; e.currentTarget.style.background = "rgba(75,142,239,0.06)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
      />
      {right && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>
      )}
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────── */
export default function AuthPage() {
  const { lang, setLang, demoLogin } = useApp();
  const router = useRouter();

  const [tab, setTab]       = useState<Tab>("login");
  const [email, setEmail]   = useState("");
  const [name, setName]     = useState("");
  const [pw, setPw]         = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const az = lang === "az";

  /* Demo login — Supabase olmadan lokal giriş */
  async function handleDemo(plan: "free" | "premium" = "free") {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    demoLogin(
      email || "demo@havai.app",
      name  || (email ? email.split("@")[0] : "Demo İstifadəçi"),
      plan,
    );
    router.push("/hava");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { setError(az ? "E-poçt daxil edin" : "Enter your email"); return; }
    handleDemo("free");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <motion.div animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.32, 0.18] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{ position: "absolute", width: 700, height: 700,
            left: "50%", top: "-10%", transform: "translateX(-50%)",
            background: "radial-gradient(circle, rgba(75,142,239,0.22) 0%, transparent 65%)" }} />
        <motion.div animate={{ scale: [1, 1.08, 1], opacity: [0.12, 0.22, 0.12] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 3 }}
          style={{ position: "absolute", width: 400, height: 400, right: "-5%", bottom: "10%",
            background: "radial-gradient(circle, rgba(129,140,248,0.20) 0%, transparent 65%)" }} />
      </div>

      <div className="w-full max-w-sm relative z-10">

        {/* Logo */}
        <motion.div {...fadeUp(0)} className="flex flex-col items-center mb-8">
          <Link href="/" className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow: "0 0 24px rgba(75,142,239,0.45)" }}>
              <CloudSun size={20} className="text-white" strokeWidth={1.6} />
            </div>
            <span className="text-2xl font-bold tracking-tight"
              style={{ color: "rgba(238,242,255,0.92)", fontFamily: "var(--font-playfair),serif" }}>
              HAVAİ
            </span>
          </Link>

          {/* Tab switcher */}
          <div className="flex p-1 rounded-2xl w-full"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
            {(["login", "register"] as Tab[]).map((t) => (
              <button key={t} onClick={() => { setTab(t); setError(""); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200"
                style={tab === t
                  ? { background: "rgba(75,142,239,0.18)", border: "1px solid rgba(75,142,239,0.28)", color: "rgba(186,218,255,0.92)" }
                  : { background: "transparent", border: "1px solid transparent", color: "rgba(255,255,255,0.38)" }}>
                {t === "login"
                  ? (az ? "Giriş" : "Sign In")
                  : (az ? "Qeydiyyat" : "Register")}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Card */}
        <motion.div {...fadeUp(0.06)}>
          <div className="rounded-2xl p-6"
            style={{ background: "rgba(8,13,34,0.88)", border: "1px solid rgba(75,142,239,0.16)",
              backdropFilter: "blur(20px)", boxShadow: "0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(75,142,239,0.06)" }}>

            <AnimatePresence mode="wait">
              <motion.form key={tab}
                initial={{ opacity: 0, x: tab === "login" ? -12 : 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: tab === "login" ? 12 : -12 }}
                transition={{ duration: 0.22, ease: EASE }}
                onSubmit={handleSubmit}
                className="space-y-3">

                {tab === "register" && (
                  <Field icon={User}
                    placeholder={az ? "Ad Soyad" : "Full name"}
                    value={name} onChange={setName} />
                )}

                <Field icon={Mail} type="email"
                  placeholder={az ? "E-poçt ünvanı" : "Email address"}
                  value={email} onChange={(v) => { setEmail(v); setError(""); }} />

                <Field icon={Lock} type={showPw ? "text" : "password"}
                  placeholder={az ? "Şifrə" : "Password"}
                  value={pw} onChange={setPw}
                  right={
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      className="cursor-pointer" style={{ color: "rgba(255,255,255,0.28)" }}>
                      {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  } />

                {error && (
                  <p className="text-xs text-center" style={{ color: "rgba(252,165,165,0.85)" }}>⚠ {error}</p>
                )}

                {/* Demo login button */}
                <motion.button type="submit" disabled={loading}
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                  className="w-full py-3 rounded-xl text-sm font-bold text-white cursor-pointer transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ background: "linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow: "0 4px 20px rgba(75,142,239,0.35)" }}>
                  {loading ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                  ) : <ArrowRight size={15} strokeWidth={2.5} />}
                  {loading
                    ? (az ? "Giriş edilir..." : "Signing in...")
                    : tab === "login"
                      ? (az ? "Daxil ol" : "Sign in")
                      : (az ? "Qeydiyyatdan keç" : "Create account")}
                </motion.button>

              </motion.form>
            </AnimatePresence>

            {/* Divider */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
              <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.22)" }}>
                {az ? "və ya" : "or"}
              </span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            </div>

            {/* Quick demo buttons */}
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                onClick={() => { setEmail("demo@havai.app"); setName("Demo İstifadəçi"); handleDemo("free"); }}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(238,242,255,0.60)" }}>
                <Sparkles size={13} strokeWidth={1.8} />
                {az ? "Demo" : "Demo"}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                onClick={() => { setEmail("demo@havai.app"); setName("Demo Premium"); handleDemo("premium"); }}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                style={{ background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.28)", color: "rgba(251,191,36,0.92)" }}>
                <Sparkles size={13} strokeWidth={1.8} />
                {az ? "Demo Premium" : "Demo Premium"}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div {...fadeUp(0.12)} className="flex items-center justify-between mt-6 px-1">
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.22)" }}>
            {az ? "© 2025 HAVAİ" : "© 2025 HAVAİ"}
          </p>
          <button onClick={() => setLang(lang === "az" ? "en" : "az")}
            className="flex items-center gap-1.5 text-xs cursor-pointer transition-all"
            style={{ color: "rgba(255,255,255,0.30)" }}>
            <Globe size={11} />
            {lang === "az" ? "EN" : "AZ"}
          </button>
        </motion.div>

      </div>
    </div>
  );
}
