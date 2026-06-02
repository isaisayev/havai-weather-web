"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, X, Droplets, Wind, Eye, Thermometer, MapPin,
  Loader2, Plus, Minus, RefreshCw, Sunrise, Sunset, Gauge,
} from "lucide-react";

/* ── Types ───────────────────────────────────────────────────────────── */
interface CityBase { name: string; lat: number; lon: number; }
interface WeatherData {
  temp: number; feelsLike: number; tempMin: number; tempMax: number;
  humidity: number; pressure: number; visibility: number;
  description: string; condition: string; icon: string;
  windSpeed: number; country: string; sunrise: string; sunset: string;
}
type CityWeather = CityBase & Partial<WeatherData> & { loading?: boolean; error?: boolean; };

/* ── 20 Major World Cities ───────────────────────────────────────────── */
const CITIES: CityBase[] = [
  { name: "London",      lat: 51.5074,  lon: -0.1278  },
  { name: "New York",    lat: 40.7128,  lon: -74.0060 },
  { name: "Tokyo",       lat: 35.6762,  lon: 139.6503 },
  { name: "Dubai",       lat: 25.2048,  lon: 55.2708  },
  { name: "Istanbul",    lat: 41.0082,  lon: 28.9784  },
  { name: "Paris",       lat: 48.8566,  lon: 2.3522   },
  { name: "Singapore",   lat: 1.3521,   lon: 103.8198 },
  { name: "Sydney",      lat: -33.8688, lon: 151.2093 },
  { name: "Berlin",      lat: 52.5200,  lon: 13.4050  },
  { name: "Moscow",      lat: 55.7558,  lon: 37.6176  },
  { name: "Mumbai",      lat: 19.0760,  lon: 72.8777  },
  { name: "São Paulo",   lat: -23.5505, lon: -46.6333 },
  { name: "Cairo",       lat: 30.0444,  lon: 31.2357  },
  { name: "Toronto",     lat: 43.6532,  lon: -79.3832 },
  { name: "Seoul",       lat: 37.5665,  lon: 126.9780 },
  { name: "Bangkok",     lat: 13.7563,  lon: 100.5018 },
  { name: "Baku",        lat: 40.4093,  lon: 49.8671  },
  { name: "Los Angeles", lat: 34.0522,  lon: -118.2437 },
  { name: "Beijing",     lat: 39.9042,  lon: 116.4074 },
  { name: "Lagos",       lat: 6.5244,   lon: 3.3792   },
];

/* ── Helper: condition → emoji ───────────────────────────────────────── */
function condEmoji(condition?: string): string {
  const m: Record<string, string> = {
    Clear: "☀️", Clouds: "☁️", Rain: "🌧️", Drizzle: "🌦️",
    Thunderstorm: "⛈️", Snow: "❄️", Mist: "🌫️", Fog: "🌫️",
    Haze: "🌫️", Smoke: "💨", Dust: "🌪️", Tornado: "🌪️",
  };
  return condition ? (m[condition] ?? "🌤️") : "🌤️";
}

/* ── Custom temperature marker (Leaflet DivIcon) ─────────────────────── */
function makeTempIcon(temp: number | undefined, selected: boolean, loading: boolean): L.DivIcon {
  const label = loading ? "…" : temp !== undefined ? `${temp}°` : "?";
  const bg = selected
    ? "linear-gradient(135deg,#0284C7,#0EA5E9)"
    : "rgba(255,255,255,0.92)";
  const color  = selected ? "#fff" : "#0F172A";
  const border = selected ? "none" : "1.5px solid rgba(2,132,199,0.25)";
  const shadow = selected
    ? "0 4px 16px rgba(2,132,199,0.45)"
    : "0 2px 10px rgba(15,23,42,0.14)";

  return L.divIcon({
    html: `<div style="
      background:${bg}; color:${color}; border:${border};
      box-shadow:${shadow}; padding:5px 10px; border-radius:20px;
      font-size:13px; font-weight:700; white-space:nowrap;
      font-family:var(--font-jakarta),system-ui,sans-serif;
      display:flex; align-items:center; gap:4px;
      backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
      transition:all 0.2s ease; cursor:pointer;
      transform:${selected ? "scale(1.12)" : "scale(1)"};
    ">${label}</div>`,
    className: "",
    iconSize:   [52, 30],
    iconAnchor: [26, 15],
  });
}

