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

export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("saved_cities")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json([]);
  return NextResponse.json(data ?? []);
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { city_name, country, lat, lon } = body;
  if (!city_name) return NextResponse.json({ error: "city_name required" }, { status: 400 });

  const { error } = await supabaseAdmin
    .from("saved_cities")
    .upsert(
      { user_id: user.id, city_name, country: country ?? null, lat: lat ?? null, lon: lon ?? null },
      { onConflict: "user_id,city_name", ignoreDuplicates: true }
    );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const city_name = searchParams.get("name");
  if (!city_name) return NextResponse.json({ error: "name required" }, { status: 400 });

  const { error } = await supabaseAdmin
    .from("saved_cities")
    .delete()
    .eq("user_id", user.id)
    .eq("city_name", city_name);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
