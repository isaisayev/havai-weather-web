import { NextRequest, NextResponse } from "next/server";

const ALLOWED_LAYERS = [
  "temp_new", "precipitation_new", "wind_new", "clouds_new", "pressure_new",
] as const;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const layer = searchParams.get("layer") ?? "temp_new";
  const z     = searchParams.get("z");
  const x     = searchParams.get("x");
  const y     = searchParams.get("y");

  if (!z || !x || !y) {
    return NextResponse.json({ error: "z, x, y required" }, { status: 400 });
  }

  if (!ALLOWED_LAYERS.includes(layer as typeof ALLOWED_LAYERS[number])) {
    return NextResponse.json({ error: "invalid layer" }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "no_api_key" }, { status: 503 });
  }

  const url = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${apiKey}`;

  try {
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) return new NextResponse(null, { status: res.status });

    const buffer = await res.arrayBuffer();
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=600",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
