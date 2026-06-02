import { NextRequest, NextResponse } from "next/server";

export function checkOrigin(req: NextRequest): NextResponse | null {
  const origin = req.headers.get("origin") ?? "";
  const host   = req.headers.get("host")   ?? "";

  // Origin header göndərilməyibsə — icazə ver (brauzer same-origin GET, server-side fetch)
  if (!origin) return null;

  // localhost-a həmişə icazə ver (dev)
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return null;

  // Eyni host-dan gələn sorğulara icazə ver
  try {
    if (new URL(origin).host === host) return null;
  } catch {}

  // NEXT_PUBLIC_APP_URL təyin edilibsə — onu yoxla
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  if (appUrl && origin.startsWith(appUrl)) return null;

  // Fərqli origin-dən gəlir — rədd et
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
