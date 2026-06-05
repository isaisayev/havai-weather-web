"use client";

import { useEffect, useState } from "react";
import { CloudRain, CloudSun } from "lucide-react";
import { FJ, C, glass } from "@/lib/design";
import { fetchNowcast, type NowcastResult } from "@/lib/openMeteo";

export default function NowcastCard({ lat, lon, lang }: { lat?: number; lon?: number; lang?: string }) {
  const az = lang !== "en";
  const [data, setData] = useState<NowcastResult | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (lat == null || lon == null) return;
    let cancelled = false;
    setLoaded(false);
    fetchNowcast(lat, lon).then(r => { if (!cancelled) { setData(r); setLoaded(true); } });
    return () => { cancelled = true; };
  }, [lat, lon]);

  if (!loaded || !data) return null;
  const maxP = Math.max(...data.steps.map(s => s.precip), 0);
  if (data.status === "none" && maxP <= 0.05) return null; // yağış yoxdursa göstərmə

  let msg = "", hi = "", color = "#60a5fa";
  const Icon = data.status === "stops" ? CloudSun : CloudRain;
  if (data.status === "starts") { msg = az ? "Yağış başlayır" : "Rain starting in"; hi = `${data.minutes} ${az ? "dəq" : "min"}`; }
  else if (data.status === "stops") { msg = az ? "Yağış dayanır" : "Rain stopping in"; hi = `${data.minutes} ${az ? "dəq" : "min"}`; color = "#fbbf24"; }
  else if (data.status === "ongoing") { msg = az ? "Yağış 2 saat davam edir" : "Rain continues for 2 hours"; }

  const barMax = Math.max(maxP, 0.5);

  return (
    <div style={glass({ padding: 16, flex: 1, minWidth: 0, display: "flex", flexDirection: "column" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div style={{ width: 38, height: 38, borderRadius: 12, background: `${color}20`,
          display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={18} color={color} />
        </div>
        <div>
          <p style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700, fontFamily: FJ }}>
            {az ? "Yağıntı" : "Precipitation"}
          </p>
          <p style={{ fontSize: 14, fontWeight: 700, color: C.text, marginTop: 2, fontFamily: FJ }}>
            {msg} {hi && <span style={{ color, fontWeight: 800 }}>{hi}</span>}
          </p>
        </div>
      </div>
      {/* Qrafik */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 44 }}>
        {data.steps.map((s, i) => {
          const h = Math.max(4, (s.precip / barMax) * 40);
          const on = s.precip > 0.05;
          return <div key={i} style={{ flex: 1, height: h, borderRadius: 4,
            background: on ? color : "rgba(255,255,255,0.10)" }} />;
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        {[az ? "İndi" : "Now", "+1s", "+2s"].map(l => (
          <span key={l} style={{ fontSize: 10, color: C.dim, fontFamily: FJ }}>{l}</span>
        ))}
      </div>
    </div>
  );
}
