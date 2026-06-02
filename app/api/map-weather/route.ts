import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat  = searchParams.get("lat");
  const lon  = searchParams.get("lon");
  const key  = process.env.OPENWEATHER_API_KEY;

  if (!lat || !lon || !key) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric&lang=en`,
      { next: { revalidate: 600 } }
    );
    const d = await res.json();
    if (!res.ok) throw new Error(d.message ?? "OWM error");

    const sunrise = new Date(d.sys.sunrise * 1000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    const sunset  = new Date(d.sys.sunset  * 1000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

    return NextResponse.json({
      temp:        Math.round(d.main.temp),
      feelsLike:   Math.round(d.main.feels_like),
      tempMin:     Math.round(d.main.temp_min),
      tempMax:     Math.round(d.main.temp_max),
      humidity:    d.main.humidity,
      pressure:    d.main.pressure,
      visibility:  Math.round((d.visibility ?? 10000) / 1000),
      description: d.weather[0].description,
      condition:   d.weather[0].main,
      icon:        d.weather[0].icon,
      windSpeed:   Math.round((d.wind?.speed ?? 0) * 3.6),
      country:     d.sys.country ?? "",
      sunrise, sunset,
    });
  } catch (err) {
    return NextResponse.json({ error: "Weather fetch failed" }, { status: 500 });
  }
}
