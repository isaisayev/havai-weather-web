import { NextRequest, NextResponse } from "next/server";

// Proxy: /api/map-tile/{layer}/{z}/{x}/{y}
// Supports OpenWeatherMap tile layers: temp_new, wind_new, clouds_new, pressure_new, precipitation_new
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ params: string[] }> }
) {
  const { params: segments } = await params;
  if (!segments || segments.length < 4) {
    return NextResponse.json({ error: "Invalid params" }, { status: 400 });
  }

  const [layer, z, x, y] = segments;
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "No API key" }, { status: 500 });
  }

  const tileUrl = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${apiKey}`;

  try {
    const res = await fetch(tileUrl, { next: { revalidate: 1800 } });
    if (!res.ok) {
      return new NextResponse(null, { status: res.status });
    }
    const buf = await res.arrayBuffer();
    return new NextResponse(buf, {
      headers: {
        "Content-Type":  "image/png",
        "Cache-Control": "public, max-age=1800",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
