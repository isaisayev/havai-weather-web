@AGENTS.md

# WeatherMind — Claude Code Təlimatları

---

## 1. OBSIDIAN İNTEQRASİYA QAYDАЛАРИ

Bu layihənin bütün konteksti, planları və qeydləri Obsidian vault-dadır:

**Vault adı:** WeatherMind-Docs  
**Vault yolu:** `C:\Users\user\Downloads\HAVA ASİSTANTI beyin\WeatherMind-Docs\`

### Hər sessiyada etməli olduğun şeylər

**Başlanğıcda:**
1. Vault-dan əsas sənədləri oxu:
   - `layihe/arxitektura.md` — layihənin tam texniki xülasəsi
   - `layihe/texniki-stack.md` — texnologiya stack-i
   - `kodlar/auth.md` — auth sistemi
   - `qeydler/gunluk.md` — son sessiya qeydləri

**Hər kod dəyişikliyindən sonra:**
- Müvafiq vault faylını yenilə (`kodlar/`, `layihe/` qovluqlarından birini)

**Sessiya bitdikdə:**
- `qeydler/gunluk.md`-ə bu sessiyada edilənləri yaz

---

## 2. LAYİHƏ STRUKTURU

```
weathermind/
├── app/                        # Next.js App Router səhifələri
│   ├── layout.tsx              # Root layout (AppProvider, WeatherBackground, Navbar)
│   ├── page.tsx                # Ana səhifə — cari hava, BentoGrid, şəhər axtarışı
│   ├── globals.css             # Global stillər, custom utility classlar
│   ├── ai-chat/page.tsx        # AI söhbəti (Premium) — rol seçimi, GPT stream
│   ├── ai-meslehet/page.tsx    # AI hava məsləhəti (Premium) — geyim, plan, xəbərdarlıq
│   ├── auth/page.tsx           # Giriş/Qeydiyyat — Supabase Auth, Google OAuth
│   ├── premium/page.tsx        # Premium abunəlik — Stripe Checkout
│   ├── profil/page.tsx         # İstifadəçi profili — saxlanılmış şəhərlər, hesab
│   ├── proqnoz/page.tsx        # 7 günlük proqnoz + saatlıq qrafik
│   ├── sso-callback/page.tsx   # Google OAuth callback — Supabase PKCE
│   └── api/
│       ├── weather/route.ts    # GET: hava məlumatı (OpenWeatherMap)
│       ├── geocode/route.ts    # GET: şəhər adından koordinat
│       ├── advice/route.ts     # POST: AI hava məsləhəti (OpenAI)
│       ├── chat/route.ts       # POST: AI söhbəti (OpenAI, streaming)
│       ├── cities/route.ts     # GET/POST/DELETE: saxlanılmış şəhərlər (Supabase)
│       ├── stripe/
│       │   ├── checkout/route.ts # POST: Stripe Checkout session yaradır
│       │   └── webhook/route.ts  # POST: Stripe webhook → is_premium yenilə
│       └── user/
│           ├── premium/route.ts  # GET/POST: premium status (Supabase Admin)
│           └── sync/route.ts     # POST: istifadəçini Supabase-ə sinxronlaşdır
│
├── components/
│   ├── Navbar.tsx              # Floating island naviqasiya + mobil drawer
│   ├── WeatherBackground.tsx   # Pathname-ə görə dinamik fon (video/şəkil/aurora)
│   ├── AuroraBackground.tsx    # Aurora animasiya effekti (auth, digər səhifələr)
│   ├── WeatherIcon.tsx         # Hava vəziyyəti SVG ikonları
│   ├── InstallPrompt.tsx       # PWA quraşdırma promptu
│   ├── SwRegister.tsx          # Service Worker qeydiyyatı
│   └── ui/                     # shadcn/ui komponentləri
│       ├── liquid-glass-card.tsx
│       ├── bento-grid.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── badge.tsx
│       ├── input.tsx
│       ├── tabs.tsx
│       ├── scroll-area.tsx
│       ├── skeleton.tsx
│       ├── separator.tsx
│       └── alert.tsx
│
├── lib/
│   ├── context.tsx             # Qlobal state: auth, hava, şəhər, dil, savedCities
│   ├── supabase.ts             # Supabase anon client (client-side)
│   ├── supabase-admin.ts       # Supabase admin client (server-side, service role)
│   ├── translations.ts         # AZ/EN i18n — t["az"] / t["en"]
│   ├── mockData.ts             # Mock hava məlumatı, popular şəhərlər, AI types
│   ├── api-guard.ts            # checkOrigin() — API origin yoxlaması (CSRF qoruması)
│   ├── rate-limit.ts           # rateLimit() — in-memory rate limiter
│   └── utils.ts                # cn() — Tailwind class birləşdirici
│
├── public/
│   ├── manifest.json           # PWA manifesti
│   ├── sw.js                   # Service Worker
│   ├── icons/icon.svg          # App ikonu
│   └── backgrounds/            # Hava fonları (JPG + MP4)
│
├── supabase/
│   └── schema.sql              # DB sxemi — Supabase Dashboard-da run edilməlidir
│
├── proxy.ts                    # Next.js 16 proxy (əvvəlki middleware.ts)
├── next.config.ts              # Next.js konfiqurasiya
└── package.json                # Asılılıqlar
```

### Səhifə Routeları

| URL | Fayl | Məzmun | Auth |
|-----|------|--------|------|
| `/` | `app/page.tsx` | Ana səhifə, cari hava, BentoGrid | Hamı |
| `/proqnoz` | `app/proqnoz/page.tsx` | 7 günlük + saatlıq proqnoz | Hamı |
| `/ai-meslehet` | `app/ai-meslehet/page.tsx` | AI hava məsləhəti | Premium |
| `/ai-chat` | `app/ai-chat/page.tsx` | AI ilə söhbət, rol seçimi | Premium |
| `/auth` | `app/auth/page.tsx` | Giriş / Qeydiyyat | Qonaq |
| `/premium` | `app/premium/page.tsx` | Premium abunəlik | Free |
| `/profil` | `app/profil/page.tsx` | Profil, saved cities | Giriş |
| `/sso-callback` | `app/sso-callback/page.tsx` | Google OAuth callback | — |

---

## 3. TECH STACK

### Production Asılılıqları
```json
{
  "next": "16.2.6",
  "react": "19.2.4",
  "react-dom": "19.2.4",
  "@supabase/supabase-js": "^2.105.4",
  "openai": "^6.37.0",
  "framer-motion": "^12.38.0",
  "lucide-react": "^1.14.0",
  "tailwind-merge": "^3.6.0",
  "clsx": "^2.1.1",
  "class-variance-authority": "^0.7.1",
  "@base-ui/react": "^1.4.1",
  "stripe": "^22.1.1",
  "shadcn": "^4.7.0",
  "tw-animate-css": "^1.4.0"
}
```

### Dev Asılılıqları
```json
{
  "typescript": "^5",
  "tailwindcss": "^4",
  "@tailwindcss/postcss": "^4",
  "eslint": "^9",
  "eslint-config-next": "16.2.6"
}
```

### Mühit Dəyişənləri (`.env.local`)
```
# AI
OPENAI_API_KEY
FAL_KEY                            # passiv — yalnız scripts/generate-backgrounds.mjs

