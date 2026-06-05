"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/lib/context";
import { t } from "@/lib/translations";
import {
  Bookmark, Trash2, MapPin, Loader2, LogIn,
  Sun, CloudSun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog, Wind,
} from "lucide-react";
import { FJ, C, glass } from "@/lib/design";

/* Şərt → ikon (mobil SavedScreen ilə eyni məntiq) */
const COND_ICON: Record<string, React.ElementType> = {
  sunny: Sun, clear: Sun, partly_cloudy: CloudSun,
  cloudy: Cloud, rainy: CloudRain, drizzle: CloudRain,
  stormy: CloudLightning, snowy: CloudSnow, foggy: CloudFog, windy: Wind,
};
const COND_COLOR: Record<string, string> = {
  sunny: "#fbbf24", clear: "#fbbf24", partly_cloudy: "#93c5fd",
  cloudy: "#94a3b8", rainy: "#60a5fa", stormy: "#a78bfa",
  snowy: "#e0f2fe", foggy: "#cbd5e1", windy: "#67e8f9", drizzle: "#7dd3fc",
};

interface CityWeather { temp: number; condition: string; description: string; }

const STR = {
  az: { empty: "Hələ şəhər saxlanmayıb", emptySub: "Hava ekranında ⭐ ilə şəhər əlavə edin", guest: "Şəhərləri saxlamaq üçün daxil olun", login: "Daxil ol", place: "yer" },
  en: { empty: "No saved places yet", emptySub: "Add a city with ⭐ on the Weather screen", guest: "Sign in to save cities", login: "Sign in", place: "places" },
  tr: { empty: "Henüz kayıtlı şehir yok", emptySub: "Hava ekranında ⭐ ile şehir ekleyin", guest: "Şehirleri kaydetmek için giriş yapın", login: "Giriş yap", place: "yer" },
  ru: { empty: "Пока нет сохранённых городов", emptySub: "Добавьте город по ⭐ на экране погоды", guest: "Войдите, чтобы сохранять города", login: "Войти", place: "мест" },
};

export default function SavedPage() {
  const { savedCities, removeCity, setCity, unit, lang, authState } = useApp();
  const router = useRouter();
  const s = STR[lang] ?? STR.en;

  const [weatherMap, setWeatherMap] = useState<Record<string, CityWeather>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});

  const displayTemp = (c: number) => (unit === "F" ? `${Math.round(c * 9 / 5 + 32)}°` : `${c}°`);

  // Hər saxlanılan şəhər üçün cari havanı yüklə
  useEffect(() => {
    let cancelled = false;
    savedCities.forEach((c) => {
      if (weatherMap[c.city_name]) return;
      setLoadingMap((p) => ({ ...p, [c.city_name]: true }));
      fetch(`/api/weather?city=${encodeURIComponent(c.city_name)}&lang=${lang}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data?.current) return;
          setWeatherMap((p) => ({
            ...p,
            [c.city_name]: {
              temp: data.current.temp,
              condition: data.current.condition,
              description: data.current.description,
            },
          }));
        })
        .catch(() => {})
        .finally(() => { if (!cancelled) setLoadingMap((p) => ({ ...p, [c.city_name]: false })); });
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedCities, lang]);

  function selectCity(name: string) {
    setCity(name);
    router.push("/hava");
  }

  // Guest
  if (authState === "guest") {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center" style={{ fontFamily: FJ }}>
        <Bookmark size={48} style={{ color: C.dim }} strokeWidth={1.5} />
        <p className="text-sm font-semibold" style={{ color: C.text }}>{s.guest}</p>
        <button
          onClick={() => router.push("/auth")}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all"
          style={{ background: C.grad, color: "#fff" }}
        >
          <LogIn size={15} /> {s.login}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-4" style={{ fontFamily: FJ }}>
      {/* Başlıq */}
      <div className="flex items-center gap-3.5 mb-1">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ background: C.grad }}>
          <Bookmark size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight" style={{ color: C.text }}>{t[lang].saved}</h1>
          <p className="text-xs mt-0.5" style={{ color: C.dim }}>{savedCities.length} {s.place}</p>
        </div>
      </div>

      {savedCities.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2.5 py-20 text-center px-8">
          <MapPin size={44} style={{ color: C.dim }} strokeWidth={1.5} />
          <p className="text-base font-bold" style={{ color: C.text }}>{s.empty}</p>
          <p className="text-[13px] leading-relaxed" style={{ color: C.dim }}>{s.emptySub}</p>
        </div>
      ) : (
        savedCities.map((c, i) => {
          const w = weatherMap[c.city_name];
          const loading = loadingMap[c.city_name];
          const Icon = COND_ICON[w?.condition ?? ""] ?? MapPin;
          const color = COND_COLOR[w?.condition ?? ""] ?? C.accent;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.3) }}
              onClick={() => selectCity(c.city_name)}
              className="flex items-center justify-between p-4 cursor-pointer transition-all hover:brightness-110"
              style={glass({ borderRadius: 18 })}
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <Icon size={28} style={{ color }} strokeWidth={1.8} />
                <div className="min-w-0">
                  <p className="text-base font-bold truncate" style={{ color: C.text }}>{c.city_name}</p>
                  {c.country && <p className="text-xs mt-0.5" style={{ color: C.dim }}>{c.country}</p>}
                  {w?.description && (
                    <p className="text-xs mt-0.5 capitalize truncate" style={{ color: C.muted }}>{w.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3.5 shrink-0">
                {loading ? (
                  <Loader2 size={18} className="animate-spin" style={{ color: C.accent }} />
                ) : w ? (
                  <span className="text-2xl font-light" style={{ color: C.text }}>{displayTemp(w.temp)}</span>
                ) : null}
                <button
                  onClick={(e) => { e.stopPropagation(); removeCity(c.city_name); }}
                  className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10 cursor-pointer"
                  aria-label="Remove"
                >
                  <Trash2 size={16} style={{ color: "rgba(252,165,165,0.7)" }} />
                </button>
              </div>
            </motion.div>
          );
        })
      )}
    </div>
  );
}
