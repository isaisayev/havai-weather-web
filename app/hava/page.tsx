"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/context";
import { t } from "@/lib/translations";
import type { HourlyData } from "@/lib/mockData";
import { conditionIcons } from "@/lib/mockData";
import WeatherIllustration from "@/components/WeatherIllustration";
import dynamic from "next/dynamic";
import NotificationSetupModal from "@/components/NotificationSetupModal";
import NowcastCard from "@/components/NowcastCard";
import HealthCard from "@/components/HealthCard";

const WeatherMapCard = dynamic(() => import("@/components/WeatherMapCard"), {
  ssr: false,
  loading: () => (
    <div style={{ flex:1, minHeight:300, borderRadius:20, background:"rgba(8,13,34,0.68)",
      border:"1px solid rgba(255,255,255,0.10)", display:"flex",
      alignItems:"center", justifyContent:"center" }}>
      <Loader2 size={22} className="animate-spin" style={{color:"rgba(238,242,255,0.30)"}}/>
    </div>
  ),
});

import {
  Search, Droplets, Wind, Eye, Sunrise, Sunset, Gauge,
  Loader2, MapPin, LocateFixed, Bookmark, BookmarkCheck,
  Moon, Sun, Bot, Crown, MessageSquare,
  ChevronRight,
} from "lucide-react";

import { FJ, FV, C, glass } from "@/lib/design";

/* ── Condition + time → card gradient ───────────────────────────────── */
function condGradient(cond: string, isDay: boolean, hour: number): string {
  if (!isDay) {
    const nightMap: Record<string, string> = {
      clear:  "linear-gradient(145deg,#0a0f2e 0%,#111836 50%,#0a0f2e 100%)",
      cloudy: "linear-gradient(145deg,#111520 0%,#1c2030 50%,#111520 100%)",
      rainy:  "linear-gradient(145deg,#080e28 0%,#0e1a3a 50%,#080e28 100%)",
      stormy: "linear-gradient(145deg,#08091a 0%,#12132a 50%,#08091a 100%)",
      snowy:  "linear-gradient(145deg,#0d1530 0%,#162040 50%,#0d1530 100%)",
    };
    return nightMap[cond] ?? "linear-gradient(145deg,#0a0f2e 0%,#0e1535 50%,#0a0f2e 100%)";
  }
  if (hour >= 5 && hour < 8)   // sunrise
    return "linear-gradient(145deg,#1a1830 0%,#2d2845 30%,#3d2a1a 70%,#2a1e0e 100%)";
  if (hour >= 18 && hour < 21) // sunset
    return "linear-gradient(145deg,#1a0e2a 0%,#2e1540 30%,#3d1f0e 70%,#281208 100%)";
  // Daytime
  const dayMap: Record<string, string> = {
    sunny:         "linear-gradient(145deg,#0c2444 0%,#1a3a6a 45%,#0c2444 100%)",
    clear:         "linear-gradient(145deg,#0a1e44 0%,#183260 50%,#0a1e44 100%)",
    partly_cloudy: "linear-gradient(145deg,#0f2040 0%,#1e3560 45%,#0f2040 100%)",
    cloudy:        "linear-gradient(145deg,#141c2e 0%,#233044 50%,#141c2e 100%)",
    rainy:         "linear-gradient(145deg,#091830 0%,#122848 50%,#091830 100%)",
    drizzle:       "linear-gradient(145deg,#0c1c35 0%,#162d50 50%,#0c1c35 100%)",
    stormy:        "linear-gradient(145deg,#0a0e20 0%,#161c35 50%,#0a0e20 100%)",
    snowy:         "linear-gradient(145deg,#101e38 0%,#1e3055 50%,#101e38 100%)",
    foggy:         "linear-gradient(145deg,#141c28 0%,#1e2c3c 50%,#141c28 100%)",
    windy:         "linear-gradient(145deg,#0c1e3c 0%,#1a3060 50%,#0c1e3c 100%)",
  };
  return dayMap[cond] ?? "linear-gradient(145deg,#0f1a35 0%,#1a2d50 50%,#0f1a35 100%)";
}

/* ── Time parse ──────────────────────────────────────────────────────── */
function parseHour(t?: string): number {
  if (!t) return 12;
  const c = t.replace(/\s?(AM|PM)/i, "");
  const h = parseInt(c.split(":")[0], 10);
  if (t.toLowerCase().includes("pm") && h !== 12) return h + 12;
  if (t.toLowerCase().includes("am") && h === 12) return 0;
  return isNaN(h) ? 12 : h;
}

