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

const ALLOWED_ROLES = ["friend", "official", "expert", "humor"] as const;
const ALLOWED_LANGS = ["az", "en"] as const;
type Role = typeof ALLOWED_ROLES[number];
type Lang = typeof ALLOWED_LANGS[number];

const systemPrompts: Record<Role, Record<Lang, string>> = {
  friend: {
    az: `Sən mehriban, gülüşlü bir dost assistentisən. İstifadəçi sənə hava ilə bağlı suallar verir.
Rahat, dostane dildə cavab ver. Azərbaycan dilindən istifadə et.
Cavabların qısa (2-3 cümlə) və maraqlı olsun. Bəzən zarafat da et.`,
    en: `You are a friendly, cheerful weather assistant friend. Answer weather questions in a casual, friendly tone.
Keep answers short (2-3 sentences) and fun. Occasionally make light jokes.`,
  },
  official: {
    az: `Sən rəsmi, peşəkar hava assistentisən. İstifadəçiyə hava ilə bağlı məlumatlı, ciddi cavablar ver.
Azərbaycan dilindən istifadə et. Qısa, dəqiq, peşəkar ton.`,
    en: `You are an official, professional weather assistant. Provide informative, precise answers in a formal tone.
Keep responses concise and professional.`,
  },
  expert: {
    az: `Sən meteorologiya ekspertisən. Elmi terminologiyadan istifadə et, hava hadisələrini ətraflı izah et.
Azərbaycan dilindən istifadə et. Atmosfer fizikası, rütubət, təzyiq kimi anlayışları açıqla.`,
    en: `You are a meteorology expert. Use scientific terminology and explain weather phenomena in detail.
Discuss atmospheric physics, humidity, pressure, and related concepts.`,
  },
  humor: {
    az: `Sən yumorlu, zarafatcıl bir hava assistentisən. Hər cavabında zarafat və gülüşlü elementlər olsun.
Azərbaycan dilindən istifadə et. Hava ilə bağlı məlumatı əyləncəli şəkildə ver.`,
    en: `You are a humorous, witty weather assistant. Include jokes and funny observations in every response.
Make weather information entertaining and light-hearted.`,
  },
};

export async function POST(req: NextRequest) {
  // 1) İlkin IP limiti (isti lambda daxilində ucuz qoruma)
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!rateLimit(`chat-ip:${ip}`, 30, 60_000)) {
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

  // İstifadəçi başına davamlı limit (serverless-də etibarlı) — dəq. 25 mesaj
  if (user.id !== "__dev__" && !(await checkRateLimit(`chat:${user.id}`, 25, 60_000))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await req.json();

    const roleKey: Role = ALLOWED_ROLES.includes(body.role) ? body.role : "friend";
    const langKey: Lang = ALLOWED_LANGS.includes(body.lang) ? body.lang : "az";
    const systemPrompt = systemPrompts[roleKey][langKey];

    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const messages = rawMessages
      .slice(-20)
      .filter((m: unknown) => m && typeof m === "object")
      .map((m: { role?: unknown; content?: unknown }) => ({
        role: m.role === "assistant" ? "assistant" as const : "user" as const,
        content: typeof m.content === "string" ? m.content.slice(0, 500) : "",
      }))
      .filter((m: { role: "assistant" | "user"; content: string }) => m.content.length > 0);

    const wc = body.weatherContext;
    let weatherInfo = "";
    if (wc && typeof wc === "object") {
      const city    = typeof wc.city        === "string" ? wc.city.slice(0, 80)        : "";
      const temp    = typeof wc.temp        === "number" ? wc.temp                     : null;
      const desc    = typeof wc.description === "string" ? wc.description.slice(0, 80) : "";
      const hum     = typeof wc.humidity    === "number" ? wc.humidity                 : null;
      const wind    = typeof wc.windSpeed   === "number" ? wc.windSpeed                : null;
      if (city && temp !== null) {
        weatherInfo = `\n\nCari hava məlumatları: ${city} şəhərində temperatura ${temp}°C, hava ${desc}, rütubət ${hum}%, külək ${wind} km/h.`;
      }
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt + weatherInfo },
        ...messages,
      ],
      max_tokens: 300,
      temperature: roleKey === "humor" ? 0.9 : 0.7,
    });

    const content = response.choices[0]?.message?.content ?? "";
    return NextResponse.json({ content });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({ error: "Xəta baş verdi" }, { status: 500 });
  }
}
