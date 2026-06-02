import { NextRequest, NextResponse } from "next/server";
import { checkOrigin } from "@/lib/api-guard";

export async function GET(req: NextRequest) {
  const blocked = checkOrigin(req);
  if (blocked) return blocked;

  const q      = new URL(req.url).searchParams.get("q") ?? "";
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey || q.length < 2) {
    return NextResponse.json([]);
  }

  const res = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=6&appid=${apiKey}`,
    { next: { revalidate: 86400 } }
  );

  if (!res.ok) return NextResponse.json([]);

  const raw = await res.json() as any[];
  const results = raw.map((item) => ({
    name:    item.local_names?.az ?? item.local_names?.en ?? item.name,
    nameEn:  item.name,
    country: item.country,
    state:   item.state ?? null,
    lat:     item.lat,
    lon:     item.lon,
  }));

  return NextResponse.json(results);
}
