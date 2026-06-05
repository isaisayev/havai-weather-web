"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/lib/context";
import { supabase } from "@/lib/supabase";
import { HAVAIPricingSection, type HAVAIPlan } from "@/components/ui/pricing";
import { Crown, Sparkles, Star, Loader2, Lock, Check } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { LiquidGlassCard } from "@/components/ui/liquid-glass-card";

// ── Success poller (Stripe redirect) ─────────────────────────────────────────

function SuccessHandler({ setIsPremium }: { setIsPremium: (v: boolean) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    if (searchParams.get("success") !== "true") return;
    async function poll() {
      for (let i = 0; i < 12; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) continue;
        const res = await fetch("/api/user/premium", {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const data = await res.json();
        if (data.isPremium) { setIsPremium(true); return; }
      }
    }
    poll();
  }, [searchParams, setIsPremium]);
  return null;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PremiumPage() {
  const { lang, isPremium, setIsPremium, authState } = useApp();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function getToken(): Promise<string | null> {
    let { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) {
      const { data } = await supabase.auth.refreshSession();
      session = data.session;
    }
    return session?.access_token ?? null;
  }

  async function handleCheckout(billing: "monthly" | "yearly") {
    if (authState === "guest") { router.push("/auth"); return; }
    setLoading(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) { router.push("/auth"); return; }
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ billing }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(lang === "az" ? "Ödəniş səhifəsi açıla bilmədi." : "Could not open payment page.");
      }
    } catch {
      setError(lang === "az" ? "Xəta baş verdi. İnternet bağlantınızı yoxlayın." : "An error occurred.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    setCancelling(true);
    try {
      const token = await getToken();
      if (!token) { router.push("/auth"); return; }
      const res = await fetch("/api/user/cancel-premium", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setIsPremium(false);
    } catch {
      // sükutla keç
    } finally {
      setCancelling(false);
    }
  }

  // ── Plans ────────────────────────────────────────────────────────────────

  const isAz = lang === "az";

  const FREE_FEATURES = isAz
    ? [
        "Cari hava məlumatı",
        "3 günlük proqnoz",
        "Saatlıq proqnoz",
        "Şəhər axtarışı + geolocation",
        "Yağış radari (xəritə)",
      ]
    : [
        "Current weather data",
        "3-day forecast",
        "Hourly forecast",
        "City search + geolocation",
        "Rain radar (map)",
      ];

  const LOCKED_FEATURES = isAz
    ? [
        "7 günlük proqnoz",
        "AI geyim tövsiyəsi",
        "AI günlük plan",
        "Gəzinti marşrutu",
        "AI çat (4 rol)",
      ]
    : [
        "7-day forecast",
        "AI clothing advice",
        "AI daily plan",
        "Walking route",
        "AI chat (4 modes)",
      ];

  // Mobil app Premium funksiyaları ilə eyniləşdirilib (UV/Hava keyfiyyəti + Reklamsız daxil)
  const PREM_FEATURES = isAz
    ? [
        "Pulsuz plandakı hər şey",
        "7 günlük proqnoz",
        "AI hava məsləhəti",
        "AI çat (4 rol)",
        "UV & Hava keyfiyyəti (AQI/polen)",
        "Hava xəbərdarlıqları",
        "Gəzinti marşrutu (Xəritə)",
        "Limitsiz saxlanılan şəhər",
        "Reklamsız təcrübə",
        "Prioritet dəstək",
      ]
    : [
        "Everything in Free",
        "7-day forecast",
        "AI weather advice",
        "AI chat (4 modes)",
        "UV & Air Quality (AQI/pollen)",
        "Weather warnings",
        "Walking route (Maps)",
        "Unlimited saved cities",
        "Ad-free experience",
        "Priority support",
      ];

  // $2.99/ay · İllik $19.99/il ($1.67/ay) — 44% endirim
  const plans: HAVAIPlan[] = [
    {
      id: "free",
      name: isAz ? "Pulsuz" : "Free",
      price: 0,
      yearlyPrice: 0,
      period: isAz ? "ay" : "month",
      features: FREE_FEATURES,
      lockedFeatures: LOCKED_FEATURES,
      description: isAz ? "Əsas hava məlumatı" : "Basic weather data",
      buttonText: isAz ? "Mövcud plan" : "Current plan",
    },
    {
      id: "premium",
      name: "Premium",
      price: 2.99,
      yearlyPrice: 1.67,   // $19.99/il → 44% endirim
      period: isAz ? "ay" : "month",
      features: PREM_FEATURES,
      description: isAz ? "AI ilə gücləndirilmiş proqnoz" : "AI-powered weather forecast",
      buttonText: isAz ? "Premium-a keç" : "Get Premium",
      isPopular: true,
      onAction: handleCheckout,
      loading,
    },
  ];

  // ── Premium active view ────────────────────────────────────────────────────

  if (isPremium) {
    return (
      <>
        <Suspense fallback={null}>
          <SuccessHandler setIsPremium={setIsPremium} />
        </Suspense>
        <div className="space-y-5">
          {/* Active banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-4 px-5 py-4 rounded-2xl"
            style={{
              background: "linear-gradient(135deg, rgba(251,191,36,0.14) 0%, rgba(249,115,22,0.07) 100%)",
              border: "1px solid rgba(251,191,36,0.22)",
              boxShadow: "0 0 40px rgba(251,191,36,0.08)",
            }}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "rgba(251,191,36,0.18)", border: "1px solid rgba(251,191,36,0.28)" }}
            >
              <Star size={18} className="text-amber-400" fill="currentColor" />
            </div>
            <div>
              <p className="text-amber-200 text-sm font-bold">
                {lang === "az" ? "Premium aktivdir" : "Premium is active"}
              </p>
              <p className="text-amber-300/50 text-xs mt-0.5">
                {lang === "az" ? "Bütün funksiyalar açıqdır" : "All features unlocked"}
              </p>
            </div>
            <Sparkles size={16} className="text-amber-400/50 ml-auto shrink-0" strokeWidth={1.8} />
          </motion.div>

          {/* Active features */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
          >
            <LiquidGlassCard glow="amber" className="border-amber-500/18">
              <div
                className="absolute inset-0 pointer-events-none rounded-[inherit]"
                style={{ background: "linear-gradient(135deg, rgba(251,191,36,0.06) 0%, transparent 60%)" }}
              />
              <div className="p-5 relative">
                <p className="text-[9px] text-amber-400/50 font-bold uppercase tracking-[0.15em] mb-4">
                  {lang === "az" ? "Aktiv Funksiyalar" : "Active Features"}
                </p>
                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  {PREM_FEATURES.map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-amber-500/14 flex items-center justify-center shrink-0">
                        <Check size={10} className="text-amber-400" strokeWidth={2.5} />
                      </div>
                      <span className="text-white/62 text-xs">{f}</span>
                    </div>
                  ))}
                </div>
                <Separator className="bg-white/[0.055] mb-4" />
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="w-full py-2.5 rounded-xl text-center bg-white/[0.04] text-white/20 text-xs border border-white/[0.06] hover:bg-white/[0.07] hover:text-white/38 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {cancelling && <Loader2 size={12} className="animate-spin" />}
                  <Lock size={10} />
                  {lang === "az" ? "Abunəliyi ləğv et" : "Cancel subscription"}
                </button>
              </div>
            </LiquidGlassCard>
          </motion.div>
        </div>
      </>
    );
  }

  // ── Upsell view (non-premium) ─────────────────────────────────────────────

  return (
    <>
      <Suspense fallback={null}>
        <SuccessHandler setIsPremium={setIsPremium} />
      </Suspense>

      <div className="space-y-2">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center pt-2 pb-2"
        >
          <motion.div
            animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.04, 1.04, 1] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
            className="inline-flex w-14 h-14 rounded-2xl items-center justify-center mb-3"
            style={{
              background: "linear-gradient(135deg, rgba(251,191,36,0.22) 0%, rgba(249,115,22,0.12) 100%)",
              border: "1px solid rgba(251,191,36,0.30)",
              boxShadow: "0 8px 32px rgba(251,191,36,0.14)",
            }}
          >
            <Crown size={26} className="text-amber-400" strokeWidth={1.6} />
          </motion.div>
          <h1 className="text-xl font-bold text-white/90 tracking-tight">
            {lang === "az" ? "HAVAİ Premium" : "HAVAİ Premium"}
          </h1>
          <p className="text-white/38 text-sm mt-1.5 max-w-xs mx-auto leading-relaxed">
            {lang === "az"
              ? "AI gücü ilə tam hava təcrübəsi"
              : "Complete weather experience powered by AI"}
          </p>
        </motion.div>

        {/* Error */}
        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-xs text-red-400/80"
          >
            ⚠ {error}
          </motion.p>
        )}

        {/* Pricing component */}
        <HAVAIPricingSection
          plans={plans}
          title={isAz ? "Planınızı seçin" : "Choose your plan"}
          description={
            isAz
              ? "İllik planda $19.99/il — aylıq $1.67. İstənilən vaxt ləğv edə bilərsiniz."
              : "Annual plan: $19.99/year — just $1.67/month. Cancel anytime."
          }
          monthlyLabel={isAz ? "Aylıq" : "Monthly"}
          yearlyLabel={isAz ? "İllik  (-44%)" : "Yearly  (-44%)"}
          saveBadge="-44%"
        />
      </div>
    </>
  );
}
