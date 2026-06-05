// Open-Meteo — pulsuz, API açarı lazım deyil
// Dəqiqəlik yağış nowcast + hava keyfiyyəti + polen + UV

export interface NowcastStep { time: number; precip: number; }

export interface NowcastResult {
  steps: NowcastStep[];
  status: "starts" | "stops" | "none" | "ongoing";
  minutes: number;
}

export async function fetchNowcast(lat: number, lon: number): Promise<NowcastResult | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&minutely_15=precipitation&forecast_minutely_15=8&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const d = await res.json();
    const times: string[] = d?.minutely_15?.time ?? [];
    const precs: number[]  = d?.minutely_15?.precipitation ?? [];
    if (!times.length) return null;

    const steps: NowcastStep[] = times.map((t, i) => ({
      time: new Date(t).getTime(), precip: precs[i] ?? 0,
    }));

    const rainingNow = steps[0].precip > 0.05;
    let status: NowcastResult["status"];
    let minutes = 0;
    if (rainingNow) {
      const stopIdx = steps.findIndex(s => s.precip <= 0.05);
      if (stopIdx === -1) { status = "ongoing"; }
      else { status = "stops"; minutes = stopIdx * 15; }
    } else {
      const startIdx = steps.findIndex(s => s.precip > 0.05);
      if (startIdx === -1) { status = "none"; }
      else { status = "starts"; minutes = startIdx * 15; }
    }
    return { steps, status, minutes };
  } catch { return null; }
}

export interface HealthData {
  aqi: number | null; pm25: number | null; uv: number | null;
  pollen: number | null; pollenType: string | null;
}

export async function fetchHealth(lat: number, lon: number): Promise<HealthData | null> {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&current=us_aqi,pm2_5,uv_index,alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen` +
      `&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const d = await res.json();
    const c = d?.current;
    if (!c) return null;

    const pollenMap: Record<string, number> = {
      alder: c.alder_pollen ?? 0, birch: c.birch_pollen ?? 0, grass: c.grass_pollen ?? 0,
      mugwort: c.mugwort_pollen ?? 0, olive: c.olive_pollen ?? 0, ragweed: c.ragweed_pollen ?? 0,
    };
    let pollenType: string | null = null, pollenMax = 0;
    for (const [k, v] of Object.entries(pollenMap)) {
      if (typeof v === "number" && v > pollenMax) { pollenMax = v; pollenType = k; }
    }
    return {
      aqi: c.us_aqi ?? null, pm25: c.pm2_5 ?? null, uv: c.uv_index ?? null,
      pollen: pollenType ? pollenMax : null, pollenType,
    };
  } catch { return null; }
}

export function aqiCategory(aqi: number, az: boolean): { label: string; color: string } {
  if (aqi <= 50)  return { label: az ? "Yaxşı" : "Good",            color: "#34d399" };
  if (aqi <= 100) return { label: az ? "Orta" : "Moderate",        color: "#fbbf24" };
  if (aqi <= 150) return { label: az ? "Həssas" : "Sensitive",     color: "#f97316" };
  if (aqi <= 200) return { label: az ? "Zərərli" : "Unhealthy",    color: "#ef4444" };
  if (aqi <= 300) return { label: az ? "Çox zərərli" : "Very bad", color: "#a855f7" };
  return { label: az ? "Təhlükəli" : "Hazardous", color: "#7f1d1d" };
}

export function uvCategory(uv: number, az: boolean): { label: string; color: string } {
  if (uv < 3)  return { label: az ? "Aşağı" : "Low",          color: "#34d399" };
  if (uv < 6)  return { label: az ? "Orta" : "Moderate",     color: "#fbbf24" };
  if (uv < 8)  return { label: az ? "Yüksək" : "High",       color: "#f97316" };
  if (uv < 11) return { label: az ? "Çox yüksək" : "Very high", color: "#ef4444" };
  return { label: az ? "Həddindən artıq" : "Extreme", color: "#a855f7" };
}

export function pollenCategory(v: number, az: boolean): { label: string; color: string } {
  if (v < 10) return { label: az ? "Aşağı" : "Low",       color: "#34d399" };
  if (v < 30) return { label: az ? "Orta" : "Moderate",   color: "#fbbf24" };
  if (v < 80) return { label: az ? "Yüksək" : "High",     color: "#f97316" };
  return { label: az ? "Çox yüksək" : "Very high", color: "#ef4444" };
}
