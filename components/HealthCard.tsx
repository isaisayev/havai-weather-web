"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Leaf, Wind, Sun, Flower2, Lock, Star } from "lucide-react";
import { FJ, C, glass } from "@/lib/design";
import {
  fetchHealth, aqiCategory, uvCategory, pollenCategory, type HealthData,
} from "@/lib/openMeteo";

function Metric({ icon, label, value, sub, color }: {
  icon: React.ReactNode; label: string; value: string; sub: string; color: string;
}) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 16, padding: "14px 6px" }}>
      <div style={{ width: 34, height: 34, borderRadius: 11, background: `${color}20`,
        display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <span style={{ fontSize: 10, color: C.dim, fontWeight: 600, fontFamily: FJ }}>{label}</span>
      <span style={{ fontSize: 22, fontWeight: 800, color, fontFamily: FJ }}>{value}</span>
      <span style={{ fontSize: 10, color: C.muted, fontWeight: 600, fontFamily: FJ }}>{sub}</span>
    </div>
  );
}

export default function HealthCard({ lat, lon, lang, isPremium }: {
  lat?: number; lon?: number; lang?: string; isPremium: boolean;
}) {
  const az = lang !== "en";
  const [data, setData] = useState<HealthData | null>(null);

  useEffect(() => {
    if (!isPremium || lat == null || lon == null) return;
    let cancelled = false;
    fetchHealth(lat, lon).then(r => { if (!cancelled) setData(r); });
    return () => { cancelled = true; };
  }, [lat, lon, isPremium]);

  const title = az ? "Sağlamlıq & Hava" : "Health & Air";

  // Premium deyilsə — kilid kartı
  if (!isPremium) {
    return (
      <div style={glass({ padding: 16, flex: 1, minWidth: 0, display: "flex", flexDirection: "column" })}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div style={{ width: 30, height: 30, borderRadius: 10, background: "rgba(251,191,36,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Leaf size={16} color={C.amber} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: FJ }}>{title}</span>
          <Lock size={14} color={C.amber} style={{ marginLeft: "auto" }} />
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          {[az ? "Hava key." : "Air", "UV", az ? "Polen" : "Pollen"].map(l => (
            <div key={l} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
              gap: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 16, padding: "18px 0" }}>
              <span style={{ fontSize: 10, color: C.dim, fontFamily: FJ }}>{l}</span>
              <span style={{ fontSize: 16, color: "rgba(255,255,255,0.3)", fontWeight: 800, letterSpacing: 2 }}>• • •</span>
            </div>
          ))}
        </div>
        <Link href="/premium" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          background: C.amber, borderRadius: 14, padding: "11px 0", textDecoration: "none",
          color: "#000", fontSize: 13, fontWeight: 800, fontFamily: FJ }}>
          <Star size={13} /> {az ? "Premium aç" : "Unlock Premium"}
        </Link>
      </div>
    );
  }

  if (!data) return null;

  const aqi = data.aqi != null ? aqiCategory(data.aqi, az) : null;
  const uv = data.uv != null ? uvCategory(data.uv, az) : null;
  const pollen = data.pollen != null ? pollenCategory(data.pollen, az) : null;

  return (
    <div style={glass({ padding: 16, flex: 1, minWidth: 0, display: "flex", flexDirection: "column" })}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
        <div style={{ width: 30, height: 30, borderRadius: 10, background: "rgba(52,211,153,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Leaf size={16} color="#34d399" />
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: FJ }}>{title}</span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {data.aqi != null && aqi && (
          <Metric icon={<Wind size={18} color={aqi.color} />} label={az ? "Hava key." : "Air"}
            value={`${Math.round(data.aqi)}`} sub={aqi.label} color={aqi.color} />
        )}
        {data.uv != null && uv && (
          <Metric icon={<Sun size={18} color={uv.color} />} label="UV"
            value={`${Math.round(data.uv)}`} sub={uv.label} color={uv.color} />
        )}
        {data.pollen != null && pollen && (
          <Metric icon={<Flower2 size={18} color={pollen.color} />} label={az ? "Polen" : "Pollen"}
            value={`${Math.round(data.pollen)}`} sub={pollen.label} color={pollen.color} />
        )}
      </div>
    </div>
  );
}
