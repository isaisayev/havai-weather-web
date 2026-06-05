"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import type { User } from "@supabase/supabase-js";
import { Lang } from "./translations";
import { WeatherData, searchCity } from "./mockData";
import { supabase } from "./supabase";

export type AuthState = "guest" | "free" | "premium";

export interface AppUser {
  name: string;
  email: string;
  plan?: "free" | "premium";
}

export interface SavedCity {
  id: string;
  city_name: string;
  country: string | null;
  lat: number | null;
  lon: number | null;
}

export type ThemeName = "dark" | "light" | "midnight";

interface AppContextType {
  theme: ThemeName;
  toggleTheme: () => void;
  setTheme: (t: ThemeName) => void;
  unit: "C" | "F";
  setUnit: (u: "C" | "F") => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  city: string;
  setCity: (city: string) => void;
  lat: number | null;
  lon: number | null;
  setCoords: (lat: number, lon: number, cityName?: string) => void;
  weather: WeatherData | null;
  weatherError: string | null;
  isLoading: boolean;
  authState: AuthState;
  user: AppUser | null;
  isPremium: boolean;
  premiumLoading: boolean;
  setIsPremium: (v: boolean) => void;
  refreshPremium: () => Promise<void>;
  savedCities: SavedCity[];
  saveCity: (city: { city_name: string; country?: string; lat?: number; lon?: number }) => Promise<void>;
  removeCity: (city_name: string) => Promise<void>;
  login: (name?: string, email?: string, plan?: "free" | "premium") => void;
  demoLogin: (email: string, name: string, plan?: "free" | "premium") => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

async function fetchWeather(
  params: { city?: string; lat?: number; lon?: number },
  lang: Lang
): Promise<WeatherData | null> {
  try {
    const qs = params.city
      ? `city=${encodeURIComponent(params.city)}`
      : `lat=${params.lat}&lon=${params.lon}`;
    const res = await fetch(`/api/weather?${qs}&lang=${lang}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>("dark");

  // Birbaşa mövzu təyini (profil seçicisi üçün) — saxlamaqla birlikdə
  function setTheme(name: ThemeName) {
    setThemeState(name);
    try { localStorage.setItem("wm_theme", name); } catch {}
  }

  // 3 mövzu arasında dövr: dark → midnight → light → dark
  function toggleTheme() {
    setThemeState(t => {
      const next: ThemeName = t === "dark" ? "midnight" : t === "midnight" ? "light" : "dark";
      try { localStorage.setItem("wm_theme", next); } catch {}
      return next;
    });
  }

  const [unit, setUnitState]       = useState<"C" | "F">("C");
  const setUnit = (u: "C" | "F") => {
    setUnitState(u);
    try { localStorage.setItem("wm_unit", u); } catch {}
  };

  const [lang, setLang]           = useState<Lang>("az");
  const [city, _setCity]          = useState("Bakı");
  const [lat, setLat]             = useState<number | null>(null);
  const [lon, setLon]             = useState<number | null>(null);
  const [weather, setWeather]         = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading]     = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [supaUser, setSupaUser]       = useState<User | null>(null);
  const [authReady, setAuthReady]     = useState(false);
  const [savedCities, setSavedCities] = useState<SavedCity[]>([]);
  const [isPremium, setIsPremiumState] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(true);

  // Lokal demo sessiya (Supabase olmadan)
  // localStorage SSR-də yoxdur — null ilə başla, useEffect-də oxu
  const [mockUser, setMockUser] = useState<AppUser | null>(null);

  const skipNextCityLoad = useRef(false);
  const syncedRef        = useRef<string | null>(null);

  // Premium statusunu serverdən (authoritative) oxu — RLS/timing problemlərinə qarşı dayanıqlı.
  // premiumLoading-i başda true ETMİR — optimistik keş dəyəri göstərilir, bu yalnız arxa fon yoxlamasıdır.
  const refreshPremium = useCallback(async () => {
    try {
      let { data: { session } } = await supabase.auth.getSession();
      // token yoxdursa və ya köhnəlibsə — yenilə (Google sessiyası üçün vacib)
      if (!session?.access_token) {
        const { data } = await supabase.auth.refreshSession();
        session = data.session;
      }
      if (!session?.access_token) { setPremiumLoading(false); return; } // demo istifadəçisinin statusunu sıfırlama
      const res = await fetch("/api/user/premium", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store",
      });
      const data = await res.json();
      const val = !!data.isPremium;
      setIsPremiumState(val);
      // növbəti girişdə dərhal göstərmək üçün keşlə (kilid yanıb-sönməsini aradan qaldırır)
      try { localStorage.setItem(`wm_premium_${session.user.id}`, val ? "1" : "0"); } catch {}
    } catch {
      // şəbəkə xətası — cari statusu saxla
    } finally {
      setPremiumLoading(false);
    }
  }, []);

  // Keşlənmiş premium dəyərini eyni render-də tətbiq et — authState heç vaxt "free" görünməsin (flash yox)
  function applyCachedPremium(uid: string | undefined) {
    if (!uid) { setPremiumLoading(false); return; }
    try {
      const cached = localStorage.getItem(`wm_premium_${uid}`);
      if (cached !== null) {
        setIsPremiumState(cached === "1");
        setPremiumLoading(false);
      }
    } catch {}
  }

  // Supabase auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSupaUser(session?.user ?? null);
      setAuthReady(true);
      applyCachedPremium(session?.user?.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupaUser(session?.user ?? null);
      if (session?.user) {
        applyCachedPremium(session.user.id);
      } else {
        setSavedCities([]);
        setIsPremiumState(false);
        setPremiumLoading(false);
        syncedRef.current = null;
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Sync user data on sign-in
  useEffect(() => {
    if (!authReady || !supaUser) return;
    if (syncedRef.current === supaUser.id) return;
    syncedRef.current = supaUser.id;

    const email    = supaUser.email ?? "";
    const name     = supaUser.user_metadata?.full_name ?? supaUser.user_metadata?.name ?? "";
    const username = supaUser.user_metadata?.username ?? "";

    supabase
      .from("users")
      .upsert({ id: supaUser.id, email, name, username }, { onConflict: "id" })
      .then(({ error }) => {
        if (error) console.warn("Supabase user sync:", error.message);
      });

    refreshPremium();

    supabase
      .from("saved_cities")
      .select("*")
      .eq("user_id", supaUser.id)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) setSavedCities(data as SavedCity[]);
      });
  }, [authReady, supaUser, refreshPremium]);

  const authState: AuthState = mockUser
    ? (mockUser.plan === "premium" ? "premium" : "free")
    : !authReady || !supaUser
      ? "guest"
      : isPremium ? "premium" : "free";

  const user: AppUser | null = mockUser ?? (supaUser
    ? {
        name:  supaUser.user_metadata?.full_name ?? supaUser.user_metadata?.username ?? supaUser.email?.split("@")[0] ?? "User",
        email: supaUser.email ?? "",
      }
    : null);

  // ── Weather loading ──────────────────────────────────────────────────
  const loadWeather = useCallback(async (
    params: { city?: string; lat?: number; lon?: number },
    currentLang: Lang
  ) => {
    setIsLoading(true);
    setWeatherError(null);
    try {
      const data = await fetchWeather(params, currentLang);
      if (data) {
        setWeather(data);
      } else {
        setWeatherError(currentLang === "az"
          ? "Hava məlumatı alına bilmədi. İnternet bağlantınızı yoxlayın."
          : "Could not fetch weather data. Check your internet connection.");
      }
    } catch {
      setWeatherError(currentLang === "az"
        ? "Xəta baş verdi. Bir az sonra yenidən cəhd edin."
        : "An error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }, [city]);

  useEffect(() => {
    try {
      const lsLang  = localStorage.getItem("wm_lang") as Lang | null;
      const lsCity  = localStorage.getItem("wm_city");
      const lsLatS  = localStorage.getItem("wm_lat");
      const lsLonS  = localStorage.getItem("wm_lon");
      const lsTheme = localStorage.getItem("wm_theme");
      const raw     = localStorage.getItem("havai-demo-user");

      const lsUnit  = localStorage.getItem("wm_unit");
      if (lsLang === "az" || lsLang === "en" || lsLang === "tr" || lsLang === "ru") setLang(lsLang);
      if (lsCity) _setCity(lsCity);
      if (lsTheme === "dark" || lsTheme === "light" || lsTheme === "midnight") setTheme(lsTheme);
      if (lsUnit === "C" || lsUnit === "F") setUnitState(lsUnit);
      if (raw) setMockUser(JSON.parse(raw));

      // Keşlənmiş koordinatlar varsa — birbaşa onlardan yüklə.
      // Bu, yenilənmədə "Bakı → IP → real" flash-ını aradan qaldırır.
      const cachedLat = lsLatS ? parseFloat(lsLatS) : NaN;
      const cachedLon = lsLonS ? parseFloat(lsLonS) : NaN;
      if (!isNaN(cachedLat) && !isNaN(cachedLon)) {
        setLat(cachedLat); setLon(cachedLon);
        skipNextCityLoad.current = true;
        const currentLang: Lang = (lsLang === "az" || lsLang === "en" || lsLang === "tr" || lsLang === "ru") ? lsLang : "az";
        setIsLoading(true);
        fetchWeather({ lat: cachedLat, lon: cachedLon }, currentLang).then(data => {
          if (data) { setWeather(data); setWeatherError(null); _setCity(data.current.city); }
          setIsLoading(false);
        });
      }
    } catch {}
  }, []);

  useEffect(() => { try { localStorage.setItem("wm_lang", lang); } catch {} }, [lang]);
  useEffect(() => { try { localStorage.setItem("wm_city", city); } catch {} }, [city]);

  useEffect(() => {
    if (skipNextCityLoad.current) { skipNextCityLoad.current = false; return; }
    loadWeather({ city }, lang);
  }, [city, lang, loadWeather]);

  useEffect(() => {
    const applyCoords = (la: number, lo: number) => {
      setLat(la); setLon(lo);
      try { localStorage.setItem("wm_lat", String(la)); localStorage.setItem("wm_lon", String(lo)); } catch {}
      setIsLoading(true);
      fetchWeather({ lat: la, lon: lo }, lang).then((data) => {
        if (data) { setWeather(data); setWeatherError(null); skipNextCityLoad.current = true; _setCity(data.current.city); }
        setIsLoading(false);
      });
    };

    // GPS uğursuz olanda: keşlənmiş koordinat yoxdursa IP fallback-ə düş.
    // Keş varsa (localStorage effektindən artıq yüklənib) — IP-yə getmə,
    // çünki IP şəhər adı (Karaköy/Istanbul) istifadəçinin real GPS yerindən fərqli ola bilər.
    const ipFallback = async () => {
      try {
        const hasCache = !isNaN(parseFloat(localStorage.getItem("wm_lat") ?? ""));
        if (hasCache) return;
        const res = await fetch("/api/geo");
        const data = await res.json();
        if (data?.available) applyCoords(data.lat, data.lon);
      } catch {}
    };

    if (!navigator?.geolocation) { ipFallback(); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => applyCoords(pos.coords.latitude, pos.coords.longitude),
      () => { ipFallback(); },
      { timeout: 5000 }
    );
  }, []);

  function setCity(name: string) { _setCity(name); setLat(null); setLon(null); }

  function setCoords(newLat: number, newLon: number, cityName?: string) {
    setLat(newLat); setLon(newLon);
    try { localStorage.setItem("wm_lat", String(newLat)); localStorage.setItem("wm_lon", String(newLon)); } catch {}
    if (cityName) _setCity(cityName);
    loadWeather({ lat: newLat, lon: newLon }, lang);
  }

  function setIsPremium(v: boolean) {
    setIsPremiumState(v);
    // ödənişdən sonra keşi yenilə ki, növbəti girişdə dərhal açıq görünsün
    try { if (supaUser) localStorage.setItem(`wm_premium_${supaUser.id}`, v ? "1" : "0"); } catch {}
  }

  async function saveCity(c: { city_name: string; country?: string; lat?: number; lon?: number }) {
    if (!supaUser) return;
    const row = {
      user_id:   supaUser.id,
      city_name: c.city_name,
      country:   c.country ?? null,
      lat:       c.lat     ?? null,
      lon:       c.lon     ?? null,
    };
    const { error } = await supabase
      .from("saved_cities")
      .upsert(row, { onConflict: "user_id,city_name", ignoreDuplicates: true });
    if (!error) {
      setSavedCities((prev) =>
        prev.some((x) => x.city_name === c.city_name)
          ? prev
          : [...prev, { id: Date.now().toString(), ...row }]
      );
    }
  }

  async function removeCity(city_name: string) {
    if (!supaUser) return;
    await supabase
      .from("saved_cities")
      .delete()
      .eq("user_id", supaUser.id)
      .eq("city_name", city_name);
    setSavedCities((prev) => prev.filter((c) => c.city_name !== city_name));
  }

  function login(_name?: string, _email?: string, _plan?: "free" | "premium") {}

  function demoLogin(email: string, name: string, plan: "free" | "premium" = "free") {
    const u: AppUser = { email, name: name || email.split("@")[0], plan };
    try { localStorage.setItem("havai-demo-user", JSON.stringify(u)); } catch {}
    setMockUser(u);
    setIsPremiumState(plan === "premium");
    setPremiumLoading(false);
  }

  async function logout() {
    // Demo sessiyasını təmizlə
    try { localStorage.removeItem("havai-demo-user"); } catch {}
    setMockUser(null);
    // Supabase sessiyasını da təmizlə
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {}
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
      const ref = url.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
      if (ref) localStorage.removeItem(`sb-${ref}-auth-token`);
    } catch {}
    window.location.href = "/";
  }

  return (
    <AppContext.Provider value={{
      unit, setUnit,
      lang, setLang,
      city, setCity,
      theme, toggleTheme, setTheme,
      lat, lon, setCoords,
      weather, weatherError, isLoading,
      authState, user,
      isPremium: mockUser?.plan === "premium" ? true : isPremium,
      premiumLoading, setIsPremium, refreshPremium,
      savedCities, saveCity, removeCity,
      login, demoLogin, logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
