# HAVAİ

AI dəstəkli fərdi hava proqnozu tətbiqi. Real vaxt hava məlumatı, saatlıq/həftəlik proqnoz, AI geyim məsləhəti və söhbət funksiyası.

## Stack

- **Framework**: Next.js 16.2.6 (App Router) + React 19 + TypeScript
- **Stil**: TailwindCSS v4 + shadcn/ui + Framer Motion
- **Auth**: Supabase Auth (email/şifrə + Google OAuth)
- **DB**: Supabase PostgreSQL (RLS ilə)
- **AI**: OpenAI GPT-4o-mini
- **Hava**: OpenWeatherMap API
- **PWA**: Service Worker + manifest

## Başlamaq

```bash
npm install
npm run dev
```

Tətbiq `http://localhost:3000` ünvanında açılır.

## Mühit dəyişənləri

`.env.local` faylı yaradıb aşağıdakıları daxil et:

```env
OPENAI_API_KEY=
OPENWEATHER_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## Səhifələr

| Route | Məzmun |
|-------|--------|
| `/` | Ana səhifə — cari hava, şəhər axtarışı |
| `/proqnoz` | Saatlıq qrafik + 7 günlük proqnoz |
| `/ai-meslehet` | AI geyim və gün planı məsləhəti (Premium) |
| `/ai-chat` | AI söhbəti — 4 rol (Premium) |
| `/auth` | Giriş / Qeydiyyat |
| `/premium` | Premium abunəlik |
| `/profil` | Profil, saxlanılmış şəhərlər |

## Build

```bash
npm run build
npm start
```
