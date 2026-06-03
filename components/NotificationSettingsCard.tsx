"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Bell, BellOff, Clock, Loader2, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { requestPushPermission, subscribeToPush, unsubscribeFromPush, isPushSupported } from "@/lib/push";
import { toast } from "@/lib/toast";
import { useApp } from "@/lib/context";

interface Prefs {
  push_enabled: boolean;
  morning_forecast: boolean;
  morning_time: string;
  rain_alert: boolean;
  storm_alert: boolean;
  extreme_temp: boolean;
  uv_alert: boolean;
  air_quality: boolean;
  weekly_summary: boolean;
}

const DEFAULT: Prefs = {
  push_enabled:     false,
  morning_forecast: true,
  morning_time:     "08:00",
  rain_alert:       true,
  storm_alert:      true,
  extreme_temp:     true,
  uv_alert:         false,
  air_quality:      false,
  weekly_summary:   false,
};

const C = {
  text:   "var(--wm-text)",
  muted:  "var(--wm-muted)",
  dimmed: "var(--wm-dim)",
  card:   "var(--wm-glass-bg)",
  border: "var(--wm-glass-border)",
  premium: { bg: "rgba(251,191,36,0.10)", border: "rgba(251,191,36,0.22)", text: "rgba(251,191,36,0.88)" },
};

const CARD: React.CSSProperties = {
  background: C.card,
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
};

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className="relative w-10 h-5 rounded-full transition-all cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{ background: on ? "linear-gradient(135deg,#4b8eef,#818cf8)" : "rgba(255,255,255,0.10)" }}
    >
      <span
        className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all"
        style={{ left: on ? "calc(100% - 18px)" : "2px" }}
      />
    </button>
  );
}