/* ── Zoom controller (keyboard + button) ────────────────────────────── */
function ZoomControl() {
  const map = useMap();
  return (
    <div style={{
      position:"absolute", right:16, top:"50%", transform:"translateY(-50%)",
      zIndex:1000, display:"flex", flexDirection:"column", gap:6,
    }}>
      {[{icon:"＋",fn:()=>map.zoomIn()},{icon:"−",fn:()=>map.zoomOut()}].map(({icon,fn})=>(
        <button key={icon} onClick={fn}
          className="flex items-center justify-center cursor-pointer transition-all hover:brightness-110 active:scale-95"
          style={{
            width:36, height:36, borderRadius:10,
            background: icon==="＋" ? "linear-gradient(135deg,#F97316,#FB923C)" : "rgba(255,255,255,0.92)",
            color: icon==="＋" ? "#fff" : "#0F172A",
            border: icon==="＋" ? "none" : "1.5px solid rgba(15,23,42,0.12)",
            boxShadow: "0 4px 14px rgba(15,23,42,0.16)",
            fontSize:20, fontWeight:700,
          }}>
          {icon}
        </button>
      ))}

      {/* Layer toggle (decorative) */}
      {[{Icon:Eye, title:"Layers"},{Icon:Gauge, title:"Weather"}].map(({Icon,title})=>(
        <button key={title}
          className="flex items-center justify-center cursor-pointer transition-all hover:bg-white/80"
          title={title}
          style={{
            width:36, height:36, borderRadius:10,
            background:"rgba(255,255,255,0.88)",
            border:"1.5px solid rgba(15,23,42,0.10)",
            boxShadow:"0 2px 8px rgba(15,23,42,0.10)",
          }}>
          <Icon size={15} strokeWidth={1.8} style={{color:"#475569"}}/>
        </button>
      ))}
    </div>
  );
}

