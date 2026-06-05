import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

async function getUserFromRequest(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { billing, returnUrl } = await req.json();
  const origin = process.env.NEXT_PUBLIC_APP_URL || req.headers.get("origin") || "http://localhost:3000";

  const isYearly = billing === "yearly";

  // Mobil app deep link-i varsa, ödənişdən sonra app-ə qaytaran körpü səhifəyə yönlət
  const appReturn = typeof returnUrl === "string" && returnUrl.length > 3 && returnUrl.length < 400
    ? returnUrl : null;
  const successUrl = appReturn
    ? `${origin}/app-return?status=success&to=${encodeURIComponent(appReturn)}`
    : `${origin}/premium?success=true&session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = appReturn
    ? `${origin}/app-return?status=cancel&to=${encodeURIComponent(appReturn)}`
    : `${origin}/premium`;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "HAVAİ Premium",
            description: isYearly ? "İllik abunəlik" : "Aylıq abunəlik",
          },
          unit_amount: isYearly ? 1999 : 299,
        },
        quantity: 1,
      },
    ],
    metadata: {
      user_id: user.id,
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  return NextResponse.json({ url: session.url });
}
