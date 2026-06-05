import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { rateLimit, checkRateLimit } from "@/lib/rate-limit";
import { isUserPremium } from "@/lib/premium";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function getUser(req: NextRequest) {
  // Dev mode demo bypass — yalnız local development üçün
  if (
    process.env.NODE_ENV === "development" &&
    req.headers.get("x-dev-premium") === "1"
  ) {
    return { id: "__dev__", email: "demo@havai.app" } as any;
  }
  const token = req.headers.get("authorization")?.slice(7);
  if (!token) return null;
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  return error ? null : user;
}

/* ── Rayon/qəsəbə → böyük şəhər (AI marşrutu üçün) ──────────────────── */
function resolveToKnownCity(raw: string): string {
  const norm = raw.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const map: Record<string, string> = {
    // Istanbul rayonları
    "sehremini":"Istanbul","fatih":"Istanbul","beyoglu":"Istanbul",
    "besiktas":"Istanbul","sisli":"Istanbul","kadikoy":"Istanbul",
    "uskudar":"Istanbul","karakoy":"Istanbul","eminonu":"Istanbul",
    "taksim":"Istanbul","bakirkoy":"Istanbul","maltepe":"Istanbul",
    "pendik":"Istanbul","umraniye":"Istanbul","kartal":"Istanbul",
    "sariyer":"Istanbul","eyup":"Istanbul","bagcilar":"Istanbul",
    "sultangazi":"Istanbul","gaziosmanpasa":"Istanbul",
    "zeytinburnu":"Istanbul","kucukcekmece":"Istanbul","buyukcekmece":"Istanbul",
    "avcilar":"Istanbul","bahcelievler":"Istanbul","bayrampasa":"Istanbul",
    "esenler":"Istanbul","gungoren":"Istanbul","kagithane":"Istanbul",
    "sultanbeyli":"Istanbul","tuzla":"Istanbul",
    // Ankara rayonları
    "cankaya":"Ankara","kecioren":"Ankara","yenimahalle":"Ankara",
    "mamak":"Ankara","sincan":"Ankara","etimesgut":"Ankara",
    "pursaklar":"Ankara","altindag":"Ankara","golbasi":"Ankara",
    // Antalya rayonları
    "muratpasa":"Antalya","kepez":"Antalya","konyaalti":"Antalya",
    "aksu":"Antalya","dosemealti":"Antalya","lara":"Antalya",
    // İzmir rayonları
    "konak":"Izmir","karsiyaka":"Izmir","bornova":"Izmir",
    "buca":"Izmir","bayrakli":"Izmir","cigli":"Izmir","gaziemir":"Izmir",
    // Bursa rayonları
    "osmangazi":"Bursa","nilufer":"Bursa","yildirim":"Bursa",
    // Bakı rayonları
    "narimanov":"Baku","sabail":"Baku","nasimi":"Baku","binagadi":"Baku",
    "nizami":"Baku","yasamal":"Baku","xatai":"Baku","surakhani":"Baku",
    // Moskva rayonları
    "hamovniki":"Moscow","arbat":"Moscow","presnensky":"Moscow",
    "zamoskvorechye":"Moscow","tverskoy":"Moscow",
    // Ümumi
    "london":"London","paris":"Paris","berlin":"Berlin",
    "madrid":"Madrid","rome":"Rome","amsterdam":"Amsterdam",
    "dubai":"Dubai","tokyo":"Tokyo","seoul":"Seoul",
    "new york city":"New York City","new york":"New York City",
    "los angeles":"Los Angeles","chicago":"Chicago",
    "sydney":"Sydney","toronto":"Toronto",
  };
  return map[norm] ?? raw;
}

function sanitizeString(v: unknown, maxLen: number): string {
  if (typeof v !== "string") return "";
  return v.slice(0, maxLen).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "");
}

function sanitizeNumber(v: unknown, min: number, max: number): number | null {
  const n = Number(v);
  if (!isFinite(n) || n < min || n > max) return null;
  return n;
}

