"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";

interface RVFrame { path: string; time: number; }

const FJ = "var(--font-jakarta),system-ui,sans-serif";

type LayerId = "radar" | "satellite" | "temp" | "wind" | "clouds" | "pressure" | "precipitation";

interface LayerDef {
  id: LayerId;
  label: string;
  owm?: string;     // OpenWeatherMap tile layer adı (proxy ilə)
  legend: boolean;
}

const LAYERS: LayerDef[] = [
  { id: "radar",         label: "Radar",     legend: true },
  { id: "satellite",     label: "Uydu",      legend: false },
  { id: "temp",          label: "Temp",      owm: "temp_new",          legend: false },
  { id: "wind",          label: "Külək",     owm: "wind_new",          legend: false },
  { id: "clouds",        label: "Bulud",     owm: "clouds_new",        legend: false },
  { id: "pressure",      label: "Təzyiq",    owm: "pressure_new",      legend: false },
  { id: "precipitation", label: "Yağıntı",   owm: "precipitation_new", legend: true },
];

/* ── Zoom buttons ────────────────────────────────────────────────────── */
function ZoomButtons() {
  const map = useMap();
  return (
    <div style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
      zIndex:1000, display:"flex", flexDirection:"column", gap:5 }}>
      {[{ l:"＋", fn:()=>map.zoomIn() }, { l:"−", fn:()=>map.zoomOut() }].map(({ l, fn }) => (
        <button key={l} onClick={fn}
          style={{ width:30, height:30, borderRadius:8, cursor:"pointer",
            background: l==="＋" ? "linear-gradient(135deg,#4b8eef,#818cf8)" : "rgba(8,13,34,0.80)",
            color:"#fff", border:"1px solid rgba(255,255,255,0.15)",
            boxShadow:"0 2px 8px rgba(0,0,0,0.35)",
            fontSize:17, fontWeight:700, backdropFilter:"blur(8px)",
            display:"flex", alignItems:"center", justifyContent:"center",
          }}>
          {l}
        </button>
      ))}
    </div>
  );
}

/* ── City marker ─────────────────────────────────────────────────────── */
function makeCityIcon(city: string): L.DivIcon {
  return L.divIcon({
    html: `<div style="background:linear-gradient(135deg,#4b8eef,#818cf8);
      color:#fff;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:700;
      white-space:nowrap;box-shadow:0 2px 12px rgba(75,142,239,0.55);
      font-family:var(--font-jakarta),system-ui;">📍 ${city}</div>`,
    className:"", iconSize:[90,24], iconAnchor:[45,12],
  });
}

/* ── Radar legend ────────────────────────────────────────────────────── */
const LEGEND = [
  { label:"Zəif",   color:"#00d4ff" },
  { label:"Orta",   color:"#00c853" },
  { label:"Güclü",  color:"#ffd600" },
  { label:"Şiddətli",color:"#ff6d00" },
  { label:"Həddindən artıq", color:"#d50000" },
];

