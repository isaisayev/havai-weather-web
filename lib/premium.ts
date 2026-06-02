import { supabaseAdmin } from "./supabase-admin";

/**
 * İstifadəçinin premium statusunu DB-dən (authoritative) oxuyur.
 * Server-tərəfi yeganə həqiqət mənbəyidir — UI/localStorage keşinə güvənmir.
 */
export async function isUserPremium(userId: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("is_premium")
    .eq("id", userId)
    .single();
  if (error) return false;
  return !!data?.is_premium;
}
