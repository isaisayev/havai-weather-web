"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/context";
import { supabase } from "@/lib/supabase";
import { CloudSun, Mail, Lock, Eye, EyeOff, User, Globe, ArrowRight } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const EASE = [0.16, 1, 0.3, 1] as const;
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: EASE },
});

type Tab = "login" | "register";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://weathermind-nu.vercel.app";

export default function AuthPage() {
  const { lang, setLang } = useApp();
  const router = useRouter();

  const [tab, setTab]           = useState<Tab>("login");
  const [email, setEmail]       = useState("");
  const [name, setName]         = useState("");
  const [pw, setPw]             = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [agreed, setAgreed]     = useState(false);
  const [error, setError]       = useState("");
  const [info, setInfo]         = useState("");
  const [loading, setLoading]   = useState(false);
  const az = lang === "az";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setInfo("");
    if (!email) { setError(az ? "E-poçt daxil edin" : "Enter your email"); return; }
    if (!pw)    { setError(az ? "Şifrə daxil edin"  : "Enter your password"); return; }
    if (tab === "register" && !agreed) {
      setError(az ? "Şərtləri qəbul edin" : "Please accept the terms"); return;
    }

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
          ? "Qeydiyyat uğurlu! E-poçtunuzu yoxlayın."
          : "Registration successful! Check your email to confirm.");
      }
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? "";
      if (msg.includes("Invalid login")) {
        setError(az ? "E-poçt və ya şifrə səhvdir." : "Invalid email or password.");
      } else if (msg.includes("already registered")) {
        setError(az ? "Bu e-poçt artıq qeydiyyatdan keçib." : "Email already registered.");
      } else if (msg.includes("Password should be")) {
        setError(az ? "Şifrə ən az 6 simvol olmalıdır." : "Password must be at least 6 characters.");
      } else {
        setError(msg || (az ? "Xəta baş verdi." : "An error occurred."));
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setLoading(true); setError("");
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${APP_URL}/sso-callback` },
    });
    if (err) { setError(err.message); setLoading(false); }
  }

  function switchTab(t: Tab) {
    setTab(t); setError(""); setInfo(""); setAgreed(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">

      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.30, 0.18] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute", width: 700, height: 700, left: "50%", top: "-10%",
            transform: "translateX(-50%)",
            background: "radial-gradient(circle, rgba(75,142,239,0.22) 0%, transparent 65%)",
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.10, 0.20, 0.10] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 3 }}
          style={{
            position: "absolute", width: 500, height: 500, right: "-5%", bottom: "5%",
            background: "radial-gradient(circle, rgba(129,140,248,0.18) 0%, transparent 65%)",
          }}
        />
      </div>

      <div className="w-full max-w-sm relative z-10">

        {/* Card */}
        <motion.div {...fadeUp(0)}>
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "rgba(8,13,34,0.90)",
              border: "1px solid rgba(75,142,239,0.18)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            {/* Card Header */}
            <div className="flex flex-col items-center px-8 pt-8 pb-6 border-b border-white/[0.06]">
              <Link href="/" className="mb-5">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg,#4b8eef,#818cf8)",
                    boxShadow: "0 0 28px rgba(75,142,239,0.50)",
                  }}
                >
                  <CloudSun size={22} className="text-white" strokeWidth={1.6} />
                </div>
              </Link>

              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="text-center space-y-1 mb-6"
                >
                  <h2 className="text-xl font-semibold" style={{ color: "rgba(238,242,255,0.92)" }}>
                    {tab === "login"
                      ? (az ? "Xoş gəldiniz" : "Welcome back")
                      : (az ? "Hesab yaradın" : "Create an account")}
                  </h2>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.38)" }}>
                    {tab === "login"
                      ? (az ? "Hesabınıza daxil olun" : "Sign in to continue")
                      : (az ? "Başlamaq üçün qeydiyyatdan keçin" : "Welcome! Get started for free")}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Tab switcher */}
              <div
                className="flex p-1 rounded-xl w-full"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
              >
                {(["login", "register"] as Tab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => switchTab(t)}
                    className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200"
                    style={
                      tab === t
                        ? {
                            background: "rgba(75,142,239,0.18)",
                            border: "1px solid rgba(75,142,239,0.30)",
                            color: "rgba(186,218,255,0.92)",
                          }
                        : {
                            background: "transparent",
                            border: "1px solid transparent",
                            color: "rgba(255,255,255,0.35)",
                          }
                    }
                  >
                    {t === "login" ? (az ? "Giriş" : "Sign In") : (az ? "Qeydiyyat" : "Register")}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Content */}
            <div className="px-8 py-6">
              <AnimatePresence mode="wait">
                <motion.form
                  key={tab}
                  initial={{ opacity: 0, x: tab === "login" ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: tab === "login" ? 10 : -10 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  {tab === "register" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="name">
                        {az ? "Ad Soyad" : "Full name"}
                      </Label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }}>
                          <User size={14} strokeWidth={1.8} />
                        </div>
                        <input
                          id="name"
                          type="text"
                          placeholder={az ? "Adınızı daxil edin" : "Enter your name"}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full h-10 pl-9 pr-3 rounded-xl text-sm outline-none transition-all duration-200"
                          style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.09)",
                            color: "rgba(238,242,255,0.88)",
                          }}
                          onFocus={(e) => {
                            e.currentTarget.style.borderColor = "rgba(75,142,239,0.50)";
                            e.currentTarget.style.background = "rgba(75,142,239,0.06)";
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
                            e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="email">
                      {az ? "E-poçt ünvanı" : "Email address"}
                    </Label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }}>
                        <Mail size={14} strokeWidth={1.8} />
                      </div>
                      <input
                        id="email"
                        type="email"
                        placeholder={az ? "e-poçtunuz@nümunə.az" : "you@example.com"}
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(""); }}
                        autoComplete="email"
                        className="w-full h-10 pl-9 pr-3 rounded-xl text-sm outline-none transition-all duration-200"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.09)",
                          color: "rgba(238,242,255,0.88)",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "rgba(75,142,239,0.50)";
                          e.currentTarget.style.background = "rgba(75,142,239,0.06)";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
                          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password">
                      {az ? "Şifrə" : "Password"}
                    </Label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "rgba(255,255,255,0.25)" }}>
                        <Lock size={14} strokeWidth={1.8} />
                      </div>
                      <input
                        id="password"
                        type={showPw ? "text" : "password"}
                        placeholder={az ? "Şifrənizi daxil edin" : "Enter your password"}
                        value={pw}
                        onChange={(e) => setPw(e.target.value)}
                        autoComplete={tab === "login" ? "current-password" : "new-password"}
                        className="w-full h-10 pl-9 pr-10 rounded-xl text-sm outline-none transition-all duration-200"
                        style={{
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.09)",
                          color: "rgba(238,242,255,0.88)",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.borderColor = "rgba(75,142,239,0.50)";
                          e.currentTarget.style.background = "rgba(75,142,239,0.06)";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";
                          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
                        style={{ color: "rgba(255,255,255,0.28)" }}
                      >
                        {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>

                  {tab === "register" && (
                    <div className="flex items-start gap-2.5 pt-1">
                      <Checkbox
                        id="terms"
                        checked={agreed}
                        onCheckedChange={(v) => setAgreed(v === true)}
                        className="mt-0.5"
                      />
                      <label
                        htmlFor="terms"
                        className="text-xs leading-relaxed cursor-pointer"
                        style={{ color: "rgba(255,255,255,0.40)" }}
                      >
                        {az ? "Qəbul edirəm: " : "I agree to the "}
                        <a href="#" className="hover:underline" style={{ color: "rgba(147,197,253,0.80)" }}>
                          {az ? "İstifadə Şərtləri" : "Terms of Service"}
                        </a>
                        {az ? " və " : " and "}
                        <a href="#" className="hover:underline" style={{ color: "rgba(147,197,253,0.80)" }}>
                          {az ? "Gizlilik Siyasəti" : "Privacy Policy"}
                        </a>
                      </label>
                    </div>
                  )}

                  {error && (
                    <p className="text-xs text-center rounded-lg py-2 px-3"
                      style={{ color: "rgba(252,165,165,0.90)", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)" }}>
                      ⚠ {error}
                    </p>
                  )}
                  {info && (
                    <p className="text-xs text-center rounded-lg py-2 px-3"
                      style={{ color: "rgba(134,239,172,0.90)", background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.15)" }}>
                      ✓ {info}
                    </p>
                  )}

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full h-10 rounded-xl text-sm font-semibold text-white cursor-pointer transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                    style={{
                      background: "linear-gradient(135deg,#4b8eef,#818cf8)",
                      boxShadow: "0 4px 20px rgba(75,142,239,0.35)",
                    }}
                  >
                    {loading ? (
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                    ) : (
                      <ArrowRight size={15} strokeWidth={2.2} />
                    )}
                    {loading
                      ? (az ? "Gözləyin..." : "Please wait...")
                      : tab === "login"
                        ? (az ? "Daxil ol" : "Sign in")
                        : (az ? "Hesab yarat" : "Create free account")}
                  </motion.button>
                </motion.form>
              </AnimatePresence>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.28)" }}>
                  {az ? "və ya" : "or"}
                </span>
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
              </div>

              {/* Google OAuth */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGoogle}
                disabled={loading}
                className="w-full h-10 rounded-xl text-sm font-medium cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center gap-2.5"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  color: "rgba(238,242,255,0.75)",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {az ? "Google ilə daxil ol" : "Continue with Google"}
              </motion.button>
            </div>

            {/* Card Footer */}
            <div
              className="flex items-center justify-between px-8 py-4"
              style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
            >
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.30)" }}>
                {tab === "login"
                  ? (az ? "Hesabınız yoxdur? " : "Don't have an account? ")
                  : (az ? "Artıq hesabınız var? " : "Already have an account? ")}
                <button
                  onClick={() => switchTab(tab === "login" ? "register" : "login")}
                  className="cursor-pointer hover:underline transition-colors"
                  style={{ color: "rgba(147,197,253,0.85)" }}
                >
                  {tab === "login"
                    ? (az ? "Qeydiyyat" : "Sign up")
                    : (az ? "Giriş" : "Sign in")}
                </button>
              </p>

              <button
                onClick={() => setLang(lang === "az" ? "en" : "az")}
                className="flex items-center gap-1.5 text-xs cursor-pointer transition-colors hover:opacity-70"
                style={{ color: "rgba(255,255,255,0.28)" }}
              >
                <Globe size={11} />
                {lang === "az" ? "EN" : "AZ"}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Bottom copyright */}
        <motion.p {...fadeUp(0.12)} className="text-center text-xs mt-5" style={{ color: "rgba(255,255,255,0.18)" }}>
          © 2025 HAVAİ
        </motion.p>
      </div>
    </div>
  );
}
