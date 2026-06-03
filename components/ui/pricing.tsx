"use client";

import { motion, useSpring } from "framer-motion";
import React, { useState, useRef, useEffect, createContext, useContext } from "react";
import confetti from "canvas-confetti";
import NumberFlow from "@number-flow/react";
import { Check, X, Crown, Lock, Zap, Star } from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

export interface HAVAIPlan {
  id: string;
  name: string;
  price: number;
  yearlyPrice: number;
  period: string;
  features: string[];
  lockedFeatures?: string[];
  description: string;
  buttonText: string;
  isPopular?: boolean;
  isComingSoon?: boolean;
  onAction?: (billing: "monthly" | "yearly") => void;
  loading?: boolean;
}

export interface HAVAIPricingSectionProps {
  plans: HAVAIPlan[];
  title?: string;
  description?: string;
  monthlyLabel?: string;
  yearlyLabel?: string;
  saveBadge?: string;
}

// ── Context ──────────────────────────────────────────────────────────────────

const PricingCtx = createContext<{
  billing: "monthly" | "yearly";
  setBilling: (v: "monthly" | "yearly") => void;
}>({ billing: "monthly", setBilling: () => {} });

// ── Stars ────────────────────────────────────────────────────────────────────

const STAR_PALETTES = [
  "75,142,239",   // accent blue
  "251,191,36",   // amber
  "129,140,248",  // indigo
  "34,211,238",   // cyan
];

function Starlet({
  mousePos,
  containerRef,
}: {
  mousePos: { x: number | null; y: number | null };
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [pos] = useState(() => ({
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: 1 + Math.random() * 1.8,
    palette: STAR_PALETTES[Math.floor(Math.random() * STAR_PALETTES.length)],
    alpha: 0.35 + Math.random() * 0.55,
    duration: 2 + Math.random() * 3,
    delay: Math.random() * 5,
  }));

  const cfg = { stiffness: 90, damping: 16, mass: 0.12 };
  const sx = useSpring(0, cfg);
  const sy = useSpring(0, cfg);

  useEffect(() => {
    if (!containerRef.current || mousePos.x === null || mousePos.y === null) {
      sx.set(0); sy.set(0); return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    const starX = rect.left + (parseFloat(pos.left) / 100) * rect.width;
    const starY = rect.top + (parseFloat(pos.top) / 100) * rect.height;
    const dx = mousePos.x - starX;
    const dy = mousePos.y - starY;
    const dist = Math.hypot(dx, dy);
    const radius = 550;
    if (dist < radius) {
      const force = (1 - dist / radius) * 0.45;
      sx.set(dx * force);
      sy.set(dy * force);
    } else {
      sx.set(0); sy.set(0);
    }
  }, [mousePos, pos, containerRef, sx, sy]);

  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        top: pos.top,
        left: pos.left,
        width: pos.size,
        height: pos.size,
        background: `rgba(${pos.palette},${pos.alpha})`,
        x: sx,
        y: sy,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 0] }}
      transition={{ duration: pos.duration, repeat: Infinity, delay: pos.delay }}
    />
  );
}

function Starfield({
  mousePos,
  containerRef,
}: {
  mousePos: { x: number | null; y: number | null };
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 130 }).map((_, i) => (
        <Starlet key={i} mousePos={mousePos} containerRef={containerRef} />
      ))}
    </div>
  );
}

// ── Toggle ───────────────────────────────────────────────────────────────────

