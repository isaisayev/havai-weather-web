"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useApp } from "@/lib/context";

const EZ = [0.16, 1, 0.3, 1] as const;

/* ─────────────────────────────────────────────────────────────────
   01 — Hava göstəriciləri (gauge + stat bars)
   Rəng: mavi
───────────────────────────────────────────────────────────────── */
export function IllustrationWeather({ dark }: { dark: boolean }) {
  const ref  = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const { weather } = useApp();

  const c  = dark ? "#60a5fa" : "#3b7de0";
  const cg = dark ? "rgba(96,165,250,0.18)" : "rgba(59,125,224,0.14)";
  const tx = dark ? "#dbeafe" : "#1e3a5f";
  const mu = dark ? "rgba(219,234,254,0.52)" : "rgba(30,58,95,0.50)";
  const tr = dark ? "rgba(96,165,250,0.13)" : "rgba(59,125,224,0.11)";

  const cur = weather?.current;
  const temp      = cur?.temp        ?? 24;
  const city      = cur?.city        ?? "Bakı";
  const desc      = cur?.description ?? "Günəşli";
  const humidity  = cur?.humidity    ?? 62;
  const windSpeed = cur?.windSpeed   ?? 15;
  const visibility= cur?.visibility  ?? 10;

  // Normalize values to 0-1 for bar widths
  const bars = [
    { label: "Rütubət", pct: humidity / 100,              val: `${humidity}%`       },
    { label: "Külək",   pct: Math.min(windSpeed / 80, 1), val: `${windSpeed} km/h`  },
    { label: "Görünüş", pct: Math.min(visibility / 20, 1),val: `${visibility} km`   },
  ];

  const BAR_X = 62, BAR_W = 118, VAL_X = 185;

  return (
    <div ref={ref} className="w-full h-full flex items-center justify-center px-3 py-3">
      <svg viewBox="0 0 240 185" className="w-full h-full">

        {/* ── Decorative glow ring behind temp ── */}
        <circle cx="120" cy="68" r="46" fill={cg} />
        <circle cx="120" cy="68" r="36" fill={cg} opacity="0.7" />

        {/* ── Temperature ── */}
        <motion.text
          x="120" y="82" textAnchor="middle"
          fontSize="42" fontWeight="700" fill={tx} letterSpacing="-2"
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.2, ease: EZ }}>
          {temp}°
        </motion.text>

        {/* ── Condition · City ── */}
        <motion.text
          x="120" y="98" textAnchor="middle"
          fontSize="9.5" fontWeight="500" fill={mu}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.45 }}>
          {desc} · {city}
        </motion.text>

        {/* ── Glowing accent dot ── */}
        <motion.circle cx="152" cy="52" r="5" fill={c}
          initial={{ scale: 0, opacity: 0 }}
          animate={inView ? { scale: [1, 1.35, 1], opacity: 1 } : {}}
          transition={{ delay: 0.7, duration: 0.6 }}
          style={{ filter: `drop-shadow(0 0 9px ${c})` }}
        />

        {/* ── Divider ── */}
        <motion.line x1="18" y1="114" x2="222" y2="114"
          stroke={tr} strokeWidth="1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
        />

        {/* ── Metric bars ── */}
        {bars.map(({ label, pct, val }, i) => {
          const y = 124 + i * 20;
          return (
            <g key={label}>
              {/* Label */}
              <motion.text x="18" y={y + 8} fontSize="9" fill={mu} fontWeight="500"
                initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: 0.55 + i * 0.12 }}>
                {label}
              </motion.text>

              {/* Track */}
              <rect x={BAR_X} y={y + 2} width={BAR_W} height="7" rx="3.5" fill={tr} />

              {/* Fill */}
              <motion.rect
                x={BAR_X} y={y + 2} height="7" rx="3.5"
                fill={`url(#barGrad${i})`}
                initial={{ width: 0 }}
                animate={inView ? { width: BAR_W * pct } : { width: 0 }}
                transition={{ duration: 1.1, ease: EZ, delay: 0.6 + i * 0.14 }}
              />

              {/* Value */}
              <motion.text x={VAL_X} y={y + 8} fontSize="9" fill={tx} fontWeight="700"
                textAnchor="end"
                initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: 0.75 + i * 0.14 }}>
                {val}
              </motion.text>
            </g>
          );
        })}

        {/* ── Gradients for bars ── */}
        <defs>
          {[0, 1, 2].map(i => (
            <linearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c} stopOpacity="0.7" />
              <stop offset="100%" stopColor={c} />
            </linearGradient>
          ))}
        </defs>
      </svg>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   02 — 7-günlük proqnoz bar chart
   Rəng: yaşıl / sage
