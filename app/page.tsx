"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  motion, useScroll, useTransform, useSpring, useMotionValue, useInView, animate,
} from "framer-motion";
import { useApp } from "@/lib/context";
import type { Lang } from "@/lib/translations";
import {
  CloudSun, ArrowUpRight, Download, Menu, X, Globe, ChevronDown,
  MessageSquare, MapPin, ShieldCheck,
  Check, Sun, Droplets, Wind, Moon, Cloud, CloudRain, Loader2,
} from "lucide-react";
import {
  IllustrationWeather, IllustrationForecast, IllustrationAI,
} from "@/components/ui/feature-illustrations";
import CanvasBackground from "@/components/ui/canvas-background";

const APP_DOWNLOAD_URL = "";
const EASE = [0.16, 1, 0.3, 1] as const;
const fadeUp = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.65, ease: EASE },
};

/* ── Theme tokens ──────────────────────────────────────────────────── */
type Tokens = {
  bg: string; text: string; muted: string; dimmed: string;
  accent: string; accentBright: string;
  surface: string; surfaceSolid: string;
  border: string; borderGlow: string; navBg: string;
  grad: string; premiumBg: string; globalGrad: string;
  divider: string; sectionAlt: string; footerBorder: string;
  mockBg: string; mockBorder: string; mockInner: string;
  metricsBg: string; metricsBorder: string;
  pricingBg: string; ctaBg: string; ctaBorder: string;
};

const DARK: Tokens = {
  bg:           "#030610",
  text:         "#eef2ff",
  muted:        "rgba(238,242,255,0.46)",
  dimmed:       "rgba(238,242,255,0.26)",
  accent:       "#4b8eef",
  accentBright: "#60a5fa",
  surface:      "rgba(15,22,55,0.65)",
  surfaceSolid: "#080e26",
  border:       "rgba(75,142,239,0.16)",
  borderGlow:   "rgba(75,142,239,0.48)",
  navBg:        "rgba(3,6,16,0.88)",
  grad:         "linear-gradient(135deg, #4b8eef 0%, #818cf8 55%, #22d3ee 100%)",
  premiumBg:    "rgba(75,142,239,0.13)",
  globalGrad:   "radial-gradient(ellipse 130% 80% at 50% -10%, rgba(14,28,68,0.9) 0%, #030610 55%)",
  divider:      "rgba(75,142,239,0.2)",
  sectionAlt:   "rgba(5,8,20,0.5)",
  footerBorder: "rgba(75,142,239,0.1)",
  mockBg:       "rgba(8,13,34,0.94)",
  mockBorder:   "rgba(75,142,239,0.24)",
  mockInner:    "rgba(75,142,239,0.08)",
  metricsBg:    "rgba(8,13,34,0.92)",
  metricsBorder:"rgba(75,142,239,0.18)",
  pricingBg:    "rgba(7,11,28,0.97)",
  ctaBg:        "rgba(8,13,34,0.94)",
  ctaBorder:    "rgba(75,142,239,0.22)",
};

const LIGHT: Tokens = {
  bg:           "#f4f7ff",
  text:         "#07102b",
  muted:        "rgba(7,16,43,0.52)",
  dimmed:       "rgba(7,16,43,0.32)",
  accent:       "#2d68cc",
  accentBright: "#3b7de0",
  surface:      "rgba(255,255,255,0.82)",
  surfaceSolid: "#ffffff",
  border:       "rgba(45,104,204,0.18)",
  borderGlow:   "rgba(45,104,204,0.48)",
  navBg:        "rgba(244,247,255,0.88)",
  grad:         "linear-gradient(135deg, #2d68cc 0%, #7c6ff7 55%, #0891b2 100%)",
  premiumBg:    "rgba(45,104,204,0.1)",
  globalGrad:   "radial-gradient(ellipse 130% 80% at 50% -10%, rgba(176,204,255,0.6) 0%, #f4f7ff 55%)",
  divider:      "rgba(45,104,204,0.16)",
  sectionAlt:   "rgba(235,240,255,0.6)",
  footerBorder: "rgba(45,104,204,0.12)",
  mockBg:       "rgba(255,255,255,0.96)",
  mockBorder:   "rgba(45,104,204,0.22)",
  mockInner:    "rgba(45,104,204,0.07)",
  metricsBg:    "rgba(255,255,255,0.92)",
  metricsBorder:"rgba(45,104,204,0.16)",
  pricingBg:    "rgba(250,252,255,0.98)",
  ctaBg:        "rgba(255,255,255,0.96)",
  ctaBorder:    "rgba(45,104,204,0.2)",
};

