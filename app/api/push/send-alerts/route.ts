import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import webpush from "web-push";

webpush.setVapidDetails(
  process.env.VAPID_EMAIL!,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

const OWM_KEY = process.env.OPENWEATHER_API_KEY!;

interface NotifPrefs {
  user_id: string;
  morning_forecast: boolean;
  morning_time: string;
  rain_alert: boolean;
  storm_alert: boolean;
  extreme_temp: boolean;
  uv_alert: boolean;
  air_quality: boolean;
}

interface PushSub {
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface WeatherResp {
  main: { temp: number; feels_like: number };
  weather: { id: number; main: string; description: string }[];
  wind: { speed: number };
  name: string;
  uvi?: number;
}

async function getWeather(city: string): Promise<WeatherResp | null> {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OWM_KEY}&units=metric&lang=az`
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function sendPush(sub: PushSub, payload: object) {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload)
    );
  } catch (err: unknown) {
    const e = err as { statusCode?: number };
    if (e.statusCode === 410 || e.statusCode === 404) {
      await supabaseAdmin.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
    }
  }
}

const CRON_SECRET = process.env.CRON_SECRET;

export async function GET(req: NextRequest) {
  if (CRON_SECRET) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${CRON_SECRET}`)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const nowHour = new Date().getHours();
  const nowMin  = new Date().getMinutes();
  const nowTime = `${String(nowHour).padStart(2, "0")}:${String(nowMin).padStart(2, "0")}`;

  const { data: prefsList } = await supabaseAdmin
    .from("notification_preferences")
    .select("*, users(is_premium), push_subscriptions(endpoint, p256dh, auth)")
    .eq("push_enabled", true);

  if (!prefsList?.length) return NextResponse.json({ sent: 0 });

  let sent = 0;

  for (const row of prefsList as (NotifPrefs & {
    users: { is_premium: boolean };
    push_subscriptions: PushSub[];
  })[]) {
    const subs: PushSub[] = row.push_subscriptions ?? [];
    if (!subs.length) continue;

    const isPremium = row.users?.is_premium ?? false;

    const { data: userData } = await supabaseAdmin
      .from("users")
      .select("email")
      .eq("id", row.user_id)
      .single();

    const city = userData?.email ? "Baku" : "Baku";

    const weather = await getWeather(city);
    if (!weather) continue;

    const temp     = weather.main.temp;
    const wid      = weather.weather[0]?.id ?? 800;
    const wMain    = weather.weather[0]?.main ?? "";
    const windSpeed = weather.wind?.speed ?? 0;
    const cityName  = weather.name;

    const alerts: { title: string; body: string; tag: string }[] = [];

    // ── Pulsuz bildirişlər ──────────────────────────────────────────
    if (row.rain_alert && (wid >= 300 && wid < 600)) {
      alerts.push({
        title: "🌧️ Yağış xəbərdarlığı",
        body:  `${cityName}: ${weather.weather[0].description}. Çətir götürün!`,
        tag:   "rain",
      });
    }

    if (row.storm_alert && (wid >= 200 && wid < 300 || wid === 781)) {
      alerts.push({
        title: "⛈️ Fırtına xəbərdarlığı",
        body:  `${cityName}: Güclü fırtına gözlənilir. Ehtiyatlı olun!`,
        tag:   "storm",
      });
    }

    if (row.extreme_temp && temp < -5) {
      alerts.push({
        title: "🥶 Şaxtavari hava",
        body:  `${cityName}: ${Math.round(temp)}°C — Isti geyinin!`,
        tag:   "cold",
      });
    }

    if (row.extreme_temp && temp > 38) {
      alerts.push({
        title: "🌡️ İsti xəbərdarlığı",
        body:  `${cityName}: ${Math.round(temp)}°C — Çox su için!`,
        tag:   "heat",
      });
    }

    // ── Səhər proqnozu (istifadəçinin seçdiyi vaxta yaxın — ±5 dəq) ──
    if (row.morning_forecast) {
      const [prefH, prefM] = row.morning_time.split(":").map(Number);
      const diff = Math.abs(nowHour * 60 + nowMin - prefH * 60 - prefM);
      if (diff <= 5) {
        alerts.push({
          title: "☀️ Günün hava proqnozu",
          body:  `${cityName}: ${Math.round(temp)}°C, ${weather.weather[0].description}. İyi günlər!`,
          tag:   "morning",
        });
      }
    }

    // ── Premium bildirişlər ─────────────────────────────────────────
    if (isPremium) {
      if (row.uv_alert && weather.uvi !== undefined && weather.uvi > 7) {
        alerts.push({
          title: "🔆 Yüksək UV indeksi",
          body:  `UV: ${weather.uvi} — Günəş kremindən istifadə edin.`,
          tag:   "uv",
        });
      }

      if (row.air_quality && windSpeed < 1 && wMain === "Haze") {
        alerts.push({
          title: "💨 Hava keyfiyyəti aşağıdır",
          body:  `${cityName}: Çirkli hava. Açıq havada uzun qalmaqdan çəkinin.`,
          tag:   "aqi",
        });
      }
    }

    for (const alert of alerts) {
      for (const sub of subs) {
        await sendPush(sub, {
          title: alert.title,
          body:  alert.body,
          tag:   alert.tag,
          icon:  "/icons/icon.svg",
          badge: "/icons/icon.svg",
          data:  { url: "/hava" },
        });
        sent++;
      }
    }
  }

  return NextResponse.json({ sent, time: nowTime });
}
