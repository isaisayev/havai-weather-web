import { NextRequest, NextResponse } from "next/server";
import { checkOrigin } from "@/lib/api-guard";

// IP-əsaslı geolokasiya fallback.
// Vercel hər sorğuya avtomatik IP-geo header-ləri əlavə edir
// (x-vercel-ip-latitude/longitude/city/country). Brauzer geolokasiyası
// uğursuz olanda (icazə rədd, masaüstündə GPS yox) istifadəçinin real
// (IP-yə görə) yerini tapmaq üçün bundan istifadə edirik.
export async function GET(req: NextRequest) {
  const blocked = checkOrigin(req);
  if (blocked) return blocked;

  const h = req.headers;
  const latRaw = h.get("x-vercel-ip-latitude");
  const lonRaw = h.get("x-vercel-ip-longitude");
  const cityRaw = h.get("x-vercel-ip-city");
  const country = h.get("x-vercel-ip-country");

  const lat = latRaw ? parseFloat(latRaw) : NaN;
  const lon = lonRaw ? parseFloat(lonRaw) : NaN;

  // Lokal mühitdə (localhost) header-lər olmur → fallback mövcud deyil
  if (isNaN(lat) || isNaN(lon)) {
    return NextResponse.json({ available: false }, { status: 200 });
  }

  // Şəhər adı URL-kodlanmış gəlir (məs. "San%20Francisco")
  let city: string | null = null;
  if (cityRaw) {
    try { city = decodeURIComponent(cityRaw); } catch { city = cityRaw; }
  }

  return NextResponse.json({
    available: true,
    lat,
    lon,
    city,
    country: country ?? null,
  });
}