const gradText: React.CSSProperties = {
  backgroundImage: "linear-gradient(135deg, #4b8eef 0%, #818cf8 50%, #22d3ee 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

/* ── Copy ──────────────────────────────────────────────────────────── */
const copy = {
  az: {
    nav: { features: "Xüsusiyyətlər", how: "Necə işləyir", pricing: "Qiymət", signin: "Giriş", getApp: "Tətbiqi Yüklə", start: "Başla" },
    hero: {
      eyebrow: "HAVA YENİDƏN DÜŞÜNÜLDÜ",
      titleA: "Yeni standart",
      titleB: "ağıllı hava proqnozunda",
      sub: "HAVAİ real-vaxt havanı, 7 günlük proqnozu və süni intellekti vahid, ağıllı sistemdə birləşdirir — gününü dəqiqliklə planlaşdır.",
      ctaPrimary: "Başla", ctaApp: "Tətbiqi Yüklə", soon: "Tezliklə",
      preview: { city: "Bakı", cond: "Günəşli", feels: "Hiss: 26°", hum: "Rütubət 42%", wind: "Külək 12 km/s", updated: "İndicə yeniləndi" },
    },
    features: {
      heading: "Havanın hər detalı — bir baxışda",
      intro: "Cari şəraitdən AI tövsiyələrinə qədər — havanın hər aspekti bir strukturlaşdırılmış görünüşdə.",
      items: [
        { n: "01", title: "Tam hava görünüşü", desc: "Temperatur, rütubət, külək — istənilən şəhər üçün canlı.", tint: "rgba(75,142,239,0.09)", tintL: "rgba(45,104,204,0.07)" },
        { n: "02", title: "Dəqiq proqnoz izləmə", desc: "Saatlıq və 7 günlük qrafiklər, yağış ehtimalı.", tint: "rgba(129,140,248,0.09)", tintL: "rgba(124,111,247,0.07)" },
        { n: "03", title: "AI Məsləhəti", desc: "Geyim tövsiyəsi, günlük plan və 4 rollü AI çatı.", tint: "rgba(34,211,238,0.07)", tintL: "rgba(8,145,178,0.07)" },
      ],
    },
    platform: {
      titleA: "Bir tətbiq.",
      titleB: "Tam hava sistemi.",
      sub: "Hava, proqnoz və süni intellekt bir nöqtədə birləşir.",
      core: "HAVAİ",
      nodes: ["AI Zəka", "Proqnoz", "Real-vaxt Hava", "Şəhərlər"],
      items: [
        { icon: MessageSquare, title: "AI hava çatı", desc: "Hər sualına təbii dildə dərhal cavab." },
        { icon: MapPin, title: "Saxlanılan şəhərlər", desc: "Sevdiyin məkanlar arasında bir toxunuşla keç." },
        { icon: ShieldCheck, title: "PWA dəstəyi", desc: "Telefonuna tətbiq kimi quraşdır, istənilən yerdə istifadə et." },
      ],
    },
    metrics: { title: "Rəqəmlərlə HAVAİ", items: [
      { num: 200, decimals: 0, suffix: "K+",   label: "Dəstəklənən şəhər" },
      { num: 7,   decimals: 0, suffix: " gün", label: "Proqnoz dərinliyi" },
      { num: 4,   decimals: 0, suffix: " rol", label: "AI çat rejimi" },
      { num: 24,  decimals: 0, suffix: "/7",   label: "Canlı yeniləmə" },
    ]},
    pricing: {
      eyebrow: "QİYMƏT",
      title: "Müasir həyat üçün qurulub.",
      sub: "Pulsuz başla, istədiyin vaxt Premium-a keç.",
      rows: ["Real-vaxt hava", "7 günlük proqnoz", "Yağış radari", "AI məsləhəti & plan", "AI çat (4 rol)"],
      free:    { name: "Pulsuz",  price: "$0",     per: "həmişəlik", has: [true,false,true,false,false], cta: "Başla" },
      premium: { name: "Premium", price: "$2.99", per: "ay · illik $19.99 (-44%)", has: [true,true,true,true,true], cta: "Premium Al" },
    },
    ctaBand: {
      titleA: "Havanı qabaqla.", titleB: "Yeni səviyyəyə çıx.",
      sub: "Tətbiqi yüklə və havanı hər yerdə, hər an qabaqla.",
      primary: "Başla", app: "Tətbiqi Yüklə",
    },
    footer: { tagline: "Süni intellektlə gücləndirilmiş hava assistanı.", rights: "Bütün hüquqlar qorunur." },
  },
  en: {
    nav: { features: "Features", how: "How it works", pricing: "Pricing", signin: "Sign In", getApp: "Get the App", start: "Get Started" },
    hero: {
      eyebrow: "WEATHER REIMAGINED",
      titleA: "A new standard",
      titleB: "in weather intelligence",
      sub: "HAVAİ brings real-time weather, 7-day forecasts and AI into one intelligent system — plan your day with clarity and confidence.",
      ctaPrimary: "Get Started", ctaApp: "Get the App", soon: "Coming soon",
      preview: { city: "Baku", cond: "Sunny", feels: "Feels 26°", hum: "Humidity 42%", wind: "Wind 12 km/h", updated: "Updated just now" },
    },
    features: {
      heading: "Clarity for every layer of the weather",
      intro: "From current conditions to AI advice — every weather detail in one structured view.",
      items: [
        { n: "01", title: "Total weather visibility", desc: "Temperature, humidity, wind — live and accurate for any city.", tint: "rgba(75,142,239,0.09)", tintL: "rgba(45,104,204,0.07)" },
        { n: "02", title: "Precision forecast tracking", desc: "Hourly and 7-day charts, precipitation chance.", tint: "rgba(129,140,248,0.09)", tintL: "rgba(124,111,247,0.07)" },
        { n: "03", title: "AI Advice", desc: "Outfit recommendations, daily plans and 4-mode AI chat.", tint: "rgba(34,211,238,0.07)", tintL: "rgba(8,145,178,0.07)" },
      ],
    },
    platform: {
      titleA: "One app.",
      titleB: "Complete weather intelligence.",
      sub: "Weather, forecast and AI converge in one place.",
      core: "HAVAİ",
      nodes: ["AI Intelligence", "Forecast", "Real-time Weather", "Cities"],
      items: [
        { icon: MessageSquare, title: "AI weather chat", desc: "Instant answers to any question in natural language." },
        { icon: MapPin, title: "Saved cities", desc: "Switch between your favorite places with one tap." },
        { icon: ShieldCheck, title: "PWA support", desc: "Install it as an app on your phone, use it anywhere." },
      ],
    },
    metrics: { title: "HAVAİ in numbers", items: [
      { num: 200, decimals: 0, suffix: "K+",     label: "Cities supported" },
      { num: 7,   decimals: 0, suffix: "-day",   label: "Forecast depth" },
      { num: 4,   decimals: 0, suffix: " modes", label: "AI chat modes" },
      { num: 24,  decimals: 0, suffix: "/7",     label: "Live updates" },
    ]},
    pricing: {
      eyebrow: "PRICING",
      title: "Built for modern life.",
      sub: "Start free, upgrade to Premium anytime.",
      rows: ["Real-time weather", "7-day forecast", "Rain radar", "AI advice & plan", "AI chat (4 modes)"],
      free:    { name: "Free",    price: "$0",     per: "forever", has: [true,false,true,false,false], cta: "Get Started" },
      premium: { name: "Premium", price: "$2.99", per: "month · yearly $19.99 (-44%)", has: [true,true,true,true,true], cta: "Get Premium" },
    },
    ctaBand: {
      titleA: "Stay ahead of the weather.", titleB: "Plan at a new level.",
      sub: "Download the app and stay ahead of the weather anywhere.",
      primary: "Get Started", app: "Get the App",
    },
    footer: { tagline: "Weather assistant powered by artificial intelligence.", rights: "All rights reserved." },
  },
  tr: {
    nav: { features: "Özellikler", how: "Nasıl çalışır", pricing: "Fiyatlandırma", signin: "Giriş", getApp: "Uygulamayı İndir", start: "Başla" },
    hero: {
      eyebrow: "HAVA YENİDEN TASARLANDI",
      titleA: "Akıllı hava tahmininde",
      titleB: "yeni bir standart",
      sub: "HAVAİ gerçek zamanlı havayı, 7 günlük tahminleri ve yapay zekayı tek bir akıllı sistemde birleştirir — gününü netlik ve güvenle planla.",
      ctaPrimary: "Başla", ctaApp: "Uygulamayı İndir", soon: "Yakında",
      preview: { city: "Bakü", cond: "Güneşli", feels: "Hissedilen: 26°", hum: "Nem 42%", wind: "Rüzgar 12 km/s", updated: "Az önce güncellendi" },
    },
    features: {
      heading: "Havanın her detayı — tek bakışta",
      intro: "Mevcut koşullardan yapay zeka önerilerine kadar — havanın her yönü tek bir yapılandırılmış görünümde.",
      items: [
        { n: "01", title: "Tam hava görünümü", desc: "Sıcaklık, nem, rüzgar — her şehir için canlı ve doğru.", tint: "rgba(75,142,239,0.09)", tintL: "rgba(45,104,204,0.07)" },
        { n: "02", title: "Hassas tahmin takibi", desc: "Saatlik ve 7 günlük grafikler, yağış olasılığı.", tint: "rgba(129,140,248,0.09)", tintL: "rgba(124,111,247,0.07)" },
        { n: "03", title: "Yapay Zeka Önerisi", desc: "Kıyafet önerisi, günlük plan ve 4 modlu AI sohbeti.", tint: "rgba(34,211,238,0.07)", tintL: "rgba(8,145,178,0.07)" },
      ],
    },
    platform: {
      titleA: "Tek uygulama.",
      titleB: "Eksiksiz hava sistemi.",
      sub: "Hava, tahmin ve yapay zeka tek noktada birleşir.",
      core: "HAVAİ",
      nodes: ["AI Zeka", "Tahmin", "Gerçek Zamanlı Hava", "Şehirler"],
      items: [
        { icon: MessageSquare, title: "AI hava sohbeti", desc: "Her sorunuza doğal dilde anında yanıt." },
        { icon: MapPin, title: "Kayıtlı şehirler", desc: "Sevdiğin yerler arasında tek dokunuşla geç." },
        { icon: ShieldCheck, title: "PWA desteği", desc: "Telefonuna uygulama gibi kur, her yerde kullan." },
      ],
    },
    metrics: { title: "Rakamlarla HAVAİ", items: [
      { num: 200, decimals: 0, suffix: "B+",  label: "Desteklenen şehir" },
      { num: 7,   decimals: 0, suffix: " gün", label: "Tahmin derinliği" },
      { num: 4,   decimals: 0, suffix: " mod", label: "AI sohbet modu" },
      { num: 24,  decimals: 0, suffix: "/7",   label: "Canlı güncelleme" },
    ]},
    pricing: {
      eyebrow: "FİYATLANDIRMA",
      title: "Modern yaşam için tasarlandı.",
      sub: "Ücretsiz başla, istediğin zaman Premium'a geç.",
      rows: ["Gerçek zamanlı hava", "7 günlük tahmin", "Yağmur radarı", "AI önerisi & plan", "AI sohbet (4 mod)"],
      free:    { name: "Ücretsiz", price: "$0",    per: "sonsuza dek", has: [true,false,true,false,false], cta: "Başla" },
      premium: { name: "Premium",  price: "$2.99", per: "ay · yıllık $19.99 (-44%)", has: [true,true,true,true,true], cta: "Premium Al" },
    },
    ctaBand: {
      titleA: "Havanın önüne geç.", titleB: "Yeni bir seviyeye çık.",
      sub: "Uygulamayı indir ve havayı her yerde, her an önceden bil.",
      primary: "Başla", app: "Uygulamayı İndir",
    },
    footer: { tagline: "Yapay zeka destekli hava asistanı.", rights: "Tüm hakları saklıdır." },
  },
  ru: {
    nav: { features: "Возможности", how: "Как это работает", pricing: "Цены", signin: "Войти", getApp: "Скачать приложение", start: "Начать" },
    hero: {
      eyebrow: "ПОГОДА ПО-НОВОМУ",
      titleA: "Новый стандарт",
      titleB: "умного прогноза погоды",
      sub: "HAVAİ объединяет погоду в реальном времени, прогноз на 7 дней и искусственный интеллект в одну умную систему — планируй день уверенно и точно.",
      ctaPrimary: "Начать", ctaApp: "Скачать приложение", soon: "Скоро",
      preview: { city: "Баку", cond: "Солнечно", feels: "Ощущается: 26°", hum: "Влажность 42%", wind: "Ветер 12 км/ч", updated: "Только что обновлено" },
    },
    features: {
      heading: "Каждая деталь погоды — с одного взгляда",
      intro: "От текущих условий до советов ИИ — каждый аспект погоды в одном структурированном виде.",
      items: [
        { n: "01", title: "Полная картина погоды", desc: "Температура, влажность, ветер — точно и в реальном времени для любого города.", tint: "rgba(75,142,239,0.09)", tintL: "rgba(45,104,204,0.07)" },
        { n: "02", title: "Точное отслеживание прогноза", desc: "Почасовые и 7-дневные графики, вероятность осадков.", tint: "rgba(129,140,248,0.09)", tintL: "rgba(124,111,247,0.07)" },
        { n: "03", title: "Советы ИИ", desc: "Рекомендации по одежде, план на день и AI-чат с 4 режимами.", tint: "rgba(34,211,238,0.07)", tintL: "rgba(8,145,178,0.07)" },
      ],
    },
    platform: {
      titleA: "Одно приложение.",
      titleB: "Полная система погоды.",
      sub: "Погода, прогноз и ИИ объединяются в одном месте.",
      core: "HAVAİ",
      nodes: ["ИИ-интеллект", "Прогноз", "Погода в реальном времени", "Города"],
      items: [
        { icon: MessageSquare, title: "AI-чат о погоде", desc: "Мгновенные ответы на любой вопрос на естественном языке." },
        { icon: MapPin, title: "Сохранённые города", desc: "Переключайся между любимыми местами одним касанием." },
        { icon: ShieldCheck, title: "Поддержка PWA", desc: "Установи как приложение на телефон и пользуйся где угодно." },
      ],
    },
    metrics: { title: "HAVAİ в цифрах", items: [
      { num: 200, decimals: 0, suffix: "К+",     label: "Городов поддерживается" },
      { num: 7,   decimals: 0, suffix: " дней",  label: "Глубина прогноза" },
      { num: 4,   decimals: 0, suffix: " режима", label: "Режима AI-чата" },
      { num: 24,  decimals: 0, suffix: "/7",     label: "Обновления вживую" },
    ]},
    pricing: {
      eyebrow: "ЦЕНЫ",
      title: "Создано для современной жизни.",
      sub: "Начни бесплатно, перейди на Premium в любой момент.",
      rows: ["Погода в реальном времени", "Прогноз на 7 дней", "Радар осадков", "Советы и план ИИ", "AI-чат (4 режима)"],
      free:    { name: "Бесплатно", price: "$0",    per: "навсегда", has: [true,false,true,false,false], cta: "Начать" },
      premium: { name: "Premium",   price: "$2.99", per: "мес · год $19.99 (-44%)", has: [true,true,true,true,true], cta: "Купить Premium" },
    },
    ctaBand: {
      titleA: "Будь на шаг впереди погоды.", titleB: "Планируй на новом уровне.",
      sub: "Скачай приложение и опережай погоду где угодно.",
      primary: "Начать", app: "Скачать приложение",
    },
    footer: { tagline: "Погодный ассистент на базе искусственного интеллекта.", rights: "Все права защищены." },
  },
};
type Copy = typeof copy.az;

/* ── Counter ───────────────────────────────────────────────────────── */
function Counter({ to, decimals = 0, suffix = "" }: { to: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const ctrl = animate(0, to, { duration: 1.6, ease: EASE, onUpdate: (v) => setVal(v) });
    return () => ctrl.stop();
  }, [inView, to]);
  return <span ref={ref}>{val.toFixed(decimals)}{suffix}</span>;
}