/* ── Weather detail card ─────────────────────────────────────────────── */
function WeatherCard({ city, onClose }: { city: CityWeather; onClose: ()=>void }) {
  const FJ = "var(--font-jakarta),system-ui,sans-serif";
  const FV = "var(--font-varela),var(--font-jakarta),system-ui,sans-serif";

  return (
    <motion.div
      initial={{ opacity:0, y:20, scale:0.96 }}
      animate={{ opacity:1, y:0, scale:1 }}
      exit={{ opacity:0, y:20, scale:0.96 }}
      transition={{ duration:0.25, ease:[0.16,1,0.3,1] }}
      style={{
        position:"absolute", bottom:28, left:"50%", transform:"translateX(-50%)",
        zIndex:1000, width:"min(420px,calc(100vw - 32px))",
        background:"rgba(255,255,255,0.96)",
        backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
        borderRadius:24, boxShadow:"0 20px 60px rgba(2,132,199,0.18), 0 4px 16px rgba(15,23,42,0.12)",
        border:"1px solid rgba(2,132,199,0.12)",
        fontFamily: FJ,
        overflow:"hidden",
      }}>

      {/* Card header */}
      <div style={{
        background:"linear-gradient(135deg,#F0F9FF 0%,#E0F2FE 100%)",
        padding:"18px 20px 14px",
        borderBottom:"1px solid rgba(2,132,199,0.08)",
      }}>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <MapPin size={12} style={{color:"#0284C7"}}/>
              <span style={{fontSize:14, fontWeight:700, color:"#0F172A"}}>{city.name}</span>
              {city.country && <span style={{fontSize:12, color:"#64748B"}}>· {city.country}</span>}
            </div>
            <p style={{fontSize:11, color:"#94A3B8", textTransform:"uppercase", letterSpacing:"0.14em", fontWeight:600}}>
              {city.description ?? "Loading..."}
            </p>
          </div>
          <button onClick={onClose}
            className="flex items-center justify-center rounded-xl cursor-pointer hover:bg-blue-50 transition-colors"
            style={{width:30, height:30, border:"1px solid rgba(2,132,199,0.15)", color:"#94A3B8"}}>
            <X size={14} strokeWidth={2}/>
          </button>
        </div>

        {/* Big temp + icon */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-end gap-2">
            <span style={{fontSize:"clamp(3.5rem,10vw,4.5rem)", fontWeight:700, letterSpacing:"-0.03em", lineHeight:1, color:"#0F172A", fontFamily:FV}}>
              {city.temp !== undefined ? `${city.temp}°` : "—"}
            </span>
            <span style={{fontSize:18, fontWeight:600, color:"#64748B", paddingBottom:6}}>C</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            {city.icon ? (
              <img
                src={`https://openweathermap.org/img/wn/${city.icon}@2x.png`}
                alt={city.condition}
                style={{width:72, height:72, filter:"drop-shadow(0 4px 12px rgba(2,132,199,0.20))"}}
              />
            ) : (
              <span style={{fontSize:64}}>{condEmoji(city.condition)}</span>
            )}
          </div>
        </div>

        {/* H/L + feels like */}
        <div className="flex items-center gap-3 mt-1">
          {city.feelsLike !== undefined && (
            <span style={{fontSize:13, color:"#64748B"}}>
              Feels <strong style={{color:"#0F172A"}}>{city.feelsLike}°C</strong>
            </span>
          )}
          {city.tempMax !== undefined && (
            <span style={{fontSize:12, color:"#94A3B8"}}>
              ↑{city.tempMax}° ↓{city.tempMin}°
            </span>
          )}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-px" style={{background:"rgba(2,132,199,0.06)"}}>
        {[
          { Icon:Droplets,  label:"Humidity",    val: city.humidity   !== undefined ? `${city.humidity}%`    : "—",  c:"#0284C7", bg:"rgba(2,132,199,0.08)"   },
          { Icon:Wind,      label:"Wind",         val: city.windSpeed  !== undefined ? `${city.windSpeed} km/h`: "—",  c:"#7C3AED", bg:"rgba(124,58,237,0.08)"  },
          { Icon:Eye,       label:"Visibility",   val: city.visibility !== undefined ? `${city.visibility} km` : "—",  c:"#0891B2", bg:"rgba(8,145,178,0.08)"   },
          { Icon:Gauge,     label:"Pressure",     val: city.pressure   !== undefined ? `${city.pressure} hPa` : "—",  c:"#D97706", bg:"rgba(217,119,6,0.08)"   },
        ].map(({Icon,label,val,c,bg}) => (
          <div key={label} className="flex items-center gap-3 p-3.5" style={{background:"rgba(255,255,255,0.90)"}}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{background:bg}}>
              <Icon size={14} strokeWidth={2} style={{color:c}}/>
            </div>
            <div>
              <p style={{fontSize:10, color:"#94A3B8", textTransform:"uppercase", letterSpacing:"0.12em", fontWeight:600}}>{label}</p>
              <p style={{fontSize:14, fontWeight:700, color:"#0F172A"}}>{val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sunrise / Sunset */}
      {(city.sunrise || city.sunset) && (
        <div className="flex items-center justify-around px-4 py-3"
          style={{borderTop:"1px solid rgba(2,132,199,0.08)", background:"rgba(255,248,237,0.60)"}}>
          <div className="flex items-center gap-2">
            <Sunrise size={15} style={{color:"#F59E0B"}}/>
            <span style={{fontSize:12, fontWeight:600, color:"#92400E"}}>{city.sunrise}</span>
          </div>
          <div style={{width:1, height:20, background:"rgba(2,132,199,0.10)"}}/>
          <div className="flex items-center gap-2">
            <Sunset size={15} style={{color:"#F97316"}}/>
            <span style={{fontSize:12, fontWeight:600, color:"#C2410C"}}>{city.sunset}</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ── Main component ──────────────────────────────────────────────────── */
export default function WeatherMap() {
  const [cities, setCities]   = useState<CityWeather[]>(CITIES.map(c => ({ ...c, loading: true })));
  const [selected, setSelected] = useState<CityWeather | null>(null);
  const [query, setQuery]     = useState("");
  const [geoRes, setGeoRes]   = useState<{name:string;lat:number;lon:number}[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDrop, setShowDrop]   = useState(false);
  const debRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* Fetch weather for one city */
  const fetchWeather = useCallback(async (city: CityBase) => {
    try {
      const res  = await fetch(`/api/map-weather?lat=${city.lat}&lon=${city.lon}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCities(prev => prev.map(c =>
        c.name === city.name ? { ...c, ...data, loading: false, error: false } : c
      ));
      setSelected(prev => prev?.name === city.name ? { ...prev, ...data, loading: false } : prev);
    } catch {
      setCities(prev => prev.map(c =>
        c.name === city.name ? { ...c, loading: false, error: true } : c
      ));
    }
  }, []);

  /* Load all cities on mount */
  useEffect(() => {
    CITIES.forEach((c, i) => setTimeout(() => fetchWeather(c), i * 120));
  }, [fetchWeather]);

  /* Search geocode */
  useEffect(() => {
    if (query.length < 2) { setGeoRes([]); return; }
    clearTimeout(debRef.current);
    debRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        const d = await r.json();
        setGeoRes((d ?? []).slice(0, 5));
        setShowDrop(true);
      } catch { setGeoRes([]); }
      finally { setSearching(false); }
    }, 350);
  }, [query]);

  const addCity = async (name: string, lat: number, lon: number) => {
    setQuery(""); setShowDrop(false); setGeoRes([]);
    const exists = cities.find(c => c.lat === lat && c.lon === lon);
    if (exists) { setSelected(exists); return; }
    const newCity: CityWeather = { name, lat, lon, loading: true };
    setCities(prev => [...prev, newCity]);
    await fetchWeather(newCity);
    setSelected({ name, lat, lon });
  };

  const FJ = "var(--font-jakarta),system-ui,sans-serif";

  return (
    <div style={{ position:"relative", height:"calc(100vh - 80px)", borderRadius:20, overflow:"hidden", fontFamily:FJ }}>

      {/* ── Search bar ─────────────────────────────────────────────── */}
      <div style={{
        position:"absolute", top:16, left:"50%", transform:"translateX(-50%)",
        zIndex:1000, width:"min(480px, calc(100vw - 32px))",
      }}>
        <div style={{position:"relative"}}>
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
            {searching
              ? <Loader2 size={15} className="animate-spin" style={{color:"#94A3B8"}}/>
              : <Search size={15} style={{color:"#94A3B8"}}/>}
          </div>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search any city..."
            className="w-full outline-none"
            style={{
              paddingLeft:40, paddingRight:query ? 36 : 16, paddingTop:11, paddingBottom:11,
              borderRadius:16, fontSize:14, fontWeight:500,
              background:"rgba(255,255,255,0.95)", backdropFilter:"blur(16px)",
              border:"1.5px solid rgba(2,132,199,0.18)",
              boxShadow:"0 4px 24px rgba(2,132,199,0.14)",
              color:"#0F172A", fontFamily:FJ,
            }}
            onFocus={e  => { e.currentTarget.style.borderColor="rgba(2,132,199,0.45)"; e.currentTarget.style.boxShadow="0 0 0 3px rgba(2,132,199,0.09), 0 4px 24px rgba(2,132,199,0.14)"; }}
            onBlur={e   => { e.currentTarget.style.borderColor="rgba(2,132,199,0.18)"; e.currentTarget.style.boxShadow="0 4px 24px rgba(2,132,199,0.14)"; setTimeout(()=>setShowDrop(false),180); }}
          />
          {query && (
            <button onClick={() => { setQuery(""); setGeoRes([]); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              style={{color:"#94A3B8"}}>
              <X size={14}/>
            </button>
          )}

          <AnimatePresence>
            {showDrop && geoRes.length > 0 && (
              <motion.div
                initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}}
                style={{
                  position:"absolute", top:"calc(100% + 8px)", left:0, right:0,
                  background:"rgba(255,255,255,0.97)", backdropFilter:"blur(16px)",
                  borderRadius:16, overflow:"hidden",
                  boxShadow:"0 8px 32px rgba(2,132,199,0.18)",
                  border:"1px solid rgba(2,132,199,0.14)",
                }}>
                {geoRes.map((r,i) => (
                  <button key={i} type="button"
                    onMouseDown={() => addCity(r.name, r.lat, r.lon)}
                    className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 cursor-pointer transition-colors"
                    style={{color:"#475569", borderBottom: i < geoRes.length-1 ? "1px solid rgba(2,132,199,0.07)" : "none"}}
                    onMouseEnter={e => { e.currentTarget.style.background="#EFF7FB"; }}
                    onMouseLeave={e => { e.currentTarget.style.background="transparent"; }}>
                    <MapPin size={12} style={{color:"#94A3B8"}}/>
                    <span style={{color:"#0F172A", fontWeight:600}}>{r.name}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── City count chip ─────────────────────────────────────────── */}
      <div style={{
        position:"absolute", top:16, left:16, zIndex:1000,
        background:"rgba(255,255,255,0.90)", backdropFilter:"blur(12px)",
        borderRadius:12, padding:"7px 12px",
        border:"1px solid rgba(2,132,199,0.15)",
        boxShadow:"0 2px 10px rgba(2,132,199,0.12)",
        fontSize:12, fontWeight:700, color:"#0284C7",
      }}>
        🌍 {cities.length} cities
      </div>

      {/* ── Refresh button ──────────────────────────────────────────── */}
      <button
        onClick={() => CITIES.forEach(c => fetchWeather(c))}
        title="Refresh weather"
        style={{
          position:"absolute", top:16, right:16, zIndex:1000,
          width:36, height:36, borderRadius:10, cursor:"pointer",
          background:"rgba(255,255,255,0.92)", backdropFilter:"blur(12px)",
          border:"1.5px solid rgba(2,132,199,0.15)",
          boxShadow:"0 2px 10px rgba(2,132,199,0.12)",
          display:"flex", alignItems:"center", justifyContent:"center",
        }}
        className="hover:brightness-105 transition-all">
        <RefreshCw size={15} strokeWidth={2} style={{color:"#0284C7"}}/>
      </button>

      {/* ── Map ────────────────────────────────────────────────────── */}
      <MapContainer
        center={[20, 10]}
        zoom={2}
        minZoom={2}
        maxZoom={13}
        zoomControl={false}
        scrollWheelZoom={true}
        style={{ width:"100%", height:"100%", background:"#E0F2FE" }}
        className="weather-map-leaflet">

        {/* CartoDB Voyager tiles — clean modern look */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          subdomains="abcd"
          maxZoom={20}
        />

        {/* Temperature markers */}
        {cities.map(city => (
          <Marker
            key={city.name}
            position={[city.lat, city.lon]}
            icon={makeTempIcon(city.temp, selected?.name === city.name, !!city.loading)}
            eventHandlers={{ click: () => setSelected(city === selected ? null : city) }}
          />
        ))}

        {/* Custom zoom + layers */}
        <ZoomControl />
      </MapContainer>

      {/* ── Weather card overlay ─────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <WeatherCard
            city={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      {/* ── Hint text ───────────────────────────────────────────── */}
      {!selected && (
        <div style={{
          position:"absolute", bottom:16, left:"50%", transform:"translateX(-50%)",
          zIndex:900, pointerEvents:"none",
          background:"rgba(255,255,255,0.80)", backdropFilter:"blur(12px)",
          borderRadius:20, padding:"8px 16px",
          fontSize:12, fontWeight:600, color:"#64748B",
          border:"1px solid rgba(2,132,199,0.12)",
          whiteSpace:"nowrap",
        }}>
          📍 Click any city pin to view weather details
        </div>
      )}
    </div>
  );
}
