"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/lib/context";
import WeatherIllustration from "@/components/WeatherIllustration";
import {
  Droplets, Wind, Sunrise, Sunset, Gauge, Crown,
  Sparkles, Shirt, MessageSquare, ArrowRight, CalendarCheck,
} from "lucide-react";

import { FJ, FV, C, glass } from "@/lib/design";

/* ── Condition → gradient per day card ──────────────────────────────── */
function dayAccent(cond: string): string {
  const m: Record<string, string> = {
    sunny:        "rgba(251,191,36,0.08)",
    clear:        "rgba(75,142,239,0.08)",
    partly_cloudy:"rgba(96,165,250,0.07)",
    cloudy:       "rgba(100,116,139,0.07)",
    rainy:        "rgba(59,130,246,0.10)",
    drizzle:      "rgba(59,130,246,0.08)",
    stormy:       "rgba(99,102,241,0.10)",
    snowy:        "rgba(186,230,253,0.09)",
    foggy:        "rgba(148,163,184,0.07)",
    windy:        "rgba(34,211,238,0.07)",
  };
  return m[cond] ?? "rgba(75,142,239,0.06)";
}

/* ── Temp range bar ─────────────────────────────────────────────────── */
function TempBar({ low, high, globalMin, globalMax }: {
  low: number; high: number; globalMin: number; globalMax: number;
}) {
  const range = globalMax - globalMin || 1;
  const left  = ((low  - globalMin) / range) * 100;
  const width = Math.max(((high - low) / range) * 100, 6);
  return (
    <div style={{ position:"relative", height:5, borderRadius:99,
      background:"rgba(255,255,255,0.08)", flex:1, minWidth:60 }}>
      <div style={{ position:"absolute", top:0, left:`${left}%`, width:`${width}%`,
        height:"100%", borderRadius:99,
        background:"linear-gradient(to right,#60a5fa,#818cf8,#f97316)" }} />
    </div>
  );
}