# Hava API
OPENWEATHER_API_KEY

# Supabase
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY

# Stripe (Premium ödəniş)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET              # webhook imza yoxlaması
NEXT_PUBLIC_APP_URL                # checkout success/cancel redirect (opsional)
```

> Clerk dəyişənləri (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) tamamilə silindi.

### Arxitektura Qeydləri
- **Next.js 16** — `middleware.ts` deyil, `proxy.ts` istifadə et (breaking change)
- **TailwindCSS v4** — `tailwind.config.js` yoxdur, `@import "tailwindcss"` istifadə edilir
- **Auth** — Supabase Auth (Clerk tamamilə silindi, 2026-05-14)
- **API auth** — `Authorization: Bearer <supabase_session_token>` header ilə
- **Stripe** — Premium üçün real Checkout (`api/stripe/checkout`); webhook (`api/stripe/webhook`) `is_premium`-i yeniləyir
- **API qoruması** — `lib/api-guard.ts` (origin yoxlaması) + `lib/rate-limit.ts` (rate limit)

---

## 4. CARİ VƏZİYYƏT

### İşləyən Xüsusiyyətlər ✅
- Ana səhifə hava məlumatı (OpenWeatherMap API)
- Şəhər axtarışı + geocode
- 7 günlük / saatlıq proqnoz
- Geolocation (brauzer)
- Supabase Auth — email/şifrə + Google OAuth giriş/qeydiyyat
- Auth UI — tab switcher, şifrə güclülük bar, confirm password
- Navbar — floating island, mobil drawer, avatar dropdown
- Dil dəstəyi (AZ/EN)
- Saxlanılmış şəhərlər (Supabase DB)
- PWA — manifest, service worker, install prompt
- Dinamik fon — hava vəziyyətinə görə video/şəkil
- Premium ödəniş — real Stripe Checkout (test rejimi) + webhook ilə `is_premium` aktivləşməsi
- AI məsləhət səhifəsi — real OpenAI GPT-4o-mini (auth + rate limit + sanitizasiya)
- AI chat səhifəsi — real OpenAI GPT stream (auth + rate limit)
- Profil səhifəsi

### Tamamlanmamış / Demo Olan Xüsusiyyətlər ⚠️
- **Premium ödəniş** — Stripe Checkout işləyir, amma test açarları (`pk_test`/`sk_test`) ilə; production üçün live açarlar + `STRIPE_WEBHOOK_SECRET` lazımdır
- **`FAL_KEY`** — background generation üçün (`scripts/generate-backgrounds.mjs`), aktiv deyil

### Məlum Problemlər 🐛
- `supabase/schema.sql` Supabase Dashboard-da run edilməyib (mövcud DB-dəki sxem köhnə ola bilər)
- `STRIPE_WEBHOOK_SECRET` təyin edilməsə webhook 500 qaytarır (lokal test üçün `stripe listen` lazımdır)

---

## 5. KOMPONENTLƏr

| Komponent | Fayl | Məqsəd |
|-----------|------|--------|
| `Navbar` | `components/Navbar.tsx` | Floating naviqasiya, mobil drawer, user avatar |
| `WeatherBackground` | `components/WeatherBackground.tsx` | Dinamik fon — video/şəkil/aurora |
| `AuroraBackground` | `components/AuroraBackground.tsx` | Aurora CSS animasiyası |
| `WeatherIcon` | `components/WeatherIcon.tsx` | Hava vəziyyəti SVG ikonları |
| `InstallPrompt` | `components/InstallPrompt.tsx` | PWA "Əlavə et" promptu |
| `SwRegister` | `components/SwRegister.tsx` | Service Worker qeydiyyatı |
| `LiquidGlassCard` | `components/ui/liquid-glass-card.tsx` | Glass morphism kart |
| `BentoGrid` | `components/ui/bento-grid.tsx` | Ana səhifə grid layout |
| `Button` | `components/ui/button.tsx` | shadcn düymə |
| `Card` | `components/ui/card.tsx` | shadcn kart |
| `Badge` | `components/ui/badge.tsx` | shadcn badge |
| `Input` | `components/ui/input.tsx` | shadcn input |
| `Tabs` | `components/ui/tabs.tsx` | shadcn tablar |
| `ScrollArea` | `components/ui/scroll-area.tsx` | shadcn scroll area |
| `Skeleton` | `components/ui/skeleton.tsx` | Loading skeleton |
| `Separator` | `components/ui/separator.tsx` | Xətt ayırıcı |
| `Alert` | `components/ui/alert.tsx` | Xəbərdarlıq komponenti |

---

## 6. SESSİYA QAYDАЛАРИ

**Başlanğıcda:**
1. Vault-dan oxu: `layihe/arxitektura.md`, `qeydler/gunluk.md`
2. Bu CLAUDE.md-i oxu
3. Cari kod vəziyyəti ilə vault-un uyğunluğunu yoxla

**Kod dəyişikliyi zamanı:**
- Auth dəyişikliyi → `kodlar/auth.md` yenilə
- Komponent dəyişikliyi → `kodlar/components.md` yenilə
- API dəyişikliyi → `kodlar/api-routes.md` yenilə
- Navbar dəyişikliyi → `kodlar/navbar.md` yenilə

**Sessiya bitdikdə:**
- `qeydler/gunluk.md`-ə yaz: tarix, edilənlər, növbəti addımlar

---

## VERİLƏNLƏR BAZASI SXEMİ

```sql
-- Supabase Dashboard → SQL Editor-da run et
users (
  id UUID PRIMARY KEY → auth.users(id) ON DELETE CASCADE,
  email TEXT, name TEXT, username TEXT,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
)

saved_cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID → auth.users(id) ON DELETE CASCADE,
  city_name TEXT, country TEXT, lat FLOAT, lon FLOAT,
  created_at TIMESTAMPTZ,
  UNIQUE(user_id, city_name)
)
-- RLS aktiv: auth.uid() = id / user_id
```

---

## KRİTİK QEYDLƏR

1. **Next.js 16 proxy** — `proxy.ts`-dəki funksiya `proxy` adlanmalıdır (`middleware` deyil)
2. **TailwindCSS v4** — `tailwind.config.js` yaratma, artıqdır
3. **Supabase RLS** — anon client ilə yazma üçün RLS policy olmalıdır
4. **API routes auth** — `supabaseAdmin.auth.getUser(token)` ilə yoxla, Clerk yoxdur
5. **`reactStrictMode: false`** — dev-də double effect problemi üçün

