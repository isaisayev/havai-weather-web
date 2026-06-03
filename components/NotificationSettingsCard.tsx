"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Bell, BellOff, Clock, Loader2 } from "lucide-react";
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

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="relative w-10 h-5 rounded-full transition-all cursor-pointer shrink-0"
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

  const [prefs, setPrefs]     = useState<Prefs>(DEFAULT);
  const [saving, setSaving]   = useState(false);
  const [loading, setLoading] = useState(true);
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
    const res = await fetch("/api/push/preferences", { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) {
      const data = await res.json();
      if (data) setPrefs({ ...DEFAULT, ...data });
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadPrefs(); }, [loadPrefs]);

  const save = async (updated: Prefs) => {
    setSaving(true);
    const token = await getToken();
    if (!token) { setSaving(false); return; }
    await fetch("/api/push/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(updated),
    });
    setSaving(false);
  };

  const toggle = async (key: keyof Prefs) => {
    if (key === "push_enabled") {
      if (!prefs.push_enabled) {
        const perm = await requestPushPermission();
        if (perm !== "granted") {
          toast.warning(az ? "Bildiriş icazəsi verilmədi" : "Notification permission denied");
          return;
        }
        const token = await getToken();
        if (!token) return;
        const ok = await subscribeToPush(token);
        if (!ok) { toast.error(az ? "Abunə olunmadı" : "Subscription failed"); return; }
        toast.success(az ? "Bildirişlər aktivləşdi 🔔" : "Notifications enabled 🔔");
      } else {
        const token = await getToken();
        if (token) await unsubscribeFromPush(token);
        toast.info(az ? "Bildirişlər söndürüldü" : "Notifications disabled");
      }
    }

    const updated = { ...prefs, [key]: !prefs[key as keyof Prefs] };
    setPrefs(updated);
    await save(updated);
  };

  const updateTime = async (time: string) => {
    const updated = { ...prefs, morning_time: time };
    setPrefs(updated);
    await save(updated);
  };

  if (!supported) return null;

  const CARD: React.CSSProperties = {
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 16,
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
  };

  const freeAlerts = [
    { key: "rain_alert",       label: az ? "🌧️ Yağış xəbərdarlığı"    : "🌧️ Rain alert"          },
    { key: "storm_alert",      label: az ? "⛈️ Fırtına xəbərdarlığı"  : "⛈️ Storm alert"         },
    { key: "extreme_temp",     label: az ? "🌡️ Ekstrem temperatur"     : "🌡️ Extreme temperature"  },
    { key: "morning_forecast", label: az ? "☀️ Səhər proqnozu"         : "☀️ Morning forecast"     },
  ];

  const premiumAlerts = [
    { key: "uv_alert",      label: az ? "🔆 UV indeksi xəbərdarlığı" : "🔆 UV index alert"     },
    { key: "air_quality",   label: az ? "💨 Hava keyfiyyəti"          : "💨 Air quality alert"  },
    { key: "weekly_summary",label: az ? "📊 Həftəlik xülasə"          : "📊 Weekly summary"     },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: [0.16,1,0.3,1] }}>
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
              {/* Master toggle */}
              <div className="flex items-center justify-between py-2.5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-2.5">
                  {prefs.push_enabled
                    ? <Bell size={15} style={{ color: "#60a5fa" }} />
                    : <BellOff size={15} style={{ color: C.dimmed }} />}
                  <span className="text-sm font-semibold" style={{ color: C.text }}>
                    {az ? "Push bildirişləri" : "Push notifications"}
                  </span>
                  {saving && <Loader2 size={11} className="animate-spin ml-1" style={{ color: C.dimmed }} />}
                </div>
                <Toggle on={prefs.push_enabled} onChange={() => toggle("push_enabled")} />
              </div>

              {/* Sub-settings — yalnız aktiv olduqda görün */}
              {prefs.push_enabled && (
                <div className="pt-2 space-y-2.5">
                  {freeAlerts.map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm" style={{ color: C.muted }}>{label}</span>
                      <Toggle
                        on={prefs[key as keyof Prefs] as boolean}
                        onChange={() => toggle(key as keyof Prefs)}
                      />
                    </div>
                  ))}

                  {/* Vaxt seçimi */}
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
                        style={{ background: "rgba(75,142,239,0.12)", border: "1px solid rgba(75,142,239,0.22)", color: "#93c5fd" }}
                      />
                    </div>
                  )}

                  {/* Premium bölməsi */}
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
                            onClick={() => toggle(key as keyof Prefs)}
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
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