/* ══ Proqnoz Page ═══════════════════════════════════════════════════════ */
export default function ProqnozPage() {
  const { lang, weather, weatherError, isLoading, isPremium } = useApp();

  const isAz = lang === "az";

  if (weatherError) return (
    <div className="px-4 py-3 rounded-2xl text-sm"
      style={{ background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.25)",
        color:"rgba(252,165,165,0.90)", fontFamily:FJ }}>
      ⚠ {weatherError}
    </div>
  );

  if (!weather) return isLoading ? (
    <div className="space-y-3 animate-pulse">
      {[180, 200, 320].map((h, i) => (
        <div key={i} style={{ ...glass(), height:h }}/>
      ))}
    </div>
  ) : null;

  const { current, daily } = weather;
  const isDay = current.isDay !== false;
  const visibleDays = isPremium ? daily : daily.slice(0, 3);
  const globalMin = Math.min(...daily.map(d => d.low));
  const globalMax = Math.max(...daily.map(d => d.high));

  return (
    <div className="space-y-3 pb-4" style={{ fontFamily:FJ }}>

      {/* ── Header ──────────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.35 }}>
        <div className="flex items-center justify-between pt-1">
          <div>
            <p style={{ fontSize:10, color:C.dim, textTransform:"uppercase",
              letterSpacing:"0.18em", fontWeight:700 }}>
              {isAz ? "Proqnoz" : "Forecast"}
            </p>
            <h1 style={{ fontSize:22, fontWeight:700, color:C.text, letterSpacing:"-0.02em",
              marginTop:2, fontFamily:FV }}>
              {current.city}
              {current.country && <span style={{ fontSize:14, color:C.dim, fontWeight:500,
                marginLeft:6 }}>{current.country}</span>}
            </h1>
          </div>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4 }}>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl"
              style={{ background:"rgba(75,142,239,0.12)", border:`1px solid ${C.border}` }}>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"/>
              <span style={{ fontSize:10, fontWeight:700, color:"#7db8ff" }}>
                {isAz ? "Canlı" : "Live"}
              </span>
            </div>
            <span style={{ fontSize:12, color:C.muted }}>
              {current.localTime ?? ""}
            </span>
          </div>
        </div>
      </motion.div>

      {/* ── Current summary strip ────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.35, delay:0.05 }}>
        <div style={glass({ padding:0, overflow:"hidden" })}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
            padding:"16px 20px" }}>
            {/* Temp */}
            <div>
              <div style={{ fontSize:56, fontWeight:700, lineHeight:1, letterSpacing:"-0.03em",
                color:C.text, fontFamily:FV }}>
                {current.temp}°
                <span style={{ fontSize:22, fontWeight:600, color:C.muted, marginLeft:2 }}>C</span>
              </div>
              <p style={{ fontSize:13, color:C.muted, marginTop:4, textTransform:"capitalize" }}>
                {current.description}
              </p>
              <div className="flex gap-2 mt-3 flex-wrap">
                {[
                  { Icon:Droplets, v:`${current.humidity}%`,    c:"#60a5fa" },
                  { Icon:Wind,     v:`${current.windSpeed}km/h`,c:"#818cf8" },
                  { Icon:Gauge,    v:`${current.pressure}hPa`,  c:"#a78bfa" },
                ].map(({ Icon, v, c }) => (
                  <div key={v} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl"
                    style={{ background:"rgba(255,255,255,0.06)", border:`1px solid ${C.border}` }}>
                    <Icon size={11} strokeWidth={2} style={{ color:c }}/>
                    <span style={{ fontSize:11, fontWeight:600, color:C.muted }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Illustration */}
            <motion.div animate={{ y:[0,-8,0] }}
              transition={{ repeat:Infinity, duration:4.5, ease:"easeInOut" }}
              style={{ filter:"drop-shadow(0 12px 24px rgba(0,0,0,0.30))" }}>
              <WeatherIllustration condition={current.condition} isDay={isDay} size={110}/>
            </motion.div>
          </div>

          {/* Sunrise / Sunset strip */}
          <div style={{ borderTop:`1px solid ${C.border}`, background:"rgba(0,0,0,0.15)" }}>
            <div className="grid grid-cols-2 gap-0 px-5 py-3">
              {[
                { Icon:Sunrise, label:isAz?"Gün çıxışı":"Sunrise", val:current.sunrise, color:"#fbbf24", bg:"rgba(251,191,36,0.10)" },
                { Icon:Sunset,  label:isAz?"Gün batımı":"Sunset",  val:current.sunset,  color:"#fb923c", bg:"rgba(251,146,60,0.10)" },
              ].map(({ Icon, label, val, color, bg }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background:bg }}>
                    <Icon size={14} strokeWidth={1.8} style={{ color }}/>
                  </div>
                  <div>
                    <p style={{ fontSize:9, color:C.dim, textTransform:"uppercase",
                      letterSpacing:"0.12em", fontWeight:700 }}>{label}</p>
                    <p style={{ fontSize:14, fontWeight:700, color:C.text }}>{val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── 7 Günlük proqnoz ─────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.35, delay:0.15 }}>
        <div style={glass({ padding:0 })}>
          <div className="px-5 pt-4 pb-3 flex items-center justify-between">
            <p style={{ fontSize:10, color:C.dim, textTransform:"uppercase",
              letterSpacing:"0.18em", fontWeight:700 }}>
              {isAz ? "7 Günlük Proqnoz" : "7-Day Forecast"}
            </p>
            {!isPremium && (
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold"
                style={{ background:"rgba(251,191,36,0.10)", border:"1px solid rgba(251,191,36,0.22)",
                  color:"rgba(251,191,36,0.88)" }}>
                {isAz ? "3 gün · Premium 7" : "3 days · Premium 7"}
              </span>
            )}
          </div>

          <div className="px-4 pb-3">
            {visibleDays.map((day, i) => (
              <motion.div key={i}
                initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
                transition={{ delay: 0.20 + i * 0.06 }}>
                {/* Day row */}
                <div style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 4px",
                  borderRadius:14, background: dayAccent(day.condition) }}>

                  {/* Day + date */}
                  <div style={{ width:62, flexShrink:0 }}>
                    <p style={{ fontSize:13, fontWeight:700, color:C.text }}>{day.day}</p>
                    <p style={{ fontSize:10, color:C.dim, marginTop:1 }}>{day.date}</p>
                  </div>

                  {/* Weather illustration */}
                  <div style={{ width:36, flexShrink:0, display:"flex", justifyContent:"center" }}>
                    <WeatherIllustration condition={day.condition} isDay={true} size={34}/>
                  </div>

                  {/* Precip */}
                  <div style={{ width:30, flexShrink:0 }}>
                    {day.precipChance > 0 && (
                      <div className="flex items-center gap-0.5">
                        <Droplets size={9} style={{ color:"#60a5fa" }}/>
                        <span style={{ fontSize:10, color:"rgba(147,197,253,0.85)", fontWeight:600 }}>
                          {day.precipChance}%
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Temp range */}
                  <div style={{ flex:1, display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:12, color:"#93c5fd", fontWeight:700, width:28,
                      textAlign:"right", flexShrink:0 }}>{day.low}°</span>
                    <TempBar low={day.low} high={day.high}
                      globalMin={globalMin} globalMax={globalMax}/>
                    <span style={{ fontSize:12, color:"#fb923c", fontWeight:700, width:28,
                      flexShrink:0 }}>{day.high}°</span>
                  </div>
                </div>

                {i < visibleDays.length - 1 && (
                  <div style={{ height:1, background:"rgba(255,255,255,0.05)", margin:"0 4px" }}/>
                )}
              </motion.div>
            ))}

            {!isPremium && (
              <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
                transition={{ delay:0.70 }} className="pt-2">
                <Link href="/premium"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all hover:brightness-110"
                  style={{ background:"linear-gradient(135deg,rgba(251,191,36,0.12),rgba(249,115,22,0.10))",
                    border:"1px solid rgba(251,191,36,0.22)", color:"rgba(251,191,36,0.90)" }}>
                  <Crown size={13} strokeWidth={2}/>
                  {isAz ? "7 günlük proqnozu aç" : "Unlock 7-day forecast"}
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── AI shortcuts ─────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.35, delay:0.20 }}>
        {isPremium ? (
          <div style={glass({ padding:20 })}>
            <p style={{ fontSize:10, color:C.dim, textTransform:"uppercase",
              letterSpacing:"0.18em", fontWeight:700, marginBottom:12 }}>
              {isAz ? "AI Analiz" : "AI Analysis"}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { href:"/ai-meslehet", Icon:Shirt,         label:isAz?"Geyim məsləhəti":"Outfit advice", color:"#fbbf24", bg:"rgba(251,191,36,0.09)", border:"rgba(251,191,36,0.18)" },
                { href:"/ai-chat",     Icon:MessageSquare, label:isAz?"AI Söhbəti":"AI Chat",            color:"#60a5fa", bg:"rgba(96,165,250,0.09)",  border:"rgba(96,165,250,0.18)"  },
              ].map(({ href, Icon, label, color, bg, border }) => (
                <Link key={href} href={href}
                  className="flex items-center gap-2.5 p-3 rounded-2xl transition-all hover:scale-[1.02]"
                  style={{ background:bg, border:`1px solid ${border}` }}>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background:`${color}18` }}>
                    <Icon size={15} strokeWidth={1.8} style={{ color }}/>
                  </div>
                  <span style={{ fontSize:13, fontWeight:600, color:C.muted }}>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ position:"relative", overflow:"hidden", ...glass({ padding:0 }) }}>
            {/* Blurred preview */}
            <div style={{ padding:20, filter:"blur(3px)", pointerEvents:"none",
              userSelect:"none" }}>
              {[
                { Icon:Shirt,         title:isAz?"Geyim tövsiyəsi":"Outfit advice",
                  text:isAz?"Bugün üçün yüngül palto tövsiyə olunur. Axşam temperaturu 14°-yə düşəcək..."
                            :"A light jacket is recommended today. Evening temps drop to 14°..." },
                { Icon:CalendarCheck, title:isAz?"Günlük plan":"Daily plan",
                  text:isAz?"Səhər açıq hava üçün əla vaxtdır. Günorta bulud artacaq..."
                            :"Morning is great for outdoor activity. Clouds increase by noon..." },
                { Icon:MessageSquare, title:isAz?"AI söhbəti":"AI Chat",
                  text:isAz?"Hava ilə bağlı istənilən sualı soruş..."
                            :"Ask anything about the weather — personalized answers..." },
              ].map(({ Icon, title, text }, i) => (
                <div key={i} style={{ paddingTop: i>0 ? 16:0,
                  borderTop: i>0 ? "1px solid rgba(255,255,255,0.05)":"none",
                  paddingBottom:16 }}>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background:"rgba(251,191,36,0.10)" }}>
                      <Icon size={14} style={{ color:"#fbbf24" }} strokeWidth={1.8}/>
                    </div>
                    <div>
                      <p style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:4 }}>{title}</p>
                      <p style={{ fontSize:12, color:C.muted, lineHeight:1.5 }}>{text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Overlay */}
            <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column",
              alignItems:"center", justifyContent:"flex-end", paddingBottom:24,
              background:"linear-gradient(to bottom,transparent 0%,rgba(3,6,16,0.50) 30%,rgba(3,6,16,0.92) 60%)" }}>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
                textAlign:"center", padding:"0 24px" }}>
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-3"
                  style={{ background:"rgba(251,191,36,0.10)", border:"1px solid rgba(251,191,36,0.22)" }}>
                  <Sparkles size={16} style={{ color:"#fbbf24" }} strokeWidth={1.8}/>
                </div>
                <p style={{ fontSize:14, fontWeight:700, color:C.text, marginBottom:6 }}>
                  {isAz?"Bu havanı AI ilə analiz et":"Analyze this weather with AI"}
                </p>
                <p style={{ fontSize:12, color:C.muted, marginBottom:16, lineHeight:1.6,
                  maxWidth:230 }}>
                  {isAz?"Geyim, plan və AI söhbəti — proqnozuna əsasən hazırlanır"
                        :"Outfit, daily plan and AI chat — tailored to your forecast"}
                </p>
                <Link href="/premium"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all hover:-translate-y-0.5"
                  style={{ background:"linear-gradient(135deg,#f59e0b,#f97316)",
                    color:"#000", boxShadow:"0 4px 16px rgba(245,158,11,0.30)" }}>
                  <Crown size={13} strokeWidth={2.5}/>
                  {isAz?"Premium ilə aç":"Unlock with Premium"}
                  <ArrowRight size={13} strokeWidth={2.5}/>
                </Link>
              </div>
            </div>
          </div>
        )}
      </motion.div>

    </div>
  );
}