/* ── Animated background orbs ──────────────────────────────────────── */
function HeroOrbs({ dark }: { dark: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: dark ? [0.3, 0.5, 0.3] : [0.45, 0.65, 0.45] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute", width: 1000, height: 1000,
          left: "50%", top: "-20%", transform: "translateX(-50%)",
          background: dark
            ? "radial-gradient(circle, rgba(75,142,239,0.22) 0%, rgba(129,140,248,0.08) 45%, transparent 68%)"
            : "radial-gradient(circle, rgba(45,104,204,0.18) 0%, rgba(124,111,247,0.06) 45%, transparent 68%)",
          filter: "blur(4px)",
        }}
      />
      <motion.div
        animate={{ scale: [1, 1.14, 1], opacity: dark ? [0.16, 0.28, 0.16] : [0.28, 0.45, 0.28] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut", delay: 2.5 }}
        style={{
          position: "absolute", width: 600, height: 600,
          left: "-8%", top: "8%",
          background: dark
            ? "radial-gradient(circle, rgba(129,140,248,0.28) 0%, transparent 65%)"
            : "radial-gradient(circle, rgba(124,111,247,0.2) 0%, transparent 65%)",
        }}
      />
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: dark ? [0.12, 0.22, 0.12] : [0.22, 0.35, 0.22] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay: 5 }}
        style={{
          position: "absolute", width: 480, height: 480,
          right: "-5%", top: "15%",
          background: dark
            ? "radial-gradient(circle, rgba(34,211,238,0.24) 0%, transparent 65%)"
            : "radial-gradient(circle, rgba(8,145,178,0.18) 0%, transparent 65%)",
        }}
      />
    </div>
  );
}