───────────────────────────────────────────────────────────────── */
export function IllustrationForecast({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  const accent  = dark ? "#b6c987" : "#7c8a4e";
  const accentB = dark ? "rgba(182,201,135,0.18)" : "rgba(124,138,78,0.16)";
  const today   = dark ? "#d4e8a0" : "#4d6a28";
  const mu      = dark ? "rgba(182,201,135,0.55)" : "rgba(77,106,40,0.55)";
  const tx      = dark ? "#eef0ec" : "#0e0f0d";

  // Day bars: x-center, height in px (max area 0-130)
  const days = [
    { d: "B.e", h: 78,  active: false },
    { d: "Sal", h: 62,  active: false },
    { d: "Çər", h: 44,  active: false },
    { d: "Cax", h: 92,  active: true  },
    { d: "Cüm", h: 68,  active: false },
    { d: "Şən", h: 80,  active: false },
    { d: "Baz", h: 55,  active: false },
  ];

  const BAR_W = 22;
  const GAP   = 12;
  const TOTAL = days.length * BAR_W + (days.length - 1) * GAP; // 22*7+12*6=226
  const OX    = (240 - TOTAL) / 2; // ≈7
  const BASE_Y = 162;

  // Bezier curve through bar tops
  const pts = days.map((d, i) => ({
    x: OX + i * (BAR_W + GAP) + BAR_W / 2,
    y: BASE_Y - d.h,
  }));

  const midX = (a: { x: number }, b: { x: number }) => (a.x + b.x) / 2;
  const midY = (a: { y: number }, b: { y: number }) => (a.y + b.y) / 2;

  let curvePath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const mx = midX(pts[i], pts[i + 1]);
    const my = midY(pts[i], pts[i + 1]);
    curvePath += ` Q ${pts[i].x} ${pts[i].y} ${mx} ${my}`;
  }
  curvePath += ` L ${pts[pts.length - 1].x} ${pts[pts.length - 1].y}`;

  return (
    <div ref={ref} className="w-full h-full flex items-center justify-center px-4 py-4">
      <svg viewBox="0 0 240 190" className="w-full h-full">

        {/* Horizontal guide lines */}
        {[40, 80, 120, 160].map((y) => (
          <line key={y} x1="4" y1={y} x2="236" y2={y}
            stroke={accentB} strokeWidth="0.8" />
        ))}

        {/* Bars */}
        {days.map(({ d, h, active }, i) => {
          const bx = OX + i * (BAR_W + GAP);
          const col = active ? today : accent;
          return (
            <g key={d}>
              {/* Bar background */}
              <rect x={bx} y={BASE_Y - 130} width={BAR_W} height={130}
                rx="6" fill={accentB} />
              {/* Animated fill */}
              <motion.rect
                x={bx} width={BAR_W} rx="6"
                fill={col}
                initial={{ height: 0, y: BASE_Y }}
                animate={inView ? { height: h, y: BASE_Y - h } : { height: 0, y: BASE_Y }}
                transition={{ duration: 0.9, ease: EZ, delay: 0.1 + i * 0.07 }}
                style={{ filter: active ? `drop-shadow(0 0 8px ${today}88)` : undefined }}
              />
              {/* Day label */}
              <text x={bx + BAR_W / 2} y={BASE_Y + 14} textAnchor="middle"
                fontSize="9" fill={active ? today : mu} fontWeight={active ? "700" : "500"}>
                {d}
              </text>
            </g>
          );
        })}

        {/* Smooth curve on top */}
        <motion.path
          d={curvePath} fill="none" stroke={today} strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{ duration: 1.4, ease: EZ, delay: 0.7 }}
          style={{ filter: `drop-shadow(0 0 4px ${today}99)` }}
        />

        {/* Dots on curve — dalğavarı hərəkət */}
        {pts.map((p, i) => (
          <motion.circle key={i} cx={p.x} cy={p.y} r="3.5"
            fill={days[i].active ? today : accent}
            stroke={dark ? "#06090f" : "#f4f4f1"} strokeWidth="1.5"
            initial={{ scale: 0, y: 0 }}
            animate={inView
              ? { scale: 1, y: [0, -9, 0, -5, 0] }
              : { scale: 0, y: 0 }}
            transition={{
              scale: { duration: 0.3, delay: 0.8 + i * 0.07, ease: EZ },
              y: {
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.4 + i * 0.28,
                repeatType: "loop",
              },
            }}
          />
        ))}

        {/* Temperature labels — nöqtə ilə birlikdə dalğalanır */}
        {pts.map((p, i) => (
          <motion.text key={`t${i}`} x={p.x} y={p.y - 8} textAnchor="middle"
            fontSize="8.5" fill={days[i].active ? today : mu} fontWeight={days[i].active ? "700" : "400"}
            initial={{ opacity: 0, y: 0 }}
            animate={inView
              ? { opacity: 1, y: [0, -9, 0, -5, 0] }
              : { opacity: 0, y: 0 }}
            transition={{
              opacity: { delay: 1.0 + i * 0.06 },
              y: {
                duration: 2.8,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.4 + i * 0.28,
                repeatType: "loop",
              },
            }}>
            {20 + Math.round(days[i].h / 10)}°
          </motion.text>
        ))}

        {/* "Proqnoz" label */}
        <text x="8" y="20" fontSize="10" fill={mu} fontWeight="600" letterSpacing="0.05em">
          7 GÜNLÜK PROQNOZ
        </text>
      </svg>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   03 — AI neural-weather şəbəkəsi
   Rəng: qızılı / amber
───────────────────────────────────────────────────────────────── */
export function IllustrationAI({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  const gold  = dark ? "#d4a640" : "#a87820";
  const goldL = dark ? "#e8c878" : "#c5922a";
  const goldB = dark ? "rgba(212,166,64,0.18)" : "rgba(168,120,32,0.14)";
  const tx    = dark ? "#fef3c7" : "#451a03";
  const mu    = dark ? "rgba(254,243,199,0.5)" : "rgba(69,26,3,0.48)";

  const CX = 120, CY = 95, R = 62;

  // 5 outer nodes at evenly spaced angles
  const nodes = [
    { angle: -90,  label: "Temp",   icon: "🌡" },
    { angle:  -18, label: "Yağış",  icon: "🌧" },
    { angle:   54, label: "Külək",  icon: "💨" },
    { angle:  126, label: "Günəş",  icon: "☀" },
    { angle:  198, label: "Qar",    icon: "❄" },
  ].map((n) => {
    const rad = (n.angle * Math.PI) / 180;
    return { ...n, x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
  });

  return (
    <div ref={ref} className="w-full h-full flex items-center justify-center px-4 py-4">
      <svg viewBox="0 0 240 190" className="w-full h-full">

        {/* Outer ring */}
        <motion.circle cx={CX} cy={CY} r={R + 18} fill="none" stroke={goldB}
          strokeWidth="1"
          initial={{ scale: 0 }} animate={inView ? { scale: 1 } : { scale: 0 }}
          transition={{ duration: 0.8, ease: EZ }}
          style={{ transformOrigin: `${CX}px ${CY}px` }}
        />

        {/* Connection lines */}
        {nodes.map((n, i) => (
          <motion.line key={`l${i}`}
            x1={CX} y1={CY} x2={n.x} y2={n.y}
            stroke={gold} strokeWidth="1.2" strokeOpacity="0.45"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={inView ? { pathLength: 1, opacity: 1 } : {}}
            transition={{ duration: 0.7, delay: 0.2 + i * 0.1, ease: EZ }}
          />
        ))}

        {/* Pulse dots traveling along lines */}
        {nodes.map((n, i) => (
          <motion.circle key={`p${i}`} r="3" fill={goldL}
            style={{ filter: `drop-shadow(0 0 4px ${goldL})` }}
            animate={inView ? {
              cx: [CX, n.x, CX],
              cy: [CY, n.y, CY],
              opacity: [0, 1, 0],
            } : { cx: CX, cy: CY, opacity: 0 }}
            transition={{
              duration: 2.2,
              delay: 0.8 + i * 0.35,
              repeat: Infinity,
              repeatDelay: 1.5,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Outer node circles */}
        {nodes.map((n, i) => (
          <g key={`n${i}`}>
            <motion.circle cx={n.x} cy={n.y} r="14" fill={goldB}
              stroke={gold} strokeWidth="1.2"
              initial={{ scale: 0 }} animate={inView ? { scale: 1 } : { scale: 0 }}
              transition={{ delay: 0.4 + i * 0.1, type: "spring", stiffness: 220, damping: 14 }}
              style={{ transformOrigin: `${n.x}px ${n.y}px` }}
            />
            {/* Ping ring */}
            <motion.circle cx={n.x} cy={n.y} r="14" fill="none"
              stroke={gold} strokeWidth="1"
              animate={inView ? { r: [14, 22], opacity: [0.5, 0] } : {}}
              transition={{ duration: 2, delay: 1 + i * 0.3, repeat: Infinity, ease: "easeOut" }}
            />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11">
              {n.icon}
            </text>
            <text x={n.x} y={n.y + 24} textAnchor="middle" fontSize="8.5" fill={mu}>
              {n.label}
            </text>
          </g>
        ))}

        {/* Center core */}
        <motion.circle cx={CX} cy={CY} r="22" fill={goldB}
          stroke={gold} strokeWidth="1.6"
          initial={{ scale: 0 }} animate={inView ? { scale: 1 } : { scale: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 13, delay: 0.1 }}
          style={{ transformOrigin: `${CX}px ${CY}px`, filter: `drop-shadow(0 0 10px ${gold}88)` }}
        />
        <motion.circle cx={CX} cy={CY} r="22" fill="none"
          stroke={gold} strokeWidth="1"
          animate={inView ? { r: [22, 36], opacity: [0.4, 0] } : {}}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
        />
        <text x={CX} y={CY - 4} textAnchor="middle" fontSize="14" fill={tx} fontWeight="700">AI</text>
        <text x={CX} y={CY + 9} textAnchor="middle" fontSize="8" fill={mu} fontWeight="500">WEATHER</text>

        {/* Bottom label */}
        <text x={CX} y="182" textAnchor="middle" fontSize="10" fill={mu} fontWeight="600"
          letterSpacing="0.05em">
          AĞILLI ANALİZ
        </text>
      </svg>
    </div>
  );
}
