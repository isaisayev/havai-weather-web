"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/lib/context";
import { t } from "@/lib/translations";
import { supabase } from "@/lib/supabase";
import { AIAdvice, WalkingRoute } from "@/lib/mockData";
import {
  Bot, Shirt, CalendarDays, AlertTriangle, CheckCircle2,
  RotateCw, Crown, Sparkles, Loader2,
  Navigation, ExternalLink,
} from "lucide-react";

import { FJ, FV, C, glass } from "@/lib/design";

/* ── Walking Route Card ──────────────────────────────────────────────── */
function WalkingRouteCard({ route, city, lang }: {
  route: WalkingRoute; city: string; lang: string;
}) {
  const isAz = lang === "az";

  // Google Maps walking directions URL
  const mapsUrl = (() => {
    if (route.places.length < 2) return null;
    const withCity = (name: string) => `${name}, ${city}`;
    const origin = encodeURIComponent(withCity(route.places[0].name));
    const dest   = encodeURIComponent(withCity(route.places[route.places.length - 1].name));
    const wps    = route.places.slice(1, -1)
      .map(p => encodeURIComponent(withCity(p.name))).join("|");
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${wps ? `&waypoints=${wps}` : ""}&travelmode=walking`;
  })();

  return (
    <div style={{ ...glass({ padding:0, overflow:"hidden" }), position:"relative" }}>
      {/* Gradient overlay */}
      <div style={{ position:"absolute", inset:0, pointerEvents:"none",
        background:"linear-gradient(135deg,rgba(34,211,238,0.07) 0%,transparent 55%)" }}/>

      <div className="px-5 pt-4 pb-5 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <p className="flex items-center gap-2 text-sm font-semibold" style={{ color:C.text }}>
            <span className="w-7 h-7 rounded-xl flex items-center justify-center"
              style={{ background:"rgba(34,211,238,0.12)", border:"1px solid rgba(34,211,238,0.22)" }}>
              <Navigation size={14} strokeWidth={2} style={{ color:"#22d3ee" }}/>
            </span>
            {isAz ? "Gəzinti Marşrutu" : "Walking Route"}
          </p>
        </div>

        {/* Hava xəbərdarlığı — yalnız uyğun deyilsə */}
        {!route.suitable && (
          <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl mb-3"
            style={{ background:"rgba(251,191,36,0.10)", border:"1px solid rgba(251,191,36,0.22)" }}>
            <span style={{ fontSize:13, flexShrink:0 }}>⚠️</span>
            <p style={{ fontSize:12, color:"rgba(251,191,36,0.90)", lineHeight:1.5 }}>
              {route.reason}
            </p>
          </div>
        )}

        {/* Places — numbered route */}
        {route.places.length > 0 && (
          <div style={{ display:"flex", flexDirection:"column", gap:0, marginBottom:16 }}>
            {route.places.map((place, i) => (
              <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start" }}>
                {/* Connector line + number */}
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center",
                  flexShrink:0, width:28 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%",
                    background: i === 0 ? "rgba(34,211,238,0.20)" : i === route.places.length-1
                      ? "rgba(75,142,239,0.20)" : "rgba(255,255,255,0.06)",
                    border: `1px solid ${i === 0 ? "rgba(34,211,238,0.35)" : i === route.places.length-1
                      ? "rgba(75,142,239,0.35)" : "rgba(255,255,255,0.12)"}`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:11, fontWeight:800,
                    color: i === 0 ? "#22d3ee" : i === route.places.length-1 ? "#60a5fa" : C.dim,
                    zIndex:1, position:"relative" }}>
                    {i + 1}
                  </div>
                  {/* Vertical line between stops */}
                  {i < route.places.length - 1 && (
                    <div style={{ width:1.5, flex:1, minHeight:16,
                      background:"rgba(255,255,255,0.08)", margin:"3px 0" }}/>
                  )}
                </div>
                {/* Place info */}
                <div style={{ paddingTop:4, paddingBottom: i < route.places.length-1 ? 8 : 0,
                  flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:700, color:C.text, lineHeight:1.3 }}>
                    {place.name}
                  </p>
                  <p style={{ fontSize:11, color:C.dim, marginTop:2, lineHeight:1.4 }}>
                    {place.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Google Maps button */}
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
            style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8,
              padding:"11px 0", borderRadius:14,
              background:"linear-gradient(135deg,#4b8eef 0%,#22d3ee 100%)",
              color:"#fff", fontSize:13, fontWeight:700, textDecoration:"none",
              boxShadow:"0 4px 20px rgba(34,211,238,0.25)" }}>
            <ExternalLink size={14} strokeWidth={2.5}/>
            {isAz ? "Google Maps-da Aç" : "Open in Google Maps"}
          </a>
        )}
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────── */
export default function AIMeslehetPage() {
  const { lang, weather, isPremium, premiumLoading, refreshPremium } = useApp();
  const tr = t[lang];
  const [advice, setAdvice]   = useState<AIAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const isAz = lang === "az";

  useEffect(() => { refreshPremium(); }, [refreshPremium]);
  useEffect(() => {
    if (!weather || !isPremium) return;
    fetchAdvice();
  }, [weather?.current.city, lang, isPremium]);

  async function fetchAdvice() {
    if (!weather) return;
    setLoading(true); setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const isDevDemo = !session?.access_token && isPremium;
      const res = await fetch("/api/advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
          ...(isDevDemo ? { "X-Dev-Premium": "1" } : {}),
        },
        body: JSON.stringify({ weather: weather.current, lang }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "Xəta");
      setAdvice(data);
    } catch {
      setError(isAz ? "AI məsləhəti alınmadı. Yenidən cəhd edin."
                    : "Could not get AI advice. Please try again.");
    } finally { setLoading(false); }
  }

  /* ── Premium yüklənir ────────────────────────────────────────────── */
  if (!isPremium && premiumLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 size={28} className="animate-spin" style={{ color: C.dim }}/>
    </div>
  );

  /* ── Premium deyil — upsell ──────────────────────────────────────── */
  if (!isPremium) return (
    <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}
      transition={{ duration:0.4 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      style={{ gap:20, fontFamily:FJ }}>
      <motion.div animate={{ y:[0,-9,0] }}
        transition={{ repeat:Infinity, duration:3.5, ease:"easeInOut" }}
        className="w-20 h-20 rounded-2xl flex items-center justify-center"
        style={{ background:"rgba(75,142,239,0.12)", border:`1px solid ${C.border}`,
          boxShadow:"0 8px 32px rgba(75,142,239,0.12)" }}>
        <Bot size={36} strokeWidth={1.4} style={{ color:C.accent }}/>
      </motion.div>
      <div>
        <h2 style={{ fontSize:20, fontWeight:700, color:C.text, fontFamily:FV }}>{tr.aiAdvice}</h2>
        <p style={{ fontSize:13, marginTop:8, maxWidth:260, lineHeight:1.6, color:C.muted }}>
          {tr.premiumRequired}
        </p>
      </div>
      <Link href="/premium"
        className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-black transition-all hover:-translate-y-0.5"
        style={{ background:"linear-gradient(135deg,#f59e0b,#f97316)",
          boxShadow:"0 6px 24px rgba(245,158,11,0.28)" }}>
        <Crown size={14} strokeWidth={2.5}/> {tr.unlockPremium}
      </Link>
    </motion.div>
  );


  return (
    <div className="space-y-3 pb-4" style={{ fontFamily:FJ }}>

      {/* ── Header ──────────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.35 }}
        className="flex items-center justify-between pt-1">
        <div>
          <p style={{ fontSize:10, color:C.dim, textTransform:"uppercase",
            letterSpacing:"0.18em", fontWeight:700 }}>
            {isAz ? "AI Məsləhət" : "AI Advice"}
          </p>
          <h1 style={{ fontSize:22, fontWeight:700, color:C.text, letterSpacing:"-0.02em",
            marginTop:2, fontFamily:FV }}>
            {weather?.current.city ?? "—"}
          </h1>
        </div>
        <button onClick={fetchAdvice} disabled={loading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm cursor-pointer transition-all disabled:opacity-40"
          style={glass({ borderRadius:12, padding:"8px 12px" })}>
          <RotateCw size={13} strokeWidth={2} style={{ color:C.muted }}
            className={loading ? "animate-spin" : ""}/>
          <span style={{ color:C.muted, fontSize:12, fontWeight:600 }}>
            {isAz ? "Yenilə" : "Refresh"}
          </span>
        </button>
      </motion.div>

      {/* ── Yüklənir ────────────────────────────────────────────────── */}
      {loading && (
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}>
          <div style={glass({ padding:20 })}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background:"rgba(75,142,239,0.12)", border:`1px solid ${C.border}` }}>
                <Sparkles size={18} strokeWidth={1.8} style={{ color:C.accent }}
                  className="animate-pulse"/>
              </div>
              <div className="flex-1 space-y-2">
                <div className="h-3 rounded-full animate-pulse"
                  style={{ width:"60%", background:"rgba(75,142,239,0.12)" }}/>
                <div className="h-3 rounded-full animate-pulse"
                  style={{ width:"40%", background:"rgba(75,142,239,0.08)" }}/>
              </div>
            </div>
            {[1,2,3].map(i => (
              <div key={i} className="h-14 rounded-2xl animate-pulse mb-2.5"
                style={{ background:"rgba(75,142,239,0.06)" }}/>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Xəta ────────────────────────────────────────────────────── */}
      {error && !loading && (
        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}>
          <div className="flex items-start gap-3 px-4 py-3.5 rounded-2xl"
            style={{ background:"rgba(239,68,68,0.10)", border:"1px solid rgba(239,68,68,0.22)" }}>
            <AlertTriangle size={15} className="text-red-400 mt-0.5 shrink-0"/>
            <p style={{ fontSize:13, color:"rgba(252,165,165,0.90)" }}>{error}</p>
          </div>
        </motion.div>
      )}

      {/* ── Məsləhət kartları ────────────────────────────────────────── */}
      {advice && !loading && (
        <>
          {/* Geyim */}
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.35, delay:0.04 }}>
            <div style={{ ...glass({ padding:0, overflow:"hidden" }), position:"relative" }}>
              <div style={{ position:"absolute", inset:0, pointerEvents:"none",
                background:"linear-gradient(135deg,rgba(244,114,182,0.09) 0%,transparent 55%)" }}/>
              <div className="px-5 pt-4 pb-3 relative">
                <p className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color:C.text, marginBottom:12 }}>
                  <span className="w-7 h-7 rounded-xl flex items-center justify-center"
                    style={{ background:"rgba(244,114,182,0.12)", border:"1px solid rgba(244,114,182,0.20)" }}>
                    <Shirt size={14} strokeWidth={2} style={{ color:"#f472b6" }}/>
                  </span>
                  {tr.clothing}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(advice.clothing ?? []).map((item, i) => (
                    <motion.span key={i}
                      initial={{ opacity:0, scale:0.85 }} animate={{ opacity:1, scale:1 }}
                      transition={{ delay: i * 0.06 }}
                      className="inline-flex items-center px-3 py-1.5 rounded-full text-sm"
                      style={{ background:"rgba(244,114,182,0.10)",
                        border:"1px solid rgba(244,114,182,0.22)", color:"#f9a8d4" }}>
                      {item}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Xəbərdarlıqlar */}
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.35, delay:0.08 }}>
            {(advice.warnings ?? []).length > 0 ? (
              <div className="flex items-start gap-3 px-4 py-4 rounded-2xl"
                style={{ background:"rgba(239,68,68,0.10)", border:"1px solid rgba(239,68,68,0.22)" }}>
                <AlertTriangle size={15} className="text-red-400 mt-0.5 shrink-0"/>
                <div>
                  <p style={{ fontSize:13, fontWeight:700, color:"rgba(252,165,165,0.90)",
                    marginBottom:4 }}>{tr.warnings}</p>
                  {advice.warnings.map((w, i) => (
                    <p key={i} style={{ fontSize:13, color:"rgba(252,165,165,0.75)" }}>{w}</p>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
                style={{ background:"rgba(52,211,153,0.09)", border:"1px solid rgba(52,211,153,0.22)",
                  color:"#6ee7b7", fontSize:13 }}>
                <CheckCircle2 size={15} strokeWidth={2}/> {tr.noWarnings}
              </div>
            )}
          </motion.div>

          {/* Günlük plan */}
          <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
            transition={{ duration:0.35, delay:0.12 }}>
            <div style={{ ...glass({ padding:0, overflow:"hidden" }), position:"relative" }}>
              <div style={{ position:"absolute", inset:0, pointerEvents:"none",
                background:"linear-gradient(135deg,rgba(75,142,239,0.09) 0%,transparent 55%)" }}/>
              <div className="px-5 pt-4 pb-4 relative">
                <p className="flex items-center gap-2 text-sm font-semibold"
                  style={{ color:C.text, marginBottom:16 }}>
                  <span className="w-7 h-7 rounded-xl flex items-center justify-center"
                    style={{ background:"rgba(75,142,239,0.12)", border:`1px solid ${C.border}` }}>
                    <CalendarDays size={14} strokeWidth={2} style={{ color:"#60a5fa" }}/>
                  </span>
                  {tr.dailyPlan}
                </p>
                <div className="space-y-4">
                  {[
                    { emoji:"🌅", label:tr.morning,   value:advice.morningPlan   },
                    { emoji:"☀️", label:tr.afternoon,  value:advice.afternoonPlan },
                    { emoji:"🌙", label:tr.evening,    value:advice.eveningPlan   },
                  ].map(({ emoji, label, value }, i) => (
                    <motion.div key={label}
                      initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }}
                      transition={{ delay:0.12 + i * 0.08 }}
                      className="flex gap-3">
                      <span style={{ fontSize:20, flexShrink:0 }}>{emoji}</span>
                      <div>
                        <p style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.14em",
                          fontWeight:700, color:C.dim, marginBottom:3 }}>{label}</p>
                        <p style={{ fontSize:13, color:C.muted, lineHeight:1.55 }}>{value}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Gəzinti marşrutu */}
          {advice.walkingRoute && (
            <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }}
              transition={{ duration:0.35, delay:0.16 }}>
              <WalkingRouteCard
                route={advice.walkingRoute}
                city={weather?.current.city ?? ""}
                lang={lang}
              />
            </motion.div>
          )}
        </>
      )}


    </div>
  );
}
