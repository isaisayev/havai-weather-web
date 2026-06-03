"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/context";
import { t } from "@/lib/translations";
import { popularCities } from "@/lib/mockData";
import { supabase } from "@/lib/supabase";
import {
  MapPin, Globe, Check, Crown, LogOut,
  User, Mail, Zap, ArrowRight, Bookmark, X, Shield, Loader2, Star,
} from "lucide-react";
import NotificationSettingsCard from "@/components/NotificationSettingsCard";

/* ── Design tokens (gecə/gündüz rejimi — CSS vars) ───────────────────── */
const C = {
  text:    "var(--wm-text)",
  muted:   "var(--wm-muted)",
  dimmed:  "var(--wm-dim)",
  accent:  "#4b8eef",
  grad:    "linear-gradient(135deg,#4b8eef 0%,#818cf8 55%,#22d3ee 100%)",
  surface: "var(--wm-glass-bg)",
  card:    "var(--wm-glass-bg)",
  border:  "var(--wm-glass-border)",
  premium: { bg: "rgba(251,191,36,0.10)", border: "rgba(251,191,36,0.22)", text: "rgba(251,191,36,0.88)" },
};

const CARD: React.CSSProperties = {
  background: C.card,
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
};

const EASE = [0.16, 1, 0.3, 1] as const;
const up = (delay = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.36, delay, ease: EASE },
});

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: C.dimmed }}>
      {children}
    </p>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */
export default function ProfilPage() {
  const { lang, setLang, city, setCity, isPremium, setIsPremium, authState, user, logout, savedCities, removeCity } = useApp();
  const tr = t[lang];
  const router = useRouter();
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  function handleLogout() {
    if (!logoutConfirm) { setLogoutConfirm(true); return; }
    logout();
    router.push("/");
  }

  async function handleCancelPremium() {
    if (!cancelConfirm) { setCancelConfirm(true); return; }
    setCancelling(true);
    try {
      let { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        const { data } = await supabase.auth.refreshSession();
        session = data.session;
      }
      if (!session?.access_token) { router.push("/auth"); return; }
      const res = await fetch("/api/user/cancel-premium", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) setIsPremium(false);
    } catch {}
    finally { setCancelling(false); setCancelConfirm(false); }
  }

  return (
    <div className="space-y-3.5">

      {/* ── Header ───────────────────────────────────────────────────── */}
      <motion.div {...up(0)}>
        <div className="pt-1 pb-0.5">
          <h1 className="text-xl font-bold tracking-tight" style={{ color: C.text }}>
            {lang === "az" ? "Profil" : "Profile"}
          </h1>
          {authState !== "guest" && user?.name && (
            <p className="text-xs mt-0.5" style={{ color: C.dimmed }}>
              {lang === "az" ? `Salam, ${user.name.split(" ")[0]}` : `Hello, ${user.name.split(" ")[0]}`}
            </p>
          )}
        </div>
      </motion.div>

      {/* ── Guest CTA ────────────────────────────────────────────────── */}
      {authState === "guest" && (
        <motion.div {...up(0.04)}>
          <div style={CARD}>
            <div className="p-6 flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(75,142,239,0.08)", border: `1px solid ${C.border}` }}>
                <User size={26} strokeWidth={1.4} style={{ color: C.dimmed }} />
              </div>
              <div>
                <p className="font-bold text-sm tracking-tight" style={{ color: C.text }}>
                  {lang === "az" ? "Hesabınıza daxil olun" : "Sign in to your account"}
                </p>
                <p className="text-xs mt-1.5 leading-relaxed max-w-[190px] mx-auto" style={{ color: C.muted }}>
                  {lang === "az" ? "Parametrləriniz bütün cihazlarda saxlanılsın" : "Sync your settings across all devices"}
                </p>
              </div>
              <Link href="/auth">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer"
                  style={{ background: C.grad, boxShadow: "0 4px 20px rgba(75,142,239,0.30)" }}>
                  {tr.login} <ArrowRight size={13} strokeWidth={2.5} />
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── User card ────────────────────────────────────────────────── */}
      {authState !== "guest" && (
        <motion.div {...up(0.04)}>
          <div style={isPremium
            ? { ...CARD, border: `1px solid ${C.premium.border}`, boxShadow: "0 0 24px rgba(251,191,36,0.06)" }
            : CARD}>
            {isPremium && (
              <div className="absolute inset-0 pointer-events-none rounded-2xl"
                style={{ background: "linear-gradient(135deg,rgba(251,191,36,0.05) 0%,transparent 55%)" }} />
            )}
            <div className="p-4 relative">
              <div className="flex items-center gap-3.5">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-base font-bold"
                    style={isPremium
                      ? { background: "rgba(251,191,36,0.14)", border: "1px solid rgba(251,191,36,0.28)", color: "#fbbf24" }
                      : { background: "rgba(75,142,239,0.14)", border: `1px solid ${C.border}`, color: "#60a5fa" }}>
                    {initials}
                  </div>
                  {isPremium && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)", border: "2px solid rgba(3,6,16,0.85)" }}>
                      <Star size={9} strokeWidth={2.5} style={{ color: "#000" }} fill="#000" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm tracking-tight truncate" style={{ color: C.text }}>
                    {user?.name}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Mail size={10} strokeWidth={2} style={{ color: C.dimmed }} />
                    <span className="text-xs truncate" style={{ color: C.muted }}>{user?.email}</span>
                  </div>
                  {isPremium && (
                    <div className="flex items-center gap-1 mt-1.5 w-fit px-2 py-0.5 rounded-full"
                      style={{ background: C.premium.bg, border: `1px solid ${C.premium.border}` }}>
                      <Zap size={8} style={{ color: "#fbbf24" }} strokeWidth={2.5} />
                      <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: C.premium.text }}>Premium</span>
                    </div>
                  )}
                </div>

                {/* Logout */}
                <AnimatePresence mode="wait">
                  {logoutConfirm ? (
                    <motion.button key="confirm"
                      initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.88 }}
                      onClick={handleLogout}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                      style={{ background: "rgba(239,68,68,0.14)", border: "1px solid rgba(239,68,68,0.24)", color: "rgba(252,165,165,0.9)" }}>
                      {lang === "az" ? "Təsdiq" : "Confirm"}
                    </motion.button>
                  ) : (
                    <motion.button key="logout"
                      initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.88 }}
                      onClick={handleLogout} onBlur={() => setLogoutConfirm(false)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl cursor-pointer transition-all"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)", color: C.dimmed }}
                      onMouseEnter={(e) => { Object.assign((e.currentTarget as HTMLButtonElement).style, { background: "rgba(239,68,68,0.10)", borderColor: "rgba(239,68,68,0.22)", color: "rgba(252,165,165,0.9)" }); }}
                      onMouseLeave={(e) => { Object.assign((e.currentTarget as HTMLButtonElement).style, { background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.07)", color: C.dimmed }); }}>
                      <LogOut size={13} strokeWidth={1.8} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Subscription ─────────────────────────────────────────────── */}
      {authState !== "guest" && (
        <motion.div {...up(0.08)}>
          <div style={CARD}>
            <div className="p-4">
              <SectionEyebrow>{lang === "az" ? "Abunəlik" : "Subscription"}</SectionEyebrow>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={isPremium
                      ? { background: C.premium.bg, border: `1px solid ${C.premium.border}` }
                      : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <Crown size={15} strokeWidth={1.8} style={{ color: isPremium ? "#fbbf24" : C.dimmed }} />
                  </div>
                  <div>
                    <div className="text-sm font-bold tracking-tight" style={{ color: C.text }}>
                      {isPremium ? "Premium" : tr.freeplan}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: C.muted }}>
                      {isPremium
                        ? (lang === "az" ? "Bütün funksiyalar açıqdır" : "All features unlocked")
                        : (lang === "az" ? "Məhdud funksiyalar" : "Limited features")}
                    </div>
                  </div>
                </div>

                {!isPremium ? (
                  <Link href="/premium">
                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0"
                      style={{ background: C.premium.bg, border: `1px solid ${C.premium.border}`, color: C.premium.text }}>
                      <Crown size={11} strokeWidth={2} /> {tr.upgrade}
                    </motion.button>
                  </Link>
                ) : (
                  <motion.button whileTap={{ scale: 0.96 }}
                    onClick={handleCancelPremium}
                    onBlur={() => !cancelling && setCancelConfirm(false)}
                    disabled={cancelling}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer shrink-0 transition-all disabled:opacity-50"
                    style={cancelConfirm
                      ? { background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.24)", color: "rgba(252,165,165,0.9)" }
                      : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: C.muted }}>
                    {cancelling && <Loader2 size={11} className="animate-spin" />}
                    {cancelling ? (lang === "az" ? "Ləğv edilir..." : "Cancelling...")
                      : cancelConfirm ? (lang === "az" ? "Təsdiq et" : "Confirm")
                      : (lang === "az" ? "Ləğv et" : "Cancel")}
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Saved cities ─────────────────────────────────────────────── */}
      {authState !== "guest" && savedCities.length > 0 && (
        <motion.div {...up(0.11)}>
          <div style={CARD}>
            <div className="p-4">
              <SectionEyebrow>{lang === "az" ? "Saxlanılan Şəhərlər" : "Saved Cities"}</SectionEyebrow>
              <div className="flex flex-wrap gap-2">
                {savedCities.map((c) => (
                  <motion.div key={c.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} whileTap={{ scale: 0.93 }}>
                    <div className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-xl"
                      style={{ background: "rgba(75,142,239,0.09)", border: `1px solid ${C.border}` }}>
                      <button onClick={() => setCity(c.city_name)}
                        className="text-sm font-medium cursor-pointer" style={{ color: "#93c5fd" }}>
                        {c.city_name}
                      </button>
                      <button onClick={() => removeCity(c.city_name)}
                        className="w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-all"
                        style={{ color: C.dimmed }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(252,165,165,0.85)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = C.dimmed; }}>
                        <X size={10} strokeWidth={2.5} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── City selection ───────────────────────────────────────────── */}
      <motion.div {...up(0.13)}>
        <div style={CARD}>
          <div className="p-4">
            <SectionEyebrow>{tr.citySelection}</SectionEyebrow>
            <div className="flex flex-wrap gap-2">
              {popularCities.map((c, i) => {
                const active = city === c;
                return (
                  <motion.div key={c} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.025 }} whileTap={{ scale: 0.92 }}>
                    <button
                      onClick={() => setCity(c)}
                      className="cursor-pointer px-3.5 py-1.5 text-sm rounded-xl border transition-all duration-200 flex items-center gap-1"
                      style={active
                        ? { background: C.accent, color: "#fff", border: `1px solid ${C.accent}`, fontWeight: 600 }
                        : { background: "rgba(75,142,239,0.06)", border: `1px solid ${C.border}`, color: C.muted, fontWeight: 500 }}>
                      {active && <Check size={10} strokeWidth={3} />}
                      {c}
                    </button>
                  </motion.div>
                );
              })}
            </div>
            <p className="text-xs mt-3" style={{ color: C.dimmed }}>
              {lang === "az" ? `Aktiv: ${city}` : `Active: ${city}`}
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Notification settings ────────────────────────────────────── */}
      {authState !== "guest" && (
        <NotificationSettingsCard />
      )}

      {/* ── Language ─────────────────────────────────────────────────── */}
      <motion.div {...up(0.16)}>
        <div style={CARD}>
          <div className="p-4">
            <SectionEyebrow>{tr.language}</SectionEyebrow>
            <div className="flex p-1 rounded-2xl gap-1"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
              {(["az", "en"] as const).map((l) => {
                const active = lang === l;
                return (
                  <motion.button key={l} whileTap={{ scale: 0.96 }}
                    onClick={() => setLang(l)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 flex items-center justify-center gap-2"
                    style={active
                      ? { background: "rgba(75,142,239,0.18)", border: `1px solid rgba(75,142,239,0.30)`, color: "#93c5fd" }
                      : { background: "transparent", border: "1px solid transparent", color: C.dimmed }}>
                    {l === "az" ? `🇦🇿 ${tr.azLang}` : `🇬🇧 ${tr.enLang}`}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── App info ─────────────────────────────────────────────────── */}
      <motion.div {...up(0.19)}>
        <div style={CARD}>
          <div className="p-4">
            <SectionEyebrow>{lang === "az" ? "Tətbiq haqqında" : "About"}</SectionEyebrow>
            {[
              { label: lang === "az" ? "Versiya"      : "Version",        value: "1.0.0"          },
              { label: lang === "az" ? "Framework"    : "Framework",      value: "Next.js 16"     },
              { label: lang === "az" ? "Hava mənbəyi" : "Weather source", value: "OpenWeatherMap" },
              { label: lang === "az" ? "AI mühərriki" : "AI engine",      value: "GPT-4o-mini"    },
            ].map((item, i, arr) => (
              <div key={i}>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-sm" style={{ color: C.muted }}>{item.label}</span>
                  <span className="text-sm font-semibold" style={{ color: C.text }}>{item.value}</span>
                </div>
                {i < arr.length - 1 && <div className="h-px" style={{ background: "rgba(75,142,239,0.07)" }} />}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

    </div>
  );
}