function BillingToggle({
  monthlyLabel,
  yearlyLabel,
  saveBadge,
}: {
  monthlyLabel: string;
  yearlyLabel: string;
  saveBadge: string;
}) {
  const { billing, setBilling } = useContext(PricingCtx);
  const monthRef = useRef<HTMLButtonElement>(null);
  const yearRef = useRef<HTMLButtonElement>(null);
  const [pill, setPill] = useState<{ width: number; x: number }>({ width: 0, x: 0 });

  useEffect(() => {
    const ref = billing === "monthly" ? monthRef : yearRef;
    if (ref.current) {
      setPill({ width: ref.current.offsetWidth, x: ref.current.offsetLeft });
    }
  }, [billing]);

  function handleYear() {
    if (billing === "yearly") return;
    setBilling("yearly");
    const rect = yearRef.current?.getBoundingClientRect();
    if (!rect) return;
    confetti({
      particleCount: 70,
      spread: 70,
      origin: {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      },
      colors: ["#f59e0b", "#fbbf24", "#4b8eef", "#818cf8"],
      ticks: 280,
      gravity: 1.1,
      decay: 0.93,
      startVelocity: 28,
    });
  }

  return (
    <div className="flex justify-center">
      <div
        className="relative flex p-1 rounded-2xl"
        style={{ background: "var(--wm-glass-border)", border: "1px solid var(--wm-glass-border)" }}
      >
        {/* sliding pill */}
        <motion.div
          className="absolute top-1 bottom-1 rounded-xl"
          style={{
            background: "linear-gradient(135deg, rgba(245,158,11,0.90), rgba(249,115,22,0.80))",
            boxShadow: "0 4px 16px rgba(245,158,11,0.30)",
          }}
          animate={{ width: pill.width, x: pill.x }}
          transition={{ type: "spring", stiffness: 480, damping: 38 }}
        />
        <button
          ref={monthRef}
          onClick={() => setBilling("monthly")}
          className="relative z-10 px-5 py-2 rounded-xl text-sm font-medium transition-colors"
          style={{ color: billing === "monthly" ? "#000" : "var(--wm-muted)" }}
        >
          {monthlyLabel}
        </button>
        <button
          ref={yearRef}
          onClick={handleYear}
          className="relative z-10 flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-medium transition-colors"
          style={{ color: billing === "yearly" ? "#000" : "var(--wm-muted)" }}
        >
          {yearlyLabel}
          <span
            className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
            style={{
              background: billing === "yearly" ? "rgba(0,0,0,0.18)" : "rgba(52,211,153,0.14)",
              color: billing === "yearly" ? "#000" : "#34d399",
              border: billing === "yearly" ? "none" : "1px solid rgba(52,211,153,0.22)",
            }}
          >
            {saveBadge}
          </span>
        </button>
      </div>
    </div>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────────

function PlanCard({ plan, index }: { plan: HAVAIPlan; index: number }) {
  const { billing } = useContext(PricingCtx);
  const price = billing === "monthly" ? plan.price : plan.yearlyPrice;

  const borderStyle = plan.isPopular
    ? "rgba(251,191,36,0.50)"
    : "rgba(75,142,239,0.16)";

  const glowStyle = plan.isPopular
    ? "0 0 48px rgba(251,191,36,0.14), 0 8px 32px rgba(0,0,0,0.6)"
    : "0 8px 32px rgba(0,0,0,0.5)";

  return (
    <motion.div
      initial={{ y: 48, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, type: "spring", stiffness: 95, damping: 18, delay: index * 0.12 }}
      className="relative flex flex-col rounded-2xl p-7"
      style={{
        background: plan.isPopular
          ? "linear-gradient(145deg, rgba(14,9,0,0.96) 0%, rgba(8,13,34,0.96) 100%)"
          : "var(--wm-glass-bg)",
        border: `1px solid ${plan.isPopular ? borderStyle : "var(--wm-glass-border)"}`,
        boxShadow: glowStyle,
        backdropFilter: "blur(16px)",
      }}
    >
      {/* Popular badge */}
      {plan.isPopular && (
        <div className="absolute -top-4 left-0 right-0 flex justify-center">
          <span
            className="flex items-center gap-1.5 text-[11px] font-bold text-black px-4 py-1.5 rounded-full"
            style={{
              background: "linear-gradient(135deg, #f59e0b, #f97316)",
              boxShadow: "0 4px 16px rgba(245,158,11,0.42)",
            }}
          >
            <Zap size={10} strokeWidth={3} />
            Tövsiyə olunur
          </span>
        </div>
      )}

      {/* Coming soon overlay */}
      {plan.isComingSoon && (
        <div
          className="absolute inset-0 rounded-2xl flex items-center justify-center z-10"
          style={{ background: "rgba(3,6,16,0.72)", backdropFilter: "blur(4px)" }}
        >
          <span
            className="text-xs font-bold px-4 py-2 rounded-full"
            style={{
              background: "rgba(75,142,239,0.18)",
              border: "1px solid rgba(75,142,239,0.28)",
              color: "#93c5fd",
            }}
          >
            Tezliklə
          </span>
        </div>
      )}

      {/* Plan header */}
      <div className="flex items-center gap-3 mb-5">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={
            plan.isPopular
              ? { background: "rgba(251,191,36,0.18)", border: "1px solid rgba(251,191,36,0.30)" }
              : { background: "rgba(75,142,239,0.12)", border: "1px solid rgba(75,142,239,0.20)" }
          }
        >
          {plan.isPopular ? (
            <Crown size={15} strokeWidth={1.8} style={{ color: "#fbbf24" }} />
          ) : plan.id === "free" ? (
            <Lock size={14} strokeWidth={1.8} style={{ color: "rgba(255,255,255,0.35)" }} />
          ) : (
            <Star size={14} strokeWidth={1.8} style={{ color: "#60a5fa" }} />
          )}
        </div>
        <div>
          <h3
            className="text-base font-bold"
            style={{ color: plan.isPopular ? "#fbbf24" : "var(--wm-text)" }}
          >
            {plan.name}
          </h3>
          <p className="text-xs" style={{ color: plan.isPopular ? "rgba(255,255,255,0.35)" : "var(--wm-muted)" }}>
            {plan.description}
          </p>
        </div>
      </div>

      {/* Price */}
      <div className="flex items-baseline gap-1 mb-6">
        <span
          className="text-5xl font-thin"
          style={{ color: plan.isPopular ? "rgba(255,255,255,0.95)" : "var(--wm-text)" }}
        >
          {plan.price === 0 ? (
            "$0"
          ) : (
            <NumberFlow
              value={price}
              format={{ style: "currency", currency: "USD", minimumFractionDigits: 2 }}
            />
          )}
        </span>
        {plan.price > 0 && (
          <span className="text-sm" style={{ color: plan.isPopular ? "rgba(255,255,255,0.25)" : "var(--wm-dim)" }}>
            /{plan.period}
          </span>
        )}
      </div>

      {/* Features */}
      <ul className="space-y-2.5 flex-1 mb-6">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={
                plan.isPopular
                  ? { background: "rgba(251,191,36,0.15)" }
                  : { background: "rgba(52,211,153,0.12)" }
              }
            >
              <Check
                size={10}
                strokeWidth={2.5}
                style={{ color: plan.isPopular ? "#fbbf24" : "#34d399" }}
              />
            </div>
            <span className="text-sm leading-snug" style={{ color: plan.isPopular ? "rgba(255,255,255,0.58)" : "var(--wm-muted)" }}>
              {f}
            </span>
          </li>
        ))}
        {plan.lockedFeatures?.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <div
              className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <X size={9} strokeWidth={2} style={{ color: "rgba(255,255,255,0.15)" }} />
            </div>
            <span
              className="text-sm leading-snug line-through"
              style={{ color: "var(--wm-dim)", opacity: 0.6, textDecorationColor: "var(--wm-glass-border)" }}
            >
              {f}
            </span>
          </li>
        ))}
      </ul>

      {/* Button */}
      <button
        onClick={() => plan.onAction?.(billing)}
        disabled={!plan.onAction || plan.isComingSoon || plan.loading}
        className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
        style={
          plan.isPopular
            ? {
                background: plan.loading
                  ? "rgba(245,158,11,0.40)"
                  : "linear-gradient(135deg, #f59e0b, #f97316)",
                color: "#000",
                boxShadow: plan.loading ? "none" : "0 6px 24px rgba(245,158,11,0.30)",
                opacity: plan.loading ? 0.7 : 1,
              }
            : {
                background: "var(--wm-glass-border)",
                color: "var(--wm-muted)",
                border: "1px solid var(--wm-glass-border)",
                cursor: plan.onAction ? "pointer" : "default",
              }
        }
      >
        {plan.loading ? (
          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        ) : plan.isPopular ? (
          <Crown size={14} strokeWidth={2.5} />
        ) : null}
        {plan.buttonText}
      </button>

      {plan.isPopular && (
        <p className="text-center text-[10px] mt-2.5 flex items-center justify-center gap-1" style={{ color: "rgba(255,255,255,0.18)" }}>
          <Lock size={8} />
          Stripe ilə təhlükəsiz ödəniş
        </p>
      )}
    </motion.div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function HAVAIPricingSection({
  plans,
  title = "Sadə, şəffaf qiymətlər",
  description = "Sizə uyğun planı seçin.",
  monthlyLabel = "Aylıq",
  yearlyLabel = "İllik",
  saveBadge = "-20%",
}: HAVAIPricingSectionProps) {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });

  return (
    <PricingCtx.Provider value={{ billing, setBilling }}>
      <div
        ref={containerRef}
        className="relative w-full py-10"
        onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
        onMouseLeave={() => setMousePos({ x: null, y: null })}
      >
        <Starfield mousePos={mousePos} containerRef={containerRef} />

        <div className="relative z-10 max-w-5xl mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-center mb-8"
          >
            <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--wm-text)" }}>
              {title}
            </h2>
            <p className="text-sm" style={{ color: "var(--wm-muted)" }}>
              {description}
            </p>
          </motion.div>

          {/* Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="mb-10"
          >
            <BillingToggle
              monthlyLabel={monthlyLabel}
              yearlyLabel={yearlyLabel}
              saveBadge={saveBadge}
            />
          </motion.div>

          {/* Cards */}
          <div className={`grid gap-5 ${plans.length === 2 ? "md:grid-cols-2 max-w-2xl mx-auto" : "md:grid-cols-3"}`}>
            {plans.map((plan, i) => (
              <PlanCard key={plan.id} plan={plan} index={i} />
            ))}
          </div>
        </div>
      </div>
    </PricingCtx.Provider>
  );
}
