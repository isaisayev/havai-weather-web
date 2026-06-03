import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
  if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabaseAdmin
    .from("notification_preferences")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return NextResponse.json(data ?? null);
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
  if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const prefs = {
    user_id: user.id,
    push_enabled:      body.push_enabled      ?? true,
    morning_forecast:  body.morning_forecast  ?? true,
    morning_time:      body.morning_time       ?? "08:00",
    rain_alert:        body.rain_alert         ?? true,
    storm_alert:       body.storm_alert        ?? true,
    extreme_temp:      body.extreme_temp       ?? true,
    uv_alert:          body.uv_alert           ?? false,
    air_quality:       body.air_quality        ?? false,
    weekly_summary:    body.weekly_summary     ?? false,
  };

  const { error } = await supabaseAdmin
    .from("notification_preferences")
    .upsert(prefs, { onConflict: "user_id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