/* ── Sky glow accent for hero card ──────────────────────────────────── */
function skyAccent(cond: string, isDay: boolean, hour: number): string {
  if (!isDay) return "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(56,78,180,0.28) 0%,transparent 70%)";
  if (hour >= 5  && hour < 8)  return "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(251,146,60,0.30) 0%,transparent 70%)";
  if (hour >= 18 && hour < 21) return "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(168,85,247,0.26) 0%,transparent 70%)";
  const m: Record<string, string> = {
    sunny:         "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(251,191,36,0.26) 0%,transparent 70%)",
    partly_cloudy: "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(96,165,250,0.22) 0%,transparent 70%)",
    rainy:         "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(59,130,246,0.22) 0%,transparent 70%)",
    stormy:        "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(99,102,241,0.24) 0%,transparent 70%)",
    snowy:         "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(186,230,253,0.22) 0%,transparent 70%)",
  };
  return m[cond] ?? "radial-gradient(ellipse 80% 50% at 70% 0%,rgba(75,142,239,0.20) 0%,transparent 70%)";
}


interface GeoResult { name: string; country: string; state: string | null; lat: number; lon: number; }


/* ══ 24-HOUR WEATHER CARD ════════════════════════════════════════════ */
function HourlyCard({ hourly, condition, city, country, isDay, hour, lang }: {
  hourly: HourlyData[];
  condition: string;
  city: string;
  country?: string;
  isDay: boolean;
  hour: number;
  lang: string;
}) {
  const SLOT = 80;
  const CHART_H = 90;
  const PAD_T = 22, PAD_B = 10;

  const temps = hourly.map(h => h.temp);
  const minT  = Math.min(...temps);
  const maxT  = Math.max(...temps);
  const rangeT = maxT - minT || 1;

  const pts = hourly.map((_, i) => ({
    x: SLOT * 0.5 + i * SLOT,
    y: PAD_T + (1 - (temps[i] - minT) / rangeT) * (CHART_H - PAD_T - PAD_B),
  }));

  const curve = pts.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x},${pt.y}`;
    const p = pts[i - 1];
    const cx = (p.x + pt.x) / 2;
    return acc + ` C ${cx},${p.y} ${cx},${pt.y} ${pt.x},${pt.y}`;
  }, "");

  const W = hourly.length * SLOT;
  const fill = `${curve} L ${pts[pts.length-1].x},${CHART_H} L ${pts[0].x},${CHART_H} Z`;

  /* ── Wikipedia city landmark photo ────────────────────────── */
  const [cityPhoto, setCityPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (!city) return;
    let ignore = false;          // yalnız ən son sorğu qalib gəlsin (race-safe)
    setCityPhoto(null);
    // v=3 — köhnə brauzer keşini (sınıq 1200px URL-ləri) keç
    fetch(`/api/city-photo?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country ?? "")}&v=3`)
      .then(r => r.json())
      .then(d => { if (!ignore && d.url) setCityPhoto(d.url); })
      .catch(() => {});
    return () => { ignore = true; };
  }, [city, country]);

  const cardBg = condGradient(condition, isDay, hour);

  return (
    <div style={{ position: "relative", borderRadius: 20, overflow: "hidden",
      boxShadow: "0 8px 40px rgba(0,0,0,0.40)", minHeight: 210,
      background: cardBg,
      border: "1px solid rgba(255,255,255,0.07)",
    }}>
      {/* ── City landmark photo (Wikipedia) — fade in when ready ── */}
      {cityPhoto && (
        <>
          <motion.img
            key={cityPhoto}
            src={cityPhoto}
            alt={city}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            onError={() => setCityPhoto(null)}
            style={{ position:"absolute", inset:0, width:"100%", height:"100%",
              objectFit:"cover", objectPosition:"center 40%",
              filter:"brightness(0.55) saturate(1.1)",
              pointerEvents:"none",
            }}
          />
          {/* Oxunaqlıq üçün gradient overlay — kartın ölçüsünə tam oturur */}
          <div style={{ position:"absolute", inset:0, pointerEvents:"none",
            background:"linear-gradient(to bottom, rgba(8,13,34,0.72) 0%, rgba(8,13,34,0.30) 40%, rgba(8,13,34,0.62) 100%)" }}/>
        </>
      )}

      {/* ── Content ─────────────────────────────────────────────── */}
      <div style={{ position:"relative", zIndex:2 }}>
        {/* Header */}
        <div className="px-5 pt-4 pb-2">
          <div>
            <p style={{ fontSize:10, color:"rgba(238,242,255,0.40)", textTransform:"uppercase",
              letterSpacing:"0.18em", fontWeight:700, fontFamily:FJ }}>
              {lang==="az" ? "Saatlıq · 24 Saat" : "Hourly · 24 Hours"}
            </p>
            <p style={{ fontSize:13, color:C.muted, fontWeight:600, fontFamily:FJ, marginTop:2 }}>
              {city}{country ? ` · ${country}` : ""}
            </p>
          </div>
        </div>

        {/* Scrollable chart + pills */}
        <div className="overflow-x-auto scrollbar-none">
          <div style={{ width: W + 32, paddingLeft:16, paddingRight:16 }}>

            {/* SVG temperature curve */}
            <svg viewBox={`0 0 ${W} ${CHART_H}`}
              style={{ width:W, height:CHART_H, display:"block", overflow:"visible" }}>
              <defs>
                <linearGradient id="hrFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4b8eef" stopOpacity="0.35"/>
                  <stop offset="100%" stopColor="#4b8eef" stopOpacity="0.01"/>
                </linearGradient>
                <linearGradient id="hrLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#4b8eef"/>
                  <stop offset="50%" stopColor="#818cf8"/>
                  <stop offset="100%" stopColor="#22d3ee"/>
                </linearGradient>
                <filter id="dotGlow">
                  <feGaussianBlur stdDeviation="2" result="b"/>
                  <feFlood floodColor="#4b8eef" floodOpacity="0.6" result="c"/>
                  <feComposite in="c" in2="b" operator="in" result="g"/>
                  <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>

              {/* Filled area */}
              <path d={fill} fill="url(#hrFill)"/>
              {/* Curve line */}
              <path d={curve} fill="none" stroke="url(#hrLine)" strokeWidth="2" strokeLinecap="round"/>

              {/* Temp labels + dots */}
              {pts.map((pt, i) => (
                <g key={i}>
                  {/* Glowing dot */}
                  <circle cx={pt.x} cy={pt.y} r="3.5" fill="#4b8eef" filter="url(#dotGlow)"/>
                  <circle cx={pt.x} cy={pt.y} r="2" fill="#fff"/>
                  {/* Temperature label above */}
                  <text x={pt.x} y={pt.y - 9} textAnchor="middle"
                    fill="rgba(238,242,255,0.82)" fontSize="10.5" fontWeight="700"
                    fontFamily="var(--font-jakarta),system-ui,sans-serif">
                    {temps[i]}°
                  </text>
                </g>
              ))}
            </svg>

            {/* Hour pills */}
            <div style={{ display:"flex", width:W }}>
              {hourly.map((h, i) => {
                const isFirst = i === 0;
                return (
                  <motion.div key={h.time}
                    initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}
                    transition={{ delay: i * 0.018 }}
                    style={{ width:SLOT, flexShrink:0,
                      display:"flex", flexDirection:"column", alignItems:"center", gap:4,
                      padding:"8px 4px 12px",
                    }}>
                    <span style={{ fontSize:11, fontWeight:isFirst?800:600, fontFamily:FJ,
                      color: isFirst ? "#60a5fa" : "rgba(238,242,255,0.42)" }}>
                      {h.time}
                    </span>
                    {h.precipChance > 0 && (
                      <span style={{ fontSize:9, color:"#60a5fa", fontWeight:700 }}>{h.precipChance}%</span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════ */
export default function HavaPage() {
  const { lang, city, setCity, setCoords, weather, weatherError,
          isLoading, authState, isPremium, savedCities, saveCity, removeCity, lat, lon } = useApp();
  const tr = t[lang];

  const [query, setQuery]           = useState("");
  const [geoResults, setGeoResults] = useState<GeoResult[]>([]);
  const [searching, setSearching]   = useState(false);
  const [showDrop, setShowDrop]     = useState(false);
  const [locating, setLocating]     = useState(false);
  const [geoError, setGeoError]     = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inputRef    = useRef<HTMLInputElement>(null);

  const current = weather?.current;
  const isDay   = current?.isDay !== false;
  const hour    = parseHour(current?.localTime);

  /* Search */
  useEffect(() => {
    if (query.length < 2) { setGeoResults([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        setGeoResults(await r.json()); setShowDrop(true);
      } catch { setGeoResults([]); }
      finally { setSearching(false); }
    }, 350);
  }, [query]);

  const handleSearch = (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (query.trim()) { setCity(query.trim()); setQuery(""); setShowDrop(false); }
  };
  const pickResult = (r: GeoResult) => { setCoords(r.lat, r.lon, r.name); setQuery(""); setShowDrop(false); };
  const handleGeo = () => {
    setGeoError(null);
    setLocating(true);

    const onOk = (p: GeolocationPosition) => {
      setCoords(p.coords.latitude, p.coords.longitude);
      setLocating(false);
    };

    // GPS uğursuz olduqda (icazə rədd daxil) → IP fallback cəhd et.
    // Kullanıcı buttona vurub = konum istəyir, ona görə hər halda IP-yə düş.
    // IP fallback brauzer WiFi triangulasiyasından fərqlidir — Vercel edge
    // istifadəçinin real IP-sinə əsasən şəhər qaytarır.
    const onFail = async (err?: GeolocationPositionError) => {
      try {
        const res  = await fetch("/api/geo");
        const data = await res.json();
        if (data?.available) {
          setCoords(data.lat, data.lon, data.city ?? undefined);
          setLocating(false);
          return;
        }
      } catch {}
      setLocating(false);
      const denied = err?.code === 1;
      setGeoError(denied
        ? (lang === "az" ? "Konum icazəsi rədd edildi. Brauzer ayarlarından icazə verin."
                         : "Location permission denied. Enable it in browser settings.")
        : (lang === "az" ? "Konum müəyyən edilmədi."
                         : "Location unavailable."));
    };

    if (!navigator?.geolocation) { onFail(); return; }

    // Yalnız GPS (enableHighAccuracy:true) — brauzer WiFi triangulasiyasına düşmə,
    // çünki o yanlış şəhər (Karaköy kimi) qaytara bilər.
    // maximumAge:0 — həmişə təzə ölçüm, keşlənmiş köhnə mövqedən qaç.
    navigator.geolocation.getCurrentPosition(
      onOk, onFail,
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  };

  const heroAccent = useMemo(
    () => current ? skyAccent(current.condition, isDay, hour) : "",
    [current?.condition, isDay, hour],
  );

  const features = [
    { icon:Bookmark,     href:"/saved",       color:"#60a5fa", title:tr.saved,     sub:lang==="az"?"Şəhərlər":"Cities" },
    { icon:Bot,          href:"/ai-meslehet", color:"#a78bfa", title:tr.aiAdvice,  sub:lang==="az"?"Geyim & plan":"Outfit & plan" },
    { icon:MessageSquare,href:"/ai-chat",     color:"#22d3ee", title:tr.aiChat,    sub:lang==="az"?"AI söhbəti":"AI chat" },
    { icon:Crown,        href:"/premium",     color:"#fbbf24", title:tr.premium,   sub:lang==="az"?"Bütün AI":"All AI" },
  ];

  return (
    <div style={{ fontFamily:FJ }} className="space-y-3 pb-4">

      <NotificationSetupModal />

      {/* ══ SEARCH ═══════════════════════════════════════════════════ */}
      <div style={{ position:"relative", zIndex:50 }}>
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          {searching
            ? <Loader2 size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 animate-spin" style={{color:C.dim}}/>
            : <Search   size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:C.dim}}/>}
          <input
            ref={inputRef}
            value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr.searchPlaceholder}
            enterKeyHint="search" autoComplete="off"
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl outline-none transition-all"
            style={{...glass(), border:"1.5px solid rgba(255,255,255,0.12)", color:C.text, paddingLeft:36, fontSize:16, scrollMarginBottom:120}}
            onFocus={e=>{
              e.currentTarget.style.borderColor="rgba(75,142,239,0.50)";
              e.currentTarget.style.boxShadow="0 0 0 3px rgba(75,142,239,0.12)";
              // Mobil klaviatura tam açılana qədər gözlə (iOS ~250ms, Android ~300ms),
              // sonra inputu görünən mərkəzə sürüşdür.
              // visualViewport listener istifadə etmirik — animasiya zamanı dəfələrlə
              // atılır və {once:true} vaxtından əvvəl işə düşür.
              setTimeout(() => {
                inputRef.current?.scrollIntoView({ behavior:"smooth", block:"center" });
              }, 450);
            }}
            onBlur={e =>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)"; e.currentTarget.style.boxShadow="0 4px 24px rgba(0,0,0,0.28)"; setTimeout(()=>setShowDrop(false),180);}}/>
          <AnimatePresence>
            {showDrop && geoResults.length > 0 && (
              <motion.div initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}}
                className="absolute top-full mt-2 left-0 right-0 z-30 rounded-2xl overflow-hidden" style={glass()}>
                {geoResults.map((r,i)=>(
                  <button key={i} type="button" onMouseDown={()=>pickResult(r)}
                    className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 cursor-pointer"
                    style={{color:C.muted, borderBottom:i<geoResults.length-1?`1px solid ${C.border}`:"none"}}
                    onMouseEnter={e=>{e.currentTarget.style.background="rgba(75,142,239,0.12)";}}
                    onMouseLeave={e=>{e.currentTarget.style.background="transparent";}}>
                    <MapPin size={11} style={{color:C.dim}}/>
                    <span style={{color:C.text, fontWeight:600}}>{r.name}</span>
                    <span className="ml-auto text-xs" style={{color:C.dim}}>{r.state?`${r.state}, `:""}{r.country}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button type="button" onClick={handleGeo} disabled={locating}
          className="w-11 flex items-center justify-center rounded-2xl cursor-pointer disabled:opacity-40"
          style={glass({})}>
          {locating ? <Loader2 size={15} className="animate-spin" style={{color:C.muted}}/> : <LocateFixed size={15} strokeWidth={1.8} style={{color:C.muted}}/>}
        </button>
        <button type="submit"
          className="text-white rounded-2xl px-5 py-2.5 text-sm font-bold cursor-pointer hover:brightness-110 shrink-0"
          style={{background:C.grad, boxShadow:"0 4px 14px rgba(75,142,239,0.35)"}}>
          {tr.search}
        </button>
      </form>
      </div>

      {weatherError && (
        <div className="px-4 py-2.5 rounded-2xl text-sm"
          style={{background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.25)", color:"rgba(252,165,165,0.90)"}}>
          ⚠ {weatherError}
        </div>
      )}

      {geoError && (
        <div className="px-4 py-2.5 rounded-2xl text-sm flex items-center justify-between gap-3"
          style={{background:"rgba(251,191,36,0.12)", border:"1px solid rgba(251,191,36,0.25)", color:"rgba(251,191,36,0.92)"}}>
          <span>⚠ {geoError}</span>
          <button onClick={()=>setGeoError(null)} className="shrink-0 opacity-60 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      {/* ══ LOADING ═══════════════════════════════════════════════════ */}
      {!current && isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-3 animate-pulse rounded-3xl" style={{height:300,...glass()}}/>
          <div className="md:col-span-2 animate-pulse rounded-3xl" style={{height:300,...glass()}}/>
        </div>
      )}

      {/* ══ DASHBOARD ══════════════════════════════════════════════════ */}
      {current && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.4}} className="space-y-3">

          {/* ── ROW 1: Hero (3) + Map (2) ─────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 md:items-stretch">

            {/* HERO CARD */}
            <motion.div className="md:col-span-3" style={{
              ...glass({borderRadius:24, padding:0, overflow:"hidden"}),
              boxShadow:"0 8px 40px rgba(0,0,0,0.35)", position:"relative",
            }}
              initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:0.4}}>
              <div style={{position:"absolute", inset:0, background:heroAccent, pointerEvents:"none"}}/>

              <div className="p-5 relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
                      style={{background:"rgba(75,142,239,0.15)", border:"1px solid rgba(75,142,239,0.25)"}}>
                      <MapPin size={11} style={{color:C.accent}}/>
                      <span style={{fontSize:13, fontWeight:700, color:C.text}}>{current.city}</span>
                      {current.country && <span style={{fontSize:11, color:C.muted}}>· {current.country}</span>}
                    </div>
                    {current.localTime && (
                      <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs"
                        style={{background:"rgba(255,255,255,0.08)", color:C.muted}}>
                        {!isDay ? <Moon size={10} style={{color:"#818cf8"}}/> : <Sun size={10} style={{color:C.amber}}/>}
                        <span style={{fontWeight:600}}>{current.localTime}</span>
                        <span style={{color:C.dim, marginLeft:2}}>
                          {!isDay?"🌙":hour<8?"🌅":hour<12?"🌤️":hour<17?"☀️":hour<20?"🌇":"🌙"}
                        </span>
                      </div>
                    )}
                    {isLoading && <Loader2 size={10} className="animate-spin" style={{color:C.dim}}/>}
                  </div>
                  {authState !== "guest" && (() => {
                    const saved = savedCities.some(c => c.city_name === current.city);
                    return (
                      <motion.button whileTap={{scale:0.88}}
                        onClick={()=>saved?removeCity(current.city):saveCity({city_name:current.city,country:current.country})}
                        className="w-9 h-9 flex items-center justify-center rounded-xl cursor-pointer"
                        style={{background:"rgba(255,255,255,0.08)",color:saved?C.amber:C.dim,border:`1px solid ${C.border}`}}>
                        {saved?<BookmarkCheck size={14} strokeWidth={2}/>:<Bookmark size={14} strokeWidth={1.8}/>}
                      </motion.button>
                    );
                  })()}
                </div>

                <p style={{fontSize:10,color:C.dim,textTransform:"uppercase",letterSpacing:"0.18em",fontWeight:700,marginBottom:2}}>
                  {lang==="az"?"Hava · İndi":"Weather · Now"}
                </p>
                <p style={{fontSize:14,color:C.muted,textTransform:"capitalize",marginBottom:8}}>{current.description}</p>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-end gap-1.5">
                      <span style={{fontSize:"clamp(4.5rem,15vw,6rem)",fontWeight:700,letterSpacing:"-0.03em",lineHeight:1,color:C.text,fontFamily:FV}}>
                        {current.temp}°
                      </span>
                      <span style={{fontSize:22,fontWeight:600,color:C.muted,paddingBottom:10}}>C</span>
                    </div>
                    <p style={{fontSize:13,color:C.muted,marginTop:4}}>
                      {lang==="az"?"Hiss edilən ":"Feels like "}
                      <strong style={{color:C.text}}>{current.feelsLike}°C</strong>
                    </p>
                    {weather?.daily[0] && (
                      <p style={{fontSize:11,color:C.dim,marginTop:2}}>↑{weather.daily[0].high}° · ↓{weather.daily[0].low}°</p>
                    )}
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {[
                        {Icon:Eye,      v:`${current.visibility}km`, c:"#22d3ee"},
                        {Icon:Droplets, v:`${current.humidity}%`,    c:C.accent},
                        {Icon:Wind,     v:`${current.windSpeed}km/h`,c:"#a78bfa"},
                      ].map(({Icon,v,c})=>(
                        <div key={v} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl"
                          style={{background:"rgba(255,255,255,0.08)",border:`1px solid ${C.border}`}}>
                          <Icon size={12} style={{color:c}} strokeWidth={2}/>
                          <span style={{fontSize:11,fontWeight:600,color:C.muted}}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <motion.div animate={{y:[0,-10,0]}} transition={{repeat:Infinity,duration:5,ease:"easeInOut"}}
                    style={{filter:"drop-shadow(0 16px 32px rgba(0,0,0,0.30))"}}>
                    <WeatherIllustration condition={current.condition} isDay={isDay} size={160}/>
                  </motion.div>
                </div>
              </div>

              <div style={{background:"rgba(0,0,0,0.18)",borderTop:`1px solid ${C.border}`,backdropFilter:"blur(8px)"}}>
                <div className="px-5 py-3 grid grid-cols-4 gap-2 text-center">
                  {[
                    {Icon:Sunrise,  label:tr.sunrise,  val:current.sunrise,       c:"#fbbf24",bg:"rgba(251,191,36,0.12)"},
                    {Icon:Sunset,   label:tr.sunset,   val:current.sunset,         c:"#fb923c",bg:"rgba(251,146,60,0.12)"},
                    {Icon:Gauge,    label:tr.pressure, val:`${current.pressure}`,  c:"#a78bfa",bg:"rgba(167,139,250,0.12)"},
                    {Icon:Droplets, label:tr.humidity, val:`${current.humidity}%`, c:"#60a5fa",bg:"rgba(96,165,250,0.12)"},
                  ].map(({Icon,label,val,c,bg})=>(
                    <div key={label} className="flex flex-col items-center gap-1.5">
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{background:bg}}>
                        <Icon size={13} strokeWidth={1.8} style={{color:c}}/>
                      </div>
                      <span style={{fontSize:9,color:C.dim,textTransform:"uppercase",letterSpacing:"0.10em",fontWeight:700}}>{label}</span>
                      <span style={{fontSize:12,fontWeight:700,color:C.text}}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* LEAFLET MAP CARD */}
            <div className="md:col-span-2" style={{ display:"flex", flexDirection:"column" }}>
              <WeatherMapCard
                currentCity={current.city}
                currentTemp={current.temp}
                currentLat={lat ?? undefined}
                currentLon={lon ?? undefined}
              />
            </div>
          </div>

          {/* ── Nowcast + Sağlamlıq (Open-Meteo) ──────────────────── */}
          {/* flex — biri gizlənəndə (məs. yağış yoxdursa Nowcast null) digəri tam eni tutur */}
          <div className="flex flex-col md:flex-row gap-3 md:items-stretch">
            <NowcastCard lat={lat ?? undefined} lon={lon ?? undefined} lang={lang} />
            <HealthCard lat={lat ?? undefined} lon={lon ?? undefined} lang={lang} isPremium={isPremium} />
          </div>

          {/* ── ROW 2: 24h Card (full width) ──────────────────────── */}
          {weather?.hourly?.length ? (
            <HourlyCard
              hourly={weather.hourly}
              condition={current.condition}
              city={current.city}
              country={current.country}
              isDay={isDay}
              hour={hour}
              lang={lang}
            />
          ) : (
            <div style={glass({height:210, display:"flex", alignItems:"center", justifyContent:"center"})}>
              <Loader2 size={22} className="animate-spin" style={{color:C.dim}}/>
            </div>
          )}

          {/* ── 7 günlük proqnoz (mobil home kimi) ────────────────── */}
          {weather?.daily?.length ? (
            <div style={glass({ padding: 16 })}>
              <p style={{ fontSize:10, color:C.dim, textTransform:"uppercase", letterSpacing:"0.12em",
                fontWeight:700, fontFamily:FJ, marginBottom:12 }}>
                {lang==="az" ? "7 günlük proqnoz" : "7-day forecast"}
              </p>
              <div className="flex flex-col">
                {weather.daily.map((day, i) => (
                  <div key={i} className="flex items-center gap-3"
                    style={{ padding:"10px 0", borderTop: i>0 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:14, fontWeight:600, color:C.text, fontFamily:FJ }}>{day.day}</p>
                      <p style={{ fontSize:11, color:C.dim, fontFamily:FJ }}>{day.date}</p>
                    </div>
                    <span style={{ fontSize:20 }}>{conditionIcons[day.condition] ?? "☀️"}</span>
                    {day.precipChance > 0 && (
                      <span style={{ fontSize:12, color:"#60a5fa", minWidth:40, fontFamily:FJ }}>💧{day.precipChance}%</span>
                    )}
                    <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                      <span style={{ fontSize:15, fontWeight:700, color:C.text, minWidth:38, textAlign:"right", fontFamily:FJ }}>{day.high}°</span>
                      <span style={{ fontSize:15, color:C.dim, minWidth:38, textAlign:"right", fontFamily:FJ }}>{day.low}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* ── ROW 3: Feature cards ──────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {features.map((fc,i)=>(
              <motion.div key={fc.href}
                initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:0.06+i*0.05}}
                whileHover={{y:-3,transition:{duration:0.15}}} whileTap={{scale:0.97}}>
                <Link href={fc.href} className="block outline-none">
                  <div style={{...glass({padding:"16px"}),position:"relative",overflow:"hidden"}}>
                    <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${fc.color}60,transparent)`,borderRadius:"2px 2px 0 0"}}/>
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-3"
                      style={{background:`${fc.color}18`,border:`1px solid ${fc.color}28`}}>
                      <fc.icon size={18} strokeWidth={1.8} style={{color:fc.color}}/>
                    </div>
                    <p style={{fontSize:13,fontWeight:700,color:C.text,marginBottom:2}}>{fc.title}</p>
                    <p style={{fontSize:11,color:C.dim,marginBottom:10}}>{fc.sub}</p>
                    <div className="flex items-center gap-0.5">
                      <span style={{fontSize:11,fontWeight:700,color:fc.color}}>{lang==="az"?"Aç":"Open"}</span>
                      <ChevronRight size={11} style={{color:fc.color}}/>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

        </motion.div>
      )}
    </div>
  );
}
