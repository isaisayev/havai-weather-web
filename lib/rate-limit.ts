import { supabaseAdmin } from "./supabase-admin";

/* ──────────────────────────────────────────────────────────────────────
   Rate limiting

   Vercel serverless-də hər funksiya çağırışı AYRI lambda-da işləyə bilər,
   ona görə sadə in-memory Map etibarlı deyil (yaddaş paylaşılmır).

   Həll: Supabase `rate_limits` cədvəli ilə davamlı (persistent) limit.
   - Cədvəl yoxdursa və ya DB xətası olarsa → fail-open (sorğuya icazə ver),
     beləliklə endpoint heç vaxt sınmaz.
   - In-memory Map isti lambda daxilində əlavə qoruma kimi saxlanılır.

   Cədvəl üçün SQL (supabase/schema.sql-də də var):
     create table if not exists rate_limits (
       key text primary key,
       count int not null default 0,
       reset_at timestamptz not null
     );
     alter table rate_limits enable row level security;
   ────────────────────────────────────────────────────────────────────── */

const memory = new Map<string, { count: number; reset: number }>();

/** İsti lambda daxilində sürətli in-memory yoxlama (köməkçi qat). */
function memoryCheck(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.reset < now) {
    memory.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

/** Köhnə sinxron API — geriyə uyğunluq üçün saxlanılır. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  return memoryCheck(key, limit, windowMs);
}

/**
 * Serverless-uyğun davamlı rate limit.
 * `true` → icazə var, `false` → limit aşıldı.
 * DB əlçatan deyilsə fail-open (true) qaytarır.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  // 1) İsti lambda daxilində dərhal blok (ucuz)
  if (!memoryCheck(key, limit, windowMs)) return false;

  // 2) Davamlı yoxlama (Supabase)
  try {
    const now = Date.now();
    const { data, error } = await supabaseAdmin
      .from("rate_limits")
      .select("count, reset_at")
      .eq("key", key)
      .maybeSingle();

    // Cədvəl yoxdur və ya başqa DB xətası → fail-open
    if (error) return true;

    const resetAt = data?.reset_at ? new Date(data.reset_at).getTime() : 0;

    if (!data || resetAt < now) {
      // Yeni pəncərə başlat
      await supabaseAdmin
        .from("rate_limits")
        .upsert({ key, count: 1, reset_at: new Date(now + windowMs).toISOString() });
      return true;
    }

    if (data.count >= limit) return false;

    await supabaseAdmin
      .from("rate_limits")
      .update({ count: data.count + 1 })
      .eq("key", key);
    return true;
  } catch {
    return true; // şəbəkə/DB xətası — sorğunu blok etmə
  }
}
