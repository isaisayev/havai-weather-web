import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

async function getUserFromRequest(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

// İstifadəçi YALNIZ öz premium-unu LƏĞV edə bilər (false). True-ya keçid yalnız Stripe webhook ilə.
export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabaseAdmin
    .from("users")
    .update({ is_premium: false })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json({ error: "Could not cancel" }, { status: 500 });
  }

  return NextResponse.json({ isPremium: false });
}
