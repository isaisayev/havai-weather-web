"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellOff, Clock, CloudRain, Zap, ChevronRight, X } from "lucide-react";
import { useApp } from "@/lib/context";
import { supabase } from "@/lib/supabase";
import { requestPushPermission, subscribeToPush, isPushSupported } from "@/lib/push";
import { toast } from "@/lib/toast";

const STORAGE_KEY = "havai_notif_prompted";

interface Prefs {
  morning_forecast: boolean;
  morning_time: string;
  rain_alert: boolean;
  storm_alert: boolean;
  extreme_temp: boolean;
}

export default function NotificationSetupModal() {
  const { authState, isPremium, lang } = useApp();
  const [open, setOpen]     = useState(false);
  const [step, setStep]     = useState<"intro" | "config" | "done">("intro");
  const [loading, setLoading] = useState(false);
  const az = lang === "az";

  const [prefs, setPrefs] = useState<Prefs>({
    morning_forecast: true,
    morning_time:     "08:00",
    rain_alert:       true,
    storm_alert:      true,
    extreme_temp:     true,
  });

  useEffect(() => {
    if (authState === "guest") return;
    if (!isPushSupported()) return;
    if (localStorage.getItem(STORAGE_KEY)) return;
    if (Notification.permission === "denied") return;

    const timer = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(timer);
  }, [authState]);

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "shown");
    setOpen(false);
  }

  async function handleEnable() {
    setLoading(true);
    try {
      const permission = await requestPushPermission();
      if (permission !== "granted") {
        toast.warning(
          az ? "Bildiriş icazəsi verilmədi" : "Notification permission denied"
        );
        dismiss();
        return;
      }

      let { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        const { data } = await supabase.auth.refreshSession();
        session = data.session;
      }
      if (!session?.access_token) return;

      const subOk = await subscribeToPush(session.access_token);
      if (!subOk) throw new Error("subscribe failed");

      await fetch("/api/push/preferences", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ ...prefs, push_enabled: true }),
      });

      toast.success(
        az ? "Bildirişlər aktivləşdi! 🔔" : "Notifications enabled! 🔔",
        az ? "Hava xəbərdarlıqlarını alacaqsınız." : "You'll receive weather alerts."
      );
      setStep("done");
      setTimeout(dismiss, 1500);
    } catch {
      toast.error(az ? "Xəta baş verdi" : "Something went wrong");
      dismiss();
    } finally {
      setLoading(false);
    }
  }

  const togglePref = (key: keyof Prefs) => {
    if (typeof prefs[key] === "boolean") {
      setPrefs((p) => ({ ...p, [key]: !p[key] }));
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={dismiss}
            className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-28 left-4 right-4 z-[201] max-w-sm mx-auto rounded-2xl overflow-hidden"
            style={{
              background: "rgba(8,13,34,0.97)",
              border: "1px solid rgba(75,142,239,0.22)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
            }}
          >
            {/* Close */}
            <button onClick={dismiss}
              className="absolute top-3 right-3 text-white/30 hover:text-white/70 transition-colors cursor-pointer z-10">
              <X size={16} />
            </button>

            <AnimatePresence mode="wait">
              {/* ── Intro step ─────────────────────────────────────── */}
              {step === "intro" && (
                <motion.div key="intro"
                  initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}
                  className="p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: "rgba(75,142,239,0.15)", border: "1px solid rgba(75,142,239,0.25)" }}>
                      <Bell size={18} style={{ color: "#60a5fa" }} />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white/90">
                        {az ? "Hava bildirişlərini aktivləşdir" : "Enable weather notifications"}
                      </p>
                      <p className="text-xs text-white/40 mt-0.5">
                        {az ? "Mühüm hava hadisələrindən xəbərdar ol" : "Stay informed about important weather events"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-5">
                    {[
                      { icon: CloudRain, label: az ? "Yağış & fırtına xəbərdarlığı" : "Rain & storm alerts", free: true },
                      { icon: Clock,     label: az ? "Gündəlik səhər proqnozu" : "Daily morning forecast", free: true },
                      { icon: Zap,       label: az ? "UV, AQI (Premium)" : "UV & air quality (Premium)", free: false },
                    ].map(({ icon: Icon, label, free }) => (
                      <div key={label} className="flex items-center gap-2.5 text-sm">
                        <Icon size={13} style={{ color: free ? "#60a5fa" : "#fbbf24" }} className="shrink-0" />
                        <span style={{ color: free ? "rgba(255,255,255,0.65)" : "rgba(251,191,36,0.70)" }}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button onClick={dismiss}
                      className="flex-1 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.40)" }}>
                      {az ? "İndi yox" : "Not now"}
                    </button>
                    <button onClick={() => setStep("config")}
                      className="flex-1 py-2.5 rounded-xl text-sm font-bold cursor-pointer flex items-center justify-center gap-1.5 text-white"
                      style={{ background: "linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow: "0 4px 16px rgba(75,142,239,0.35)" }}>
                      {az ? "Quraşdır" : "Set up"} <ChevronRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── Config step ────────────────────────────────────── */}
              {step === "config" && (
                <motion.div key="config"
                  initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}
                  className="p-6"
                >
                  <p className="font-bold text-sm text-white/90 mb-4">
                    {az ? "Bildiriş növlərini seçin" : "Choose notification types"}
                  </p>

                  <div className="space-y-3 mb-4">
                    {[
                      { key: "rain_alert",      label: az ? "🌧️ Yağış xəbərdarlığı"    : "🌧️ Rain alert",           premium: false },
                      { key: "storm_alert",     label: az ? "⛈️ Fırtına xəbərdarlığı"  : "⛈️ Storm alert",          premium: false },
                      { key: "extreme_temp",    label: az ? "🌡️ Ekstrem temperatur"      : "🌡️ Extreme temperature",   premium: false },
                      { key: "morning_forecast",label: az ? "☀️ Səhər proqnozu"          : "☀️ Morning forecast",      premium: false },
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-sm" style={{ color: "rgba(255,255,255,0.70)" }}>{label}</span>
                        <button
                          onClick={() => togglePref(key as keyof Prefs)}
                          className="relative w-10 h-5 rounded-full transition-all cursor-pointer shrink-0"
                          style={{
                            background: prefs[key as keyof Prefs]
                              ? "linear-gradient(135deg,#4b8eef,#818cf8)"
                              : "rgba(255,255,255,0.10)",
                          }}
                        >
                          <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all"
                            style={{ left: prefs[key as keyof Prefs] ? "calc(100% - 18px)" : "2px" }} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {prefs.morning_forecast && (
                    <div className="mb-4 flex items-center gap-3">
                      <Clock size={14} style={{ color: "rgba(255,255,255,0.40)" }} className="shrink-0" />
                      <span className="text-xs flex-1" style={{ color: "rgba(255,255,255,0.50)" }}>
                        {az ? "Səhər proqnozu vaxtı:" : "Morning forecast time:"}
                      </span>
                      <input
                        type="time"
                        value={prefs.morning_time}
                        onChange={(e) => setPrefs((p) => ({ ...p, morning_time: e.target.value }))}
                        className="rounded-lg px-2 py-1 text-xs outline-none"
                        style={{ background: "rgba(75,142,239,0.10)", border: "1px solid rgba(75,142,239,0.25)", color: "#93c5fd" }}
                      />
                    </div>
                  )}

                  {isPremium && (
                    <div className="rounded-xl p-3 mb-4 space-y-3"
                      style={{ background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.18)" }}>
                      <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "rgba(251,191,36,0.70)" }}>
                        Premium
                      </p>
                      {[
                        { key: "uv_alert",    label: az ? "🔆 UV indeksi xəbərdarlığı" : "🔆 UV index alert" },
                        { key: "air_quality", label: az ? "💨 Hava keyfiyyəti"          : "💨 Air quality alert" },
                      ].map(({ key, label }) => (
                        <div key={key} className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: "rgba(251,191,36,0.75)" }}>{label}</span>
                          <button
                            onClick={() => togglePref(key as keyof Prefs)}
                            className="relative w-10 h-5 rounded-full transition-all cursor-pointer shrink-0"
                            style={{
                              background: prefs[key as keyof Prefs]
                                ? "linear-gradient(135deg,#f59e0b,#f97316)"
                                : "rgba(255,255,255,0.10)",
                            }}
                          >
                            <span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all"
                              style={{ left: prefs[key as keyof Prefs] ? "calc(100% - 18px)" : "2px" }} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={handleEnable}
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl text-sm font-bold cursor-pointer flex items-center justify-center gap-2 text-white disabled:opacity-60"
                    style={{ background: "linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow: "0 4px 16px rgba(75,142,239,0.35)" }}
                  >
                    {loading ? (
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                    ) : <Bell size={14} />}
                    {az ? "Bildirişləri aktivləşdir" : "Enable notifications"}
                  </button>
                </motion.div>
              )}

              {/* ── Done step ──────────────────────────────────────── */}
              {step === "done" && (
                <motion.div key="done"
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="p-6 flex flex-col items-center text-center gap-3"
                >
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.25)" }}>
                    <Bell size={22} style={{ color: "#34d399" }} />
                  </div>
                  <p className="font-bold text-sm text-white/90">
                    {az ? "Bildirişlər aktivləşdi!" : "Notifications enabled!"}
                  </p>
                  <p className="text-xs text-white/40">
                    {az ? "Hava xəbərdarlıqlarını alacaqsınız." : "You'll receive weather alerts."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