// NASA GIBS — dünənki true-color peyk
function gibsDate(): string {
  const d = new Date(Date.now() - 86400000);
  const p = (n: number) => (n < 10 ? "0" : "") + n;
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

/* ══ Main component ══════════════════════════════════════════════════ */
export default function WeatherMapCard({ currentCity, currentLat, currentLon }: {
  currentCity?: string;
  currentTemp?: number;
  currentLat?: number;
  currentLon?: number;
}) {
  const [frames, setFrames]   = useState<RVFrame[]>([]);
  const [frameIdx, setFrameIdx] = useState(0);
  const [active, setActive]   = useState<LayerId>("radar");

  const centerLat = currentLat ?? 40;
  const centerLon = currentLon ?? 30;

  /* RainViewer radar kadrları */
  useEffect(() => {
    fetch("https://api.rainviewer.com/public/weather-maps.json")
      .then(r => r.json())
      .then(d => {
        const all: RVFrame[] = [
          ...(d.radar?.past     ?? []),
          ...(d.radar?.nowcast  ?? []),
        ];
        if (all.length) {
          setFrames(all);
          setFrameIdx(all.length - 1);
        }
      })
      .catch(() => {});
  }, []);

  const layerDef = LAYERS.find(l => l.id === active)!;
  const frame = frames[frameIdx];

  // Aktiv overlay URL
  let overlayUrl: string | null = null;
  let overlayOpacity = 0.85;
  let overlayMaxZoom = 20;
  if (active === "radar") {
    overlayUrl = frame ? `https://tilecache.rainviewer.com${frame.path}/256/{z}/{x}/{y}/2/1_1.png` : null;
  } else if (active === "satellite") {
    overlayUrl = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/${gibsDate()}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`;
    overlayOpacity = 1.0;
    overlayMaxZoom = 9;
  } else if (layerDef.owm) {
    overlayUrl = `/api/map-tile/${layerDef.owm}/{z}/{x}/{y}`;
    overlayOpacity = 0.8;
  }

  const timeLabel = active === "satellite"
    ? gibsDate()
    : frame
      ? new Date(frame.time * 1000).toLocaleTimeString("az", { hour:"2-digit", minute:"2-digit" })
      : "--:--";

  const cityIcon = currentCity ? makeCityIcon(currentCity) : null;
  const showLegend = layerDef.legend;

  return (
    <div style={{ position:"relative", flex:1, minHeight:300, zIndex:1 }}>

      {/* Clipped map */}
      <div style={{ position:"absolute", inset:0, borderRadius:20, overflow:"hidden",
        boxShadow:"0 6px 32px rgba(2,132,199,0.22)" }}>

        <MapContainer
          center={[centerLat, centerLon]} zoom={3} minZoom={1} maxZoom={9}
          zoomControl={false} scrollWheelZoom={true} attributionControl={false}
          style={{ width:"100%", height:"100%" }}>

          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; OSM &copy; CARTO'
            subdomains="abcd" maxZoom={20}
          />

          {overlayUrl && (
            <TileLayer
              key={overlayUrl}
              url={overlayUrl}
              opacity={overlayOpacity}
              maxZoom={overlayMaxZoom}
            />
          )}

          {cityIcon && currentLat !== undefined && currentLon !== undefined && (
            <Marker position={[currentLat, currentLon]} icon={cityIcon} />
          )}

          <ZoomButtons />
        </MapContainer>

        {/* Header */}
        <div style={{ position:"absolute", top:0, left:0, right:0, zIndex:900,
          padding:"10px 14px", pointerEvents:"none",
          background:"linear-gradient(to bottom,rgba(8,13,34,0.82) 0%,transparent 100%)" }}>
          <p style={{ fontSize:9, color:"rgba(238,242,255,0.45)", textTransform:"uppercase",
            letterSpacing:"0.18em", fontWeight:700, fontFamily:FJ }}>
            {layerDef.label}
          </p>
          <p style={{ fontSize:11, color:"rgba(238,242,255,0.60)", fontWeight:600,
            marginTop:1, fontFamily:FJ }}>
            {timeLabel}
          </p>
        </div>

        {/* Layer seçici */}
        <div style={{ position:"absolute", bottom:10, left:10, zIndex:1000,
          display:"flex", gap:5, flexWrap:"wrap", maxWidth:"70%" }}>
          {LAYERS.map(l => (
            <button key={l.id} onClick={() => setActive(l.id)}
              style={{
                padding:"5px 11px", borderRadius:18, cursor:"pointer",
                fontSize:11, fontWeight:700, fontFamily:FJ, whiteSpace:"nowrap",
                background: active === l.id ? "linear-gradient(135deg,#4b8eef,#818cf8)" : "rgba(8,13,34,0.78)",
                color: active === l.id ? "#fff" : "rgba(238,242,255,0.6)",
                border: active === l.id ? "1px solid #4b8eef" : "1px solid rgba(255,255,255,0.10)",
                backdropFilter:"blur(8px)",
              }}>
              {l.label}
            </button>
          ))}
        </div>

      </div>

      {/* Legend */}
      {showLegend && (
        <div style={{ position:"absolute", bottom:10, right:10, zIndex:10,
          background:"rgba(8,13,34,0.80)", backdropFilter:"blur(10px)",
          border:"1px solid rgba(255,255,255,0.10)", borderRadius:12,
          padding:"5px 10px", pointerEvents:"none",
          display:"flex", alignItems:"center", gap:5 }}>
          {LEGEND.map(({ label, color }) => (
            <div key={label} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
              <div style={{ width:12, height:6, borderRadius:3, background:color }}/>
              <span style={{ fontSize:7.5, color:"rgba(238,242,255,0.45)", fontFamily:FJ, fontWeight:600,
                whiteSpace:"nowrap" }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