/* ── Glass card ────────────────────────────────────────────────────── */
function GlassCard({
  children, className = "", style, t,
}: {
  children: React.ReactNode; className?: string; style?: React.CSSProperties; t: Tokens;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current; const g = glowRef.current;
    if (!el || !g) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    g.style.background = `radial-gradient(circle at ${x}% ${y}%, ${t.accent}28 0%, transparent 58%)`;
  }

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}
      style={{ background: t.surface, border: `1px solid ${t.border}`, borderRadius: 18, transition: "border-color 0.3s ease", zIndex: 1, ...style }}
      onMouseMove={onMove}
      onMouseEnter={() => { if (ref.current) ref.current.style.borderColor = t.borderGlow; if (glowRef.current) glowRef.current.style.opacity = "1"; }}
      onMouseLeave={() => { if (ref.current) ref.current.style.borderColor = t.border; if (glowRef.current) glowRef.current.style.opacity = "0"; }}>
      {children}
      <div ref={glowRef} className="pointer-events-none absolute inset-0"
        style={{ opacity: 0, transition: "opacity 0.35s ease", zIndex: 50 }} />
    </div>
  );
}

/* ── Theme toggle ──────────────────────────────────────────────────── */
function ThemeToggle({ dark, onToggle, t }: { dark: boolean; onToggle: () => void; t: Tokens }) {
  return (
    <button onClick={onToggle} aria-label={dark ? "İşıqlı mod" : "Gecə modu"}
      className="w-9 h-9 flex items-center justify-center rounded-xl cursor-pointer transition-all duration-200"
      style={{ color: t.muted, border: `1px solid ${t.border}`, background: "transparent" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = t.borderGlow; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = t.border; }}>
      <motion.span key={dark ? "moon" : "sun"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.25 }}>
        {dark ? <Sun size={15} /> : <Moon size={15} />}
      </motion.span>
    </button>
  );
}

/* ── Language options (mobil app ilə eyni) ─────────────────────────── */
const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "en", label: "English",    flag: "🇬🇧" },
  { code: "az", label: "Azərbaycan", flag: "🇦🇿" },
  { code: "tr", label: "Türkçe",     flag: "🇹🇷" },
  { code: "ru", label: "Русский",    flag: "🇷🇺" },
];