export async function POST(req: NextRequest) {
  // 1) İlkin IP limiti (isti lambda daxilində ucuz qoruma)
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!rateLimit(`advice-ip:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const user = await getUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Premium yoxlaması — dev demo istifadəçisi üçün avtomatik keç
  const premium = user.id === "__dev__" || await isUserPremium(user.id);
  if (!premium) {
    return NextResponse.json({ error: "Premium required" }, { status: 403 });
  }

  // 2) İstifadəçi başına davamlı limit (serverless-də etibarlı) — dəq. 15 sorğu
  if (user.id !== "__dev__" && !(await checkRateLimit(`advice:${user.id}`, 15, 60_000))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const lang = body.lang === "en" ? "en" : "az";
    const w = body.weather ?? {};

    const city        = sanitizeString(w.city, 80);
    const description = sanitizeString(w.description, 80);
    const temp        = sanitizeNumber(w.temp, -80, 60);
    const feelsLike   = sanitizeNumber(w.feelsLike, -80, 60);
    const humidity    = sanitizeNumber(w.humidity, 0, 100);
    const windSpeed   = sanitizeNumber(w.windSpeed, 0, 500);
    const visibility  = sanitizeNumber(w.visibility, 0, 100);

    if (temp === null || humidity === null) {
      return NextResponse.json({ error: "Invalid weather data" }, { status: 400 });
    }

    // Rayon/qəsəbə adını tanınmış şəhərə çevir (AI daha yaxşı məkanlar tapır)
    const routeCity = resolveToKnownCity(city);

    const isAz = lang === "az";
    const prompt = isAz
      ? `Sən hava assistentisən. Aşağıdakı hava məlumatlarına əsasən istifadəçiyə fərdiləşdirilmiş məsləhət ver.

Hava məlumatları:
- Şəhər: ${city}
- Temperatura: ${temp}°C (hiss edilən: ${feelsLike}°C)
- Hava: ${description}
- Rütubət: ${humidity}%
- Külək: ${windSpeed} km/h
- Görüntü: ${visibility} km

Aşağıdakı formatda JSON cavab ver (başqa heç nə yazma, yalnız JSON):
{
  "clothing": [
    {"category": "ust", "item": "Geyim adı", "why": "Niyə lazımdır (1 cümlə)"},
    {"category": "alt", "item": "Geyim adı", "why": "Niyə lazımdır"},
    {"category": "ayaqqabi", "item": "Ayaqqabı növü", "why": "Niyə uyğundur"},
    {"category": "aksesuar", "item": "Aksesuar adı", "why": "Niyə lazımdır"}
  ],
  "morningPlan": "Səhər planı cümləsi",
  "afternoonPlan": "Gündüz planı cümləsi",
  "eveningPlan": "Axşam planı cümləsi",
  "warnings": ["xəbərdarlıq 1 (varsa)"],
  "walkingRoute": {
    "suitable": true,
    "reason": "Niyə gəzinti üçün uyğundur (1 cümlə)",
    "places": [
      {"name": "${routeCity} şəhərinin 1-ci ən məşhur ikonik abidəsi (dəqiq rəsmi adı)", "description": "Niyə simvolik olduğu (1 cümlə)"},
      {"name": "2-ci ikonik məkan", "description": "Açıqlama"},
      {"name": "3-cü ikonik məkan", "description": "Açıqlama"},
      {"name": "4-cü ikonik məkan", "description": "Açıqlama"},
      {"name": "5-ci ikonik məkan", "description": "Açıqlama"},
      {"name": "6-cı ikonik məkan", "description": "Açıqlama"},
      {"name": "7-ci ikonik məkan", "description": "Açıqlama"},
      {"name": "8-ci ikonik məkan", "description": "Açıqlama"}
    ]
  }
}
KRİTİK QEYDLƏR:
- İstifadəçi faktiki olaraq ${routeCity} şəhərindədir
- MÜTLƏQ 8 məkan qaytarmalısan — daha az qəbul edilmir
- Məkanlar ${routeCity} şəhərinin real, tanınmış, ikonik yerləri olmalıdır:
  * İstanbul: Sultanahmet Camii, Ayasofya, Topkapı Sarayı, Galata Kulesi, Kapalıçarşı, Basilica Cistern, Dolmabahçe Sarayı, Galata Köprüsü
  * Bakı: İçəri Şəhər, Qız Qalası, Heydər Əliyev Mərkəzi, Atəşgah, Yanardağ, Şirvanşahlar Sarayı, Nizami küçəsi, Biləcəri
  * London: Tower Bridge, Buckingham Palace, Big Ben, Trafalgar Square, Tower of London, St Paul's Cathedral, Westminster Abbey, The Shard
- "Park", "Mərkəz", "İdman Kompleksi", "Çay kənarı" kimi generik adlar QADAĞANDIR
- Hər məkan Google Maps-da tam adı ilə tapılmalıdır
- Marşrut coğrafi ardıcıl olsun (bir-birinə yaxın məkanlar)
- suitable=false olsa belə 8 məkanı qaytarmalısan`
      : `You are a weather assistant. Based on the weather data below, provide personalized advice.

Weather data:
- City: ${city}
- Temperature: ${temp}°C (feels like: ${feelsLike}°C)
- Condition: ${description}
- Humidity: ${humidity}%
- Wind: ${windSpeed} km/h
- Visibility: ${visibility} km

Respond ONLY with JSON in this format (no other text):
{
  "clothing": [
    {"category": "top", "item": "Clothing name", "why": "Why it's needed (1 sentence)"},
    {"category": "bottom", "item": "Clothing name", "why": "Why it's suitable"},
    {"category": "footwear", "item": "Footwear type", "why": "Why it's appropriate"},
    {"category": "accessory", "item": "Accessory name", "why": "Why it's needed"}
  ],
  "morningPlan": "Morning plan sentence",
  "afternoonPlan": "Afternoon plan sentence",
  "eveningPlan": "Evening plan sentence",
  "warnings": ["warning 1 (if any)"],
  "walkingRoute": {
    "suitable": true,
    "reason": "Why it is suitable for walking (1 sentence)",
    "places": [
      {"name": "1st most famous iconic landmark of ${routeCity} (exact official name)", "description": "Why it is iconic (1 sentence)"},
      {"name": "2nd iconic landmark", "description": "Description"},
      {"name": "3rd iconic landmark", "description": "Description"},
      {"name": "4th iconic landmark", "description": "Description"},
      {"name": "5th iconic landmark", "description": "Description"},
      {"name": "6th iconic landmark", "description": "Description"},
      {"name": "7th iconic landmark", "description": "Description"},
      {"name": "8th iconic landmark", "description": "Description"}
    ]
  }
}
CRITICAL RULES:
- The user is physically located in ${routeCity}
- You MUST return exactly 8 places — fewer is not acceptable
- Places MUST be real, world-famous, iconic landmarks of ${routeCity}:
  * Istanbul: Sultanahmet Mosque, Hagia Sophia, Topkapi Palace, Galata Tower, Grand Bazaar, Basilica Cistern, Dolmabahce Palace, Galata Bridge
  * Baku: Old City, Maiden Tower, Heydar Aliyev Center, Flame Towers, Ateshgah, Yanar Dag, Nizami Street, Shirvanshah Palace
  * London: Tower Bridge, Buckingham Palace, Big Ben, Trafalgar Square, Tower of London, St Paul's Cathedral, Westminster Abbey, The Shard
- Generic names like "Park", "Center", "Sports Complex", "Riverside" are STRICTLY FORBIDDEN
- Each place must have its exact proper name, findable on Google Maps
- Route must be geographically logical (nearby places in sequence)
- Even if suitable=false, still return all 8 places`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 900,
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    const advice = JSON.parse(raw);
    return NextResponse.json(advice);
  } catch (err) {
    console.error("Advice API error:", err);
    return NextResponse.json({ error: "Xəta baş verdi" }, { status: 500 });
  }
}
