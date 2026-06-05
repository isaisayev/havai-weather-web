import { NextRequest, NextResponse } from "next/server";
import type { WeatherData, WeatherCondition } from "@/lib/mockData";
import { checkOrigin } from "@/lib/api-guard";

const OWM = "https://api.openweathermap.org";

function owmCondition(id: number): WeatherCondition {
  if (id >= 200 && id < 300) return "stormy";
  if (id >= 300 && id < 600) return "rainy";
  if (id >= 600 && id < 700) return "snowy";
  if (id >= 700 && id < 800) return "foggy";
  if (id === 800) return "sunny";
  if (id <= 802) return "partly_cloudy";
  return "cloudy";
}

function utcTime(unix: number, offsetSec: number): string {
  const d = new Date((unix + offsetSec) * 1000);
  return d.toISOString().slice(11, 16);
}

const DAY_AZ = ["Bazar", "Bazar er.", "Çərş ax.", "Çərşənbə", "Cümə ax.", "Cümə", "Şənbə"];
const DAY_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON_AZ = ["Yan", "Fev", "Mar", "Apr", "May", "İyn", "İyl", "Avq", "Sen", "Okt", "Noy", "Dek"];
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function GET(req: NextRequest) {
  const blocked = checkOrigin(req);
  if (blocked) return blocked;

  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");
  const lat  = searchParams.get("lat");
  const lon  = searchParams.get("lon");
  const lang = searchParams.get("lang") ?? "az";

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "no_api_key" }, { status: 503 });
  }

  let loc: string | null = null;
  if (city) {
    if (city.length > 100) return NextResponse.json({ error: "invalid city" }, { status: 400 });
    loc = `q=${encodeURIComponent(city)}`;
  } else if (lat && lon) {
    const latN = parseFloat(lat);
    const lonN = parseFloat(lon);
    if (isNaN(latN) || isNaN(lonN) || latN < -90 || latN > 90 || lonN < -180 || lonN > 180) {
      return NextResponse.json({ error: "invalid coordinates" }, { status: 400 });
    }
    loc = `lat=${latN}&lon=${lonN}`;
  }

  if (!loc) {
    return NextResponse.json({ error: "city or lat/lon required" }, { status: 400 });
  }

  const owmLang = lang === "az" ? "az" : "en";

  const [curRes, fcRes] = await Promise.all([
    fetch(`${OWM}/data/2.5/weather?${loc}&units=metric&lang=${owmLang}&appid=${apiKey}`, { next: { revalidate: 600 } }),
    fetch(`${OWM}/data/2.5/forecast?${loc}&units=metric&cnt=40&appid=${apiKey}`,          { next: { revalidate: 600 } }),
  ]);

  if (!curRes.ok) {
    const err = await curRes.json();
    return NextResponse.json({ error: err.message ?? "city not found" }, { status: curRes.status });
  }

  const cur = await curRes.json();
  const fc  = await fcRes.json();

  const tz        = cur.timezone as number;   // UTC offset in seconds
  const condition = owmCondition(cur.weather[0].id);

  // Şəhərin yerli vaxtı (UTC dt + offset) və gündüz/gecə (sunrise/sunset UTC ilə müqayisə)
  const localTime = utcTime(cur.dt, tz);
  const isDay     = cur.dt >= cur.sys.sunrise && cur.dt < cur.sys.sunset;

  // ── Şəhər adı ────────────────────────────────────────────
  // Koordinat sorğusunda OWM bəzən məhəllə adı (məs. "Karaköy") və ya boş "name"
  // qaytarır. Şəhər səviyyəsindəki düzgün ad üçün BigDataCloud reverse-geocode
  // (pulsuz, açarsız) istifadə edirik — "İstanbul" kimi şəhər adı verir və dilə
  // uyğunlaşır. Yalnız koordinat sorğusunda override edirik; istifadəçi əllə
  // şəhər axtarıbsa OWM-in qaytardığı adı olduğu kimi saxlayırıq.
  let cityName = (cur.name as string) ?? "";
  if (!city && cur.coord) {
    try {
      const bdcRes = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${cur.coord.lat}&longitude=${cur.coord.lon}&localityLanguage=${encodeURIComponent(lang)}`,
        { next: { revalidate: 86400 } }
      );
      if (bdcRes.ok) {
        const bdc = await bdcRes.json();
        const resolved = bdc.city || bdc.locality || bdc.principalSubdivision;
        if (resolved) cityName = resolved as string;
      }
    } catch {}
  }

  // ── Current ─────────────────────────────────────────────
  const current = {
    city:        cityName,
    country:     cur.sys.country as string,
    temp:        Math.round(cur.main.temp),
    feelsLike:   Math.round(cur.main.feels_like),
    condition,
    description: cur.weather[0].description as string,
    humidity:    cur.main.humidity as number,
    windSpeed:   Math.round((cur.wind.speed as number) * 3.6),   // m/s → km/h
    visibility:  Math.round((cur.visibility as number) / 1000),  // m → km
    pressure:    cur.main.pressure as number,
    sunrise:     utcTime(cur.sys.sunrise, tz),
    sunset:      utcTime(cur.sys.sunset, tz),
    localTime,
    isDay,
    icon:        "",
  };

  // ── Hourly (next 24h = first 8 items × 3h) ───────────────
  const hourly = (fc.list as any[]).slice(0, 8).map((h: any) => {
    const d = new Date((h.dt + tz) * 1000);
    return {
      time:         `${String(d.getUTCHours()).padStart(2, "0")}:00`,
      temp:         Math.round(h.main.temp),
      condition:    owmCondition(h.weather[0].id),
      icon:         "",
      precipChance: Math.round((h.pop ?? 0) * 100),
    };
  });

  // ── Daily (next 7 days — group 3h slots by date) ─────────
  const isAz = lang === "az";
  const dayMap = new Map<string, any[]>();

  for (const h of fc.list as any[]) {
    const dateKey = h.dt_txt.slice(0, 10);
    if (!dayMap.has(dateKey)) dayMap.set(dateKey, []);
    dayMap.get(dateKey)!.push(h);
  }

  const today = new Date((cur.dt + tz) * 1000).toISOString().slice(0, 10);

  const daily = [...dayMap.entries()].slice(0, 7).map(([dateKey, slots], idx) => {
    const temps = slots.map((s: any) => s.main.temp);
    const noonSlot = slots.find((s: any) => s.dt_txt.includes("12:00:00")) ?? slots[Math.floor(slots.length / 2)];
    const d = new Date(dateKey + "T12:00:00Z");
    const dow = d.getUTCDay();
    const mon = d.getUTCMonth();
    const day = d.getUTCDate();

    const dayLabel = dateKey === today
      ? (isAz ? "Bu gün" : "Today")
      : idx === 1 && !dayMap.has(today)
        ? (isAz ? "Sabah" : "Tomorrow")
        : isAz ? DAY_AZ[dow] : DAY_EN[dow];

    return {
      day:          dayLabel,
      date:         isAz ? `${day} ${MON_AZ[mon]}` : `${MON_EN[mon]} ${day}`,
      high:         Math.round(Math.max(...temps)),
      low:          Math.round(Math.min(...temps)),
      condition:    owmCondition(noonSlot.weather[0].id),
      icon:         "",
      precipChance: Math.round((noonSlot.pop ?? 0) * 100),
    };
  });

  const data: WeatherData = { current, hourly, daily };
  return NextResponse.json(data);
}