export default function NotificationSettingsCard() {
  const { lang, isPremium } = useApp();
  const az = lang === "az";

  const [prefs, setPrefs]         = useState<Prefs>(DEFAULT);
  const [saving, setSaving]       = useState(false);
  const [loading, setLoading]     = useState(true);
  const [enabling, setEnabling]   = useState(false);
  const [apiError, setApiError]   = useState<string | null>(null);

  const supported = isPushSupported();

  const getToken = async () => {
    let { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      const { data } = await supabase.auth.refreshSession();
      session = data.session;
    }
    return session?.access_token ?? null;
  };

  const loadPrefs = useCallback(async () => {
    const token = await getToken();
    if (!token) { setLoading(false); return; }
    try {
      const res = await fetch("/api/push/preferences", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data) setPrefs({ ...DEFAULT, ...data });
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { loadPrefs(); }, [loadPrefs]);

  const savePrefs = async (updated: Prefs) => {
    setSaving(true);
    const token = await getToken();
    if (!token) { setSaving(false); return; }
    try {
      const res = await fetch("/api/push/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updated),
      });
      if (!res.ok) {
        const err = await res.json();
        setApiError(err?.error ?? "Server xətası");
      } else {
        setApiError(null);
      }
    } catch {
      setApiError(az ? "Şəbəkə xətası" : "Network error");
    }
    setSaving(false);
  };

  const handlePushToggle = async () => {
    if (prefs.push_enabled) {
      // Söndür
      setEnabling(true);
      const token = await getToken();
      if (token) await unsubscribeFromPush(token);
      const updated = { ...prefs, push_enabled: false };
      setPrefs(updated);
      await savePrefs(updated);
      toast.info(az ? "Bildirişlər söndürüldü" : "Notifications disabled");
      setEnabling(false);
    } else {
      // Aktiv et
      setEnabling(true);
      setApiError(null);

      const perm = await requestPushPermission();
      if (perm !== "granted") {
        toast.warning(
          az ? "Bildiriş icazəsi verilmədi" : "Permission denied",
          az ? "Brauzer ayarlarından icazə verin" : "Allow in browser settings"
        );
        setEnabling(false);
        return;
      }

      const token = await getToken();
      if (!token) { setEnabling(false); return; }

      const ok = await subscribeToPush(token);
      if (!ok) {
        setApiError(az
          ? "Abunəlik uğursuz oldu. Supabase cədvəlləri mövcuddurmu?"
          : "Subscription failed. Are Supabase tables created?");
        toast.error(az ? "Abunəlik uğursuz" : "Subscription failed");
        setEnabling(false);
        return;
      }

      const updated = { ...prefs, push_enabled: true };
      setPrefs(updated);
      await savePrefs(updated);
      toast.success(az ? "Bildirişlər aktivləşdi 🔔" : "Notifications enabled 🔔");
      setEnabling(false);
    }
  };

  const togglePref = async (key: keyof Prefs) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    await savePrefs(updated);
  };

  const updateTime = async (time: string) => {
    const updated = { ...prefs, morning_time: time };
    setPrefs(updated);
    await savePrefs(updated);
  };

  if (!supported) return null;

  const freeAlerts = [
    { key: "rain_alert",       label: az ? "🌧️ Yağış xəbərdarlığı"   : "🌧️ Rain alert"         },
    { key: "storm_alert",      label: az ? "⛈️ Fırtına xəbərdarlığı" : "⛈️ Storm alert"        },
    { key: "extreme_temp",     label: az ? "🌡️ Ekstrem temperatur"    : "🌡️ Extreme temperature" },
    { key: "morning_forecast", label: az ? "☀️ Səhər proqnozu"        : "☀️ Morning forecast"    },
  ];

  const premiumAlerts = [
    { key: "uv_alert",       label: az ? "🔆 UV indeksi xəbərdarlığı" : "🔆 UV index alert"   },
    { key: "air_quality",    label: az ? "💨 Hava keyfiyyəti"          : "💨 Air quality alert" },
    { key: "weekly_summary", label: az ? "📊 Həftəlik xülasə"          : "📊 Weekly summary"   },
  ];

  const subDisabled = !prefs.push_enabled;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
    >
      <div style={CARD}>
        <div className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: C.dimmed }}>
            {az ? "Bildiriş Ayarları" : "Notification Settings"}
          </p>

          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 size={18} className="animate-spin" style={{ color: C.dimmed }} />
            </div>
          ) : (
            <div className="space-y-0">

              {/* ── API xəta mesajı ───────────────────────────────── */}
              {apiError && (
                <div className="flex items-start gap-2 rounded-xl p-3 mb-3"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)" }}>
                  <AlertCircle size={13} className="shrink-0 mt-0.5" style={{ color: "rgba(252,165,165,0.90)" }} />
                  <p className="text-xs leading-relaxed" style={{ color: "rgba(252,165,165,0.85)" }}>
                    {apiError}
                  </p>
                </div>
              )}

              {/* ── Master toggle ─────────────────────────────────── */}
              <div className="flex items-center justify-between py-2.5 border-b"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-2.5">
                  {prefs.push_enabled
                    ? <Bell    size={15} style={{ color: "#60a5fa" }} />
                    : <BellOff size={15} style={{ color: C.dimmed }} />}
                  <span className="text-sm font-semibold" style={{ color: C.text }}>
                    {az ? "Push bildirişləri" : "Push notifications"}
                  </span>
                  {(saving || enabling) && (
                    <Loader2 size={11} className="animate-spin ml-1" style={{ color: C.dimmed }} />
                  )}
                </div>
                <Toggle
                  on={prefs.push_enabled}
                  onChange={handlePushToggle}
                  disabled={enabling}
                />
              </div>

              {/* ── Bildiriş növləri (həmişə görünür) ─────────────── */}
              <div className={`pt-2 space-y-2.5 transition-opacity duration-200 ${subDisabled ? "opacity-40 pointer-events-none" : ""}`}>

                {freeAlerts.map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: C.muted }}>{label}</span>
                    <Toggle
                      on={prefs[key as keyof Prefs] as boolean}
                      onChange={() => togglePref(key as keyof Prefs)}
                    />
                  </div>
                ))}

                {/* ── Vaxt seçimi ──────────────────────────────────── */}
                {prefs.morning_forecast && (
                  <div className="flex items-center gap-2.5 py-1 pl-4 rounded-xl"
                    style={{ background: "rgba(75,142,239,0.06)", border: "1px solid rgba(75,142,239,0.10)" }}>
                    <Clock size={12} style={{ color: C.dimmed }} className="shrink-0" />
                    <span className="text-xs flex-1" style={{ color: C.muted }}>
                      {az ? "Proqnoz vaxtı" : "Forecast time"}
                    </span>
                    <input
                      type="time"
                      value={prefs.morning_time}
                      onChange={(e) => updateTime(e.target.value)}
                      className="rounded-lg px-2 py-1 text-xs outline-none"
                      style={{
                        background: "rgba(75,142,239,0.12)",
                        border: "1px solid rgba(75,142,239,0.22)",
                        color: "#93c5fd",
                      }}
                    />
                  </div>
                )}

                {/* ── Premium bölməsi ──────────────────────────────── */}
                {isPremium && (
                  <div className="rounded-xl p-3 space-y-2.5 mt-1"
                    style={{ background: C.premium.bg, border: `1px solid ${C.premium.border}` }}>
                    <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.premium.text }}>
                      Premium
                    </p>
                    {premiumAlerts.map(({ key, label }) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-sm" style={{ color: "rgba(251,191,36,0.80)" }}>{label}</span>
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

                {subDisabled && (
                  <p className="text-xs text-center pt-1" style={{ color: C.dimmed }}>
                    {az ? "Push bildirişlərini aktivləşdirin" : "Enable push notifications above"}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
