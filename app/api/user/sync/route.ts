import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Syncs the current Supabase user into the public users table
export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const token = authHeader.slice(7);

  const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
  if (authErr || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const email    = user.email ?? "";
  const name     = user.user_metadata?.full_name ?? user.user_metadata?.name ?? "";
  const username = user.user_metadata?.username ?? "";

  const { error } = await supabaseAdmin
    .from("users")
    .upsert({ id: user.id, email, name, username }, { onConflict: "id" });

  if (error) {
    console.error("Supabase sync error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