/* ── Language dropdown ─────────────────────────────────────────────── */
function LanguageMenu({ lang, setLang, t, dark }: {
  lang: Lang; setLang: (l: Lang) => void; t: Tokens; dark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
        style={{ color: t.dimmed, background: `${t.accent}08`, border: `1px solid ${t.border}` }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = t.borderGlow; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = t.border; }}>
        <Globe size={11} />
        <span>{current.code.toUpperCase()}</span>
        <ChevronDown size={11} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.16, ease: EASE }}
          className="absolute right-0 mt-2 py-1.5 rounded-xl min-w-[170px] z-50 overflow-hidden"
          style={{
            background: dark ? "rgba(5,8,22,0.98)" : "rgba(250,252,255,0.98)",
            border: `1px solid ${t.border}`,
            backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            boxShadow: `0 12px 40px rgba(0,0,0,0.3), 0 0 0 1px ${t.accent}0a`,
          }}>
          {LANGS.map((opt) => {
            const active = opt.code === lang;
            return (
              <button key={opt.code}
                onClick={() => { setLang(opt.code); setOpen(false); }}
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-all"
                style={{ color: active ? t.accentBright : t.muted, background: active ? `${t.accent}14` : "transparent" }}
                onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = `${t.accent}0a`; }}
                onMouseLeave={(e) => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}>
                <span className="flex items-center gap-2.5">
                  <span style={{ fontSize: 15 }}>{opt.flag}</span>
                  <span className="font-medium">{opt.label}</span>
                </span>
                {active && <Check size={14} strokeWidth={2.5} />}
              </button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

/* ── Landing navbar ────────────────────────────────────────────────── */
function LandingNav({ c, lang, setLang, t, dark, toggleTheme }: {
  c: Copy; lang: Lang; setLang: (l: Lang) => void;
  t: Tokens; dark: boolean; toggleTheme: () => void;
}) {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#xususiyyetler", label: c.nav.features },
    { href: "#nece", label: c.nav.how },
    { href: "#qiymet", label: c.nav.pricing },
  ];
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="fixed top-0 inset-x-0 z-50 flex justify-center px-4 py-3">
      <nav className="w-full max-w-6xl flex items-center justify-between gap-3 px-5 h-14 rounded-2xl"
        style={{ background: t.navBg, border: `1px solid ${t.border}`, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", boxShadow: `0 0 40px ${t.accent}0f, 0 1px 0 ${dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}` }}>

        <Link href="/" className="flex items-center gap-2.5 shrink-0 select-none">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: t.grad, boxShadow: `0 0 16px ${t.accent}70` }}>
            <CloudSun size={16} className="text-white" />
          </span>
          <span className="text-[17px] font-bold tracking-tight" style={{ color: t.text, fontFamily: "var(--font-playfair), serif" }}>HAVAİ</span>
        </Link>

        <div className="hidden md:flex items-center gap-0.5">
          {links.map((l) => (
            <a key={l.href} href={l.href}
              className="px-4 py-2 text-[13.5px] font-medium rounded-xl transition-all duration-200"
              style={{ color: t.muted, fontFamily: "var(--font-inter), sans-serif", letterSpacing: "0.012em" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = t.text; e.currentTarget.style.background = `${t.accent}18`; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = t.muted; e.currentTarget.style.background = "transparent"; }}>
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <ThemeToggle dark={dark} onToggle={toggleTheme} t={t} />
          <LanguageMenu lang={lang} setLang={setLang} t={t} dark={dark} />
          <Link href="/auth"
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
            style={{ color: t.muted }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = t.text; (e.currentTarget as HTMLAnchorElement).style.background = `${t.accent}0d`; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = t.muted; (e.currentTarget as HTMLAnchorElement).style.background = "transparent"; }}>
            {c.nav.signin}
          </Link>
          <Link href="/auth"
            className="px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
            style={{ background: t.grad, boxShadow: `0 0 18px ${t.accent}50` }}>
            {c.nav.start}
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle dark={dark} onToggle={toggleTheme} t={t} />
          <button onClick={() => setOpen(!open)}
            className="w-9 h-9 flex items-center justify-center rounded-xl cursor-pointer transition-all"
            style={{ border: `1px solid ${t.border}`, background: `${t.accent}08`, color: t.muted }}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {open && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-[68px] left-4 right-4 p-3 rounded-2xl"
          style={{ background: dark ? "rgba(5,8,22,0.98)" : "rgba(250,252,255,0.98)", border: `1px solid ${t.border}`, backdropFilter: "blur(20px)" }}>
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}
              className="block px-4 py-3 text-sm font-medium rounded-xl mb-1 transition-all"
              style={{ color: t.muted }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = t.text; (e.currentTarget as HTMLAnchorElement).style.background = `${t.accent}0d`; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = t.muted; (e.currentTarget as HTMLAnchorElement).style.background = "transparent"; }}>
              {l.label}
            </a>
          ))}
          <div className="grid grid-cols-2 gap-2 mt-2 pt-3" style={{ borderTop: `1px solid ${t.border}` }}>
            {LANGS.map((opt) => {
              const active = opt.code === lang;
              return (
                <button key={opt.code}
                  onClick={() => { setLang(opt.code); setOpen(false); }}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                  style={{
                    color: active ? t.accentBright : t.muted,
                    background: active ? `${t.accent}14` : `${t.accent}06`,
                    border: `1px solid ${active ? t.accent + "44" : t.border}`,
                  }}>
                  <span style={{ fontSize: 15 }}>{opt.flag}</span>
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 mt-2 pt-3" style={{ borderTop: `1px solid ${t.border}` }}>
            <Link href="/auth" onClick={() => setOpen(false)}
              className="flex-1 text-center px-3 py-2.5 text-sm font-medium rounded-xl"
              style={{ color: t.muted, background: `${t.accent}0d` }}>
              {c.nav.signin}
            </Link>
            <Link href="/auth" onClick={() => setOpen(false)}
              className="flex-1 text-center px-3 py-2.5 text-sm font-semibold rounded-xl text-white"
              style={{ background: t.grad }}>
              {c.nav.start}
            </Link>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}

/* ── Condition → icon ─────────────────────────────────────────────── */
function condIcon(condition: string, isDay: boolean): React.ElementType {
  if (!isDay) return Moon;
  if (condition === "sunny" || condition === "clear") return Sun;
  if (condition === "rainy" || condition === "drizzle" || condition === "stormy") return CloudRain;
  if (condition === "cloudy" || condition === "foggy") return Cloud;
  return CloudSun;
}

/* ── Hero mockup — real weather via geolocation ───────────────────── */
function HeroMock({ c, t }: { c: Copy; t: Tokens }) {
  const lang = useApp().lang;

  const [live, setLive] = useState<{
    city: string; country: string;
    temp: number; feelsLike: number; description: string;
    condition: string; isDay: boolean;
    humidity: number; windSpeed: number;
    daily: { day: string; high: number; low: number; condition: string }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator?.geolocation) { setLoading(false); return; }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `/api/weather?lat=${coords.latitude}&lon=${coords.longitude}&lang=${lang}`
          );
          const data = await res.json();
          if (data?.current) {
            setLive({
              city:        data.current.city,
              country:     data.current.country ?? "",
              temp:        data.current.temp,
              feelsLike:   data.current.feelsLike,
              description: data.current.description,
              condition:   data.current.condition,
              isDay:       data.current.isDay !== false,
              humidity:    data.current.humidity,
              windSpeed:   data.current.windSpeed,
              daily:       data.daily ?? [],
            });
          }
        } catch {}
        setLoading(false);
      },
      () => setLoading(false),
      { timeout: 7000 }
    );
  }, [lang]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 150, damping: 16 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 150, damping: 16 });
  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  const isAz = lang === "az";

  // Display values — real or fallback
  const city    = live?.city        ?? c.hero.preview.city;
  const country = live?.country     ?? "";
  const temp    = live?.temp        ?? 24;
  const feels   = live?.feelsLike   ?? 26;
  const desc    = live?.description ?? c.hero.preview.cond;
  const cond    = live?.condition   ?? "sunny";
  const isDay   = live?.isDay       ?? true;
  const hum     = live?.humidity    ?? 42;
  const wind    = live?.windSpeed   ?? 12;
  const CondIcon = condIcon(cond, isDay);

  // Daily: real or hardcoded fallback
  const dailySlots = live?.daily?.slice(0, 7).map((d, i) => ({
    d: d.day, Icon: condIcon(d.condition, true), hi: d.high, active: i === 0,
  })) ?? [
    { d: "Bugün", Icon: Sun,      hi: 24, active: true  },
    { d: "Sab.",  Icon: CloudSun, hi: 22, active: false },
    { d: "Çər.",  Icon: CloudSun, hi: 19, active: false },
    { d: "Cax.",  Icon: CloudSun, hi: 21, active: false },
    { d: "Cüm.",  Icon: Sun,      hi: 26, active: false },
    { d: "Şən.",  Icon: CloudSun, hi: 23, active: false },
    { d: "Baz.",  Icon: Sun,      hi: 25, active: false },
  ];

  return (
    <div style={{ perspective: 1200 }} className="mx-auto w-full max-w-3xl">
      <motion.div onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }}
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        <GlassCard t={t} className="overflow-hidden p-5 sm:p-7"
          style={{ background: t.mockBg, borderRadius: 24, border: `1px solid ${t.mockBorder}`, boxShadow: `0 40px 80px -30px rgba(0,0,0,0.35), 0 0 60px ${t.accent}18` }}>

          {/* Header */}
          <div className="flex items-center justify-between mb-6" style={{ transform: "translateZ(40px)" }}>
            <div className="flex items-center gap-2 text-sm font-medium" style={{ color: t.text }}>
              <MapPin size={15} style={{ color: t.accentBright }} />
              {city}{country ? ` · ${country}` : ""}
            </div>
            <div className="flex items-center gap-1.5" style={{ color: t.dimmed }}>
              {loading && <Loader2 size={11} className="animate-spin" />}
              <span className="text-xs">
                {loading
                  ? (isAz ? "Konum alınır..." : "Getting location...")
                  : live
                    ? (isAz ? "İndicə yeniləndi" : "Just updated")
                    : c.hero.preview.updated}
              </span>
            </div>
          </div>

          {/* Temp + metrics */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-10" style={{ transform: "translateZ(55px)" }}>
            <div>
              <div className="flex items-end gap-3">
                <span className="leading-none" style={{ fontSize: 84, fontWeight: 700, color: t.text, letterSpacing: "-0.05em" }}>
                  {temp}°
                </span>
                <CondIcon size={30} style={{ color: t.accentBright }} className="mb-3" />
              </div>
              <p className="text-sm mt-1 capitalize" style={{ color: t.muted }}>
                {desc} · {isAz ? "Hiss" : "Feels"}: {feels}°
              </p>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-2.5">
              {[
                { Icon: Droplets, v: `${isAz ? "Rütubət" : "Humidity"} ${hum}%` },
                { Icon: Wind,     v: `${isAz ? "Külək"   : "Wind"} ${wind} km/s` },
              ].map(({ Icon, v }) => (
                <div key={v} className="flex items-center gap-2 px-3.5 py-3 rounded-xl"
                  style={{ background: t.mockInner, border: `1px solid ${t.border}` }}>
                  <Icon size={15} style={{ color: t.accentBright }} />
                  <span className="text-xs font-medium" style={{ color: t.text }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 7-day strip */}
          <div className="mt-5 grid grid-cols-7 gap-1.5" style={{ transform: "translateZ(30px)" }}>
            {dailySlots.map(({ d: day, Icon, hi, active }, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.45 + i * 0.06, ease: EASE }}
                className="flex flex-col items-center gap-1.5 py-2.5 rounded-xl"
                style={{ background: active ? `${t.accent}1a` : t.mockInner, border: `1px solid ${active ? t.accent + "66" : "transparent"}` }}>
                <span className="text-[10px] font-medium leading-none" style={{ color: active ? t.accentBright : t.dimmed }}>{day}</span>
                <Icon size={15} style={{ color: active ? t.accentBright : t.dimmed }} />
                <span className="text-xs font-semibold" style={{ color: t.text }}>{hi}°</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}

/* ── Network diagram ───────────────────────────────────────────────── */
function NetworkDiagram({ core, nodes, t }: { core: string; nodes: string[]; t: Tokens }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const C = { x: 500, y: 210 };
  const pts = [{ x: 150, y: 90 }, { x: 150, y: 330 }, { x: 850, y: 90 }, { x: 850, y: 330 }];
  return (
    <svg ref={ref} viewBox="0 0 1000 420" className="w-full" style={{ maxHeight: 420 }}>
      <defs>
        <radialGradient id="coreGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor={t.accent} />
          <stop offset="100%" stopColor="#818cf8" />
        </radialGradient>
      </defs>
      {pts.map((pt, i) => (
        <motion.line key={`l${i}`} x1={C.x} y1={C.y} x2={pt.x} y2={pt.y}
          stroke={t.accentBright} strokeWidth={1} strokeOpacity={0.3}
          initial={{ pathLength: 0, opacity: 0 }} animate={inView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.2 + i * 0.12, ease: EASE }} />
      ))}
      {pts.map((pt, i) => (
        <motion.circle key={`p${i}`} r={3} fill={t.accentBright}
          initial={{ cx: C.x, cy: C.y, opacity: 0 }}
          animate={inView ? { cx: [C.x, pt.x], cy: [C.y, pt.y], opacity: [0, 1, 0] } : {}}
          transition={{ duration: 2, delay: 1 + i * 0.25, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }} />
      ))}
      {pts.map((pt, i) => (
        <g key={`n${i}`}>
          <motion.circle cx={pt.x} cy={pt.y} r={7} fill={t.surfaceSolid} stroke={t.accentBright} strokeWidth={1.5}
            initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}}
            transition={{ delay: 0.6 + i * 0.12, type: "spring", stiffness: 200, damping: 12 }}
            style={{ transformOrigin: `${pt.x}px ${pt.y}px` }} />
          <motion.circle cx={pt.x} cy={pt.y} r={7} fill="none" stroke={t.accentBright} strokeWidth={1.2}
            animate={inView ? { r: [7, 20], opacity: [0.5, 0] } : {}}
            transition={{ duration: 2.4, delay: 1 + i * 0.2, repeat: Infinity, ease: "easeOut" }} />
          <text x={pt.x} y={pt.y + (pt.y < C.y ? -16 : 26)} textAnchor="middle" fontSize={13} fontWeight={600}
            fill={t.text}>{nodes[i]}</text>
        </g>
      ))}
      <motion.g initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}}
        transition={{ type: "spring", stiffness: 180, damping: 13 }}
        style={{ transformOrigin: `${C.x}px ${C.y}px` }}>
        <motion.circle cx={C.x} cy={C.y} r={42} fill="none" stroke={t.accent} strokeWidth={0.8}
          animate={inView ? { r: [42, 62], opacity: [0.4, 0] } : {}}
          transition={{ duration: 3, repeat: Infinity, ease: "easeOut" }} />
        <circle cx={C.x} cy={C.y} r={34} fill="url(#coreGrad)" />
        <text x={C.x} y={C.y + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">{core}</text>
      </motion.g>
    </svg>
  );
}

/* ── Pricing row ───────────────────────────────────────────────────── */
function FeatureRow({ label, premium, free, t }: { label: string; premium: boolean; free: boolean; t: Tokens }) {
  const cell = (on: boolean, isPremium: boolean) => (
    <div className="py-4 px-2 flex items-center justify-center"
      style={{ background: isPremium ? t.premiumBg : `${t.accent}05`, borderTop: `1px solid ${t.border}` }}>
      {on
        ? <div className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: isPremium ? `${t.accent}30` : `${t.accent}14` }}>
            <Check size={11} strokeWidth={3} style={{ color: isPremium ? t.accentBright : t.muted }} />
          </div>
        : <X size={13} strokeWidth={2.2} style={{ color: t.dimmed, opacity: 0.35 }} />
      }
    </div>
  );
  return (
    <>
      <div className="py-4 px-6 text-sm flex items-center"
        style={{ background: `${t.accent}05`, color: t.text, opacity: 0.82, borderTop: `1px solid ${t.border}` }}>
        {label}
      </div>
      {cell(premium, true)}{cell(free, false)}
    </>
  );
}

/* ── Page ──────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const { lang, setLang } = useApp();
  // Landing marketinq mətni 4 dildədir (az/en/tr/ru) — mobil app ilə eyni
  const c = (copy[lang] ?? copy.en) as Copy;

  const [dark, setDark] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem("havai-theme");
    if (saved === "light") setDark(false);
  }, []);
  function toggleTheme() {
    setDark((d) => { const n = !d; localStorage.setItem("havai-theme", n ? "dark" : "light"); return n; });
  }

  const t = dark ? DARK : LIGHT;

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const mockY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const heroFade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div style={{ background: t.bg, color: t.text, minHeight: "100vh", transition: "background 0.4s, color 0.4s" }}>
      <div className="fixed inset-0 pointer-events-none" aria-hidden
        style={{ zIndex: -1, background: t.globalGrad, transition: "background 0.4s" }} />

      <CanvasBackground dark={dark} />
      <LandingNav c={c} lang={lang} setLang={setLang} t={t} dark={dark} toggleTheme={toggleTheme} />

      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative overflow-hidden min-h-screen flex items-center">
        <HeroOrbs dark={dark} />
        <div className="relative max-w-5xl mx-auto px-5 pt-24 pb-20 text-center w-full">
          <motion.div style={{ opacity: heroFade }}>
            <motion.div
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-[0.18em] mb-8"
              style={{ background: `${t.accent}1a`, border: `1px solid ${t.accent}40`, color: t.accentBright }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: t.accentBright }} />
              {c.hero.eyebrow}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 }}
              className="font-bold leading-[0.94] mx-auto max-w-4xl"
              style={{ fontSize: "clamp(3rem,9vw,6.5rem)", letterSpacing: "-0.05em", fontFamily: "var(--font-playfair), serif" }}>
              <span style={{ color: t.text }}>{c.hero.titleA}</span><br />
              <span style={gradText}>{c.hero.titleB}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.12 }}
              className="mt-7 text-base md:text-lg max-w-xl mx-auto leading-relaxed" style={{ color: t.muted }}>
              {c.hero.sub}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href="/auth"
                className="group inline-flex items-center gap-2.5 pl-2 pr-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: t.grad, boxShadow: `0 0 24px ${t.accent}66` }}>
                <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={14} />
                </span>
                {c.hero.ctaPrimary}
              </Link>
              <a href={APP_DOWNLOAD_URL || undefined}
                onClick={(e) => { if (!APP_DOWNLOAD_URL) e.preventDefault(); }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 hover:-translate-y-0.5"
                style={{ color: t.text, border: `1px solid ${t.border}`, background: `${t.accent}12` }}>
                <Download size={14} />
                {c.hero.ctaApp}
                {!APP_DOWNLOAD_URL && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{ background: `${t.accent}25`, color: t.accentBright }}>{c.hero.soon}</span>
                )}
              </a>
            </motion.div>
          </motion.div>

          <motion.div className="mt-20 md:mt-24" style={{ y: mockY }}>
            <HeroMock c={c} t={t} />
          </motion.div>
        </div>
      </section>

      <div className="h-px max-w-6xl mx-auto" style={{ background: `linear-gradient(to right, transparent, ${t.divider}, transparent)` }} />

      {/* ── FEATURES ──────────────────────────────────────────────────── */}
      <section id="xususiyyetler" style={{ background: t.sectionAlt, transition: "background 0.4s" }}>
        <div className="max-w-6xl mx-auto px-5 py-28 md:py-36">
          <motion.div {...fadeUp} className="grid md:grid-cols-2 gap-6 md:gap-14 items-end mb-16">
            <h2 className="font-bold"
              style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)", letterSpacing: "-0.04em", lineHeight: 1.06, fontFamily: "var(--font-playfair), serif", color: t.text }}>
              {c.features.heading}
            </h2>
            <p className="text-base md:text-lg" style={{ color: t.muted }}>{c.features.intro}</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5">
            {c.features.items.map((f, i) => (
              <motion.div key={f.n} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }} whileHover={{ y: -6 }}>
                <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] mb-4" style={{ color: t.accent }}>
                  <span className="w-4 h-px" style={{ background: t.accent }} />{f.n}
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: t.text }}>{f.title}</h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: t.muted }}>{f.desc}</p>
                <GlassCard t={t} className="h-56 overflow-hidden" style={{ background: dark ? f.tint : f.tintL, borderRadius: 20 }}>
                  {i === 0 && <IllustrationWeather dark={dark} />}
                  {i === 1 && <IllustrationForecast dark={dark} />}
                  {i === 2 && <IllustrationAI dark={dark} />}
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="h-px max-w-6xl mx-auto" style={{ background: `linear-gradient(to right, transparent, ${t.divider}, transparent)` }} />

      {/* ── PLATFORM ──────────────────────────────────────────────────── */}
      <section id="nece" className="relative overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-5 py-28 md:py-36">
          <motion.div {...fadeUp} className="max-w-3xl">
            <h2 className="font-bold"
              style={{ fontSize: "clamp(2rem,4.8vw,3.4rem)", letterSpacing: "-0.04em", lineHeight: 1.04, fontFamily: "var(--font-playfair), serif" }}>
              <span style={{ color: t.muted }}>{c.platform.titleA}</span>{" "}
              <span style={gradText}>{c.platform.titleB}</span>
            </h2>
            <p className="mt-5 text-base md:text-lg" style={{ color: t.muted }}>{c.platform.sub}</p>
          </motion.div>
          <div className="mt-10"><NetworkDiagram core={c.platform.core} nodes={c.platform.nodes} t={t} /></div>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {c.platform.items.map((it, i) => (
              <motion.div key={it.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }} whileHover={{ y: -5 }}>
                <GlassCard t={t} className="p-6">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                    style={{ background: `${t.accent}1a`, border: `1px solid ${t.accent}30` }}>
                    <it.icon size={20} style={{ color: t.accentBright }} strokeWidth={1.8} />
                  </div>
                  <h3 className="text-base font-bold mb-1.5" style={{ color: t.text }}>{it.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: t.muted }}>{it.desc}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── METRICS ───────────────────────────────────────────────────── */}
      <section className="px-5 py-16">
        <motion.div {...fadeUp} className="max-w-6xl mx-auto">
          <GlassCard t={t} className="p-10 md:p-14"
            style={{ background: t.metricsBg, borderRadius: 28, border: `1px solid ${t.metricsBorder}`, boxShadow: `0 0 80px ${t.accent}12` }}>
            <h2 className="text-center font-medium text-sm tracking-[0.12em] mb-12 uppercase" style={{ color: t.muted }}>{c.metrics.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {c.metrics.items.map((m) => (
                <div key={m.label} className="text-center">
                  <div className="font-bold" style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)", letterSpacing: "-0.04em", ...gradText }}>
                    <Counter to={m.num} decimals={m.decimals ?? 0} suffix={m.suffix} />
                  </div>
                  <div className="text-xs mt-2" style={{ color: t.muted }}>{m.label}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </section>

      {/* ── PRICING ───────────────────────────────────────────────────── */}
      <section id="qiymet" className="px-5 py-28 md:py-36" style={{ background: t.sectionAlt, transition: "background 0.4s" }}>
        <motion.div {...fadeUp} className="max-w-2xl mx-auto text-center mb-16">
          <p className="text-xs font-bold tracking-[0.22em] mb-5 uppercase" style={{ color: t.accent }}>{c.pricing.eyebrow}</p>
          <h2 className="font-bold"
            style={{ fontSize: "clamp(2rem,4.5vw,3.2rem)", letterSpacing: "-0.04em", lineHeight: 1.06, color: t.text, fontFamily: "var(--font-playfair), serif" }}>
            {c.pricing.title}
          </h2>
          <p className="mt-5 text-base" style={{ color: t.muted }}>{c.pricing.sub}</p>
        </motion.div>
        <motion.div {...fadeUp} className="max-w-3xl mx-auto">
          <GlassCard t={t} style={{ borderRadius: 24, overflow: "hidden", background: t.pricingBg }}>
            <div className="grid grid-cols-[1.5fr_1fr_1fr]">
              {/* ── Header row ── */}
              <div className="p-8 md:p-10" style={{ background: t.pricingBg }} />

              {/* Premium column header */}
              <div className="p-6 md:p-8 text-center relative" style={{ background: t.premiumBg }}>
                {/* Accent top line */}
                <div className="absolute top-0 inset-x-0 h-[2px] rounded-t-sm" style={{ background: t.grad }} />
                <div className="text-[10px] font-bold tracking-[0.22em] uppercase mb-3" style={{ color: t.accentBright }}>
                  {c.pricing.premium.name}
                </div>
                <div className="font-bold leading-none" style={{ fontSize: "clamp(1.8rem,3.5vw,2.6rem)", ...gradText }}>
                  {c.pricing.premium.price}
                </div>
                <div className="text-[11px] mt-2" style={{ color: t.muted }}>/ {c.pricing.premium.per}</div>
              </div>

              {/* Free column header */}
              <div className="p-6 md:p-8 text-center" style={{ background: `${t.accent}06` }}>
                <div className="text-[10px] font-bold tracking-[0.22em] uppercase mb-3" style={{ color: t.muted }}>
                  {c.pricing.free.name}
                </div>
                <div className="font-bold leading-none" style={{ fontSize: "clamp(1.8rem,3.5vw,2.6rem)", color: t.text }}>
                  {c.pricing.free.price}
                </div>
                <div className="text-[11px] mt-2" style={{ color: t.dimmed }}>/ {c.pricing.free.per}</div>
              </div>

              {/* ── Feature rows ── */}
              {c.pricing.rows.map((row, i) => (
                <FeatureRow key={row} label={row} premium={c.pricing.premium.has[i]} free={c.pricing.free.has[i]} t={t} />
              ))}

              {/* ── CTA row ── */}
              <div className="p-6 md:p-8" style={{ background: t.pricingBg, borderTop: `1px solid ${t.border}` }} />
              <div className="p-5 md:p-6 flex justify-center items-center" style={{ background: t.premiumBg, borderTop: `1px solid ${t.border}` }}>
                <Link href="/premium"
                  className="px-6 py-3 rounded-full text-sm font-bold text-white transition-all hover:-translate-y-0.5 active:scale-95"
                  style={{ background: t.grad, boxShadow: `0 4px 20px ${t.accent}44` }}>
                  {c.pricing.premium.cta}
                </Link>
              </div>
              <div className="p-5 md:p-6 flex justify-center items-center" style={{ background: `${t.accent}06`, borderTop: `1px solid ${t.border}` }}>
                <Link href="/auth"
                  className="px-5 py-3 rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5 active:scale-95"
                  style={{ color: t.text, border: `1px solid ${t.border}`, background: `${t.accent}0d` }}>
                  {c.pricing.free.cta}
                </Link>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </section>

      {/* ── CTA BAND ──────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-5 py-28 md:py-36">
          <motion.div {...fadeUp}>
            <GlassCard t={t} className="relative overflow-hidden text-center px-6 py-20 md:py-28"
              style={{ borderRadius: 32, background: t.ctaBg, border: `1px solid ${t.ctaBorder}`, boxShadow: `0 0 120px ${t.accent}18` }}>
              <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
                <div style={{ position: "absolute", width: 800, height: 600, left: "50%", top: "-30%", transform: "translateX(-50%)", background: `radial-gradient(circle, ${t.accent}1e 0%, transparent 65%)` }} />
              </div>
              <div className="relative">
                <h2 className="font-bold mx-auto max-w-3xl"
                  style={{ fontSize: "clamp(2.2rem,5.5vw,4rem)", letterSpacing: "-0.04em", lineHeight: 1.04, fontFamily: "var(--font-playfair), serif" }}>
                  <span style={{ color: t.text }}>{c.ctaBand.titleA}</span>{" "}
                  <span style={gradText}>{c.ctaBand.titleB}</span>
                </h2>
                <p className="mt-5 text-base max-w-lg mx-auto" style={{ color: t.muted }}>{c.ctaBand.sub}</p>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  <Link href="/auth"
                    className="group inline-flex items-center gap-2.5 pl-2 pr-6 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
                    style={{ background: t.grad, boxShadow: `0 0 24px ${t.accent}66` }}>
                    <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                      <ArrowUpRight size={14} />
                    </span>
                    {c.ctaBand.primary}
                  </Link>
                  <a href={APP_DOWNLOAD_URL || undefined}
                    onClick={(e) => { if (!APP_DOWNLOAD_URL) e.preventDefault(); }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200 hover:-translate-y-0.5"
                    style={{ color: t.text, border: `1px solid ${t.border}`, background: `${t.accent}12` }}>
                    <Download size={14} />
                    {c.ctaBand.app}
                    {!APP_DOWNLOAD_URL && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                        style={{ background: `${t.accent}25`, color: t.accentBright }}>{c.hero.soon}</span>
                    )}
                  </a>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────────── */}
      <footer className="max-w-6xl mx-auto px-5 pt-14 pb-10" style={{ borderTop: `1px solid ${t.footerBorder}` }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: t.grad, boxShadow: `0 0 12px ${t.accent}55` }}>
                <CloudSun size={16} className="text-white" />
              </span>
              <span className="text-lg font-bold" style={{ fontFamily: "var(--font-playfair), serif", color: t.text }}>HAVAİ</span>
            </div>
            <p className="text-sm max-w-xs" style={{ color: t.muted }}>{c.footer.tagline}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth"
              className="px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:-translate-y-0.5"
              style={{ color: t.text, border: `1px solid ${t.border}`, background: `${t.accent}0d` }}>
              {c.nav.signin}
            </Link>
            <a href={APP_DOWNLOAD_URL || undefined}
              onClick={(e) => { if (!APP_DOWNLOAD_URL) e.preventDefault(); }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all hover:-translate-y-0.5"
              style={{ color: t.text, border: `1px solid ${t.border}`, background: `${t.accent}0d` }}>
              <Download size={14} />
              {c.nav.getApp}
              {!APP_DOWNLOAD_URL && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: `${t.accent}25`, color: t.accentBright }}>{c.hero.soon}</span>
              )}
            </a>
          </div>
        </div>
        <div className="mt-10 pt-6 text-xs flex flex-col sm:flex-row justify-between gap-2"
          style={{ color: t.dimmed, borderTop: `1px solid ${t.footerBorder}` }}>
          <span>© {new Date().getFullYear()} HAVAİ. {c.footer.rights}</span>
          <span>OpenWeatherMap · OpenAI</span>
        </div>
      </footer>
    </div>
  );
}
