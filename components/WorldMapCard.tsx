"use client";

import { motion } from "framer-motion";

interface Pin {
  label: string;
  temp: string;
  x: number;
  y: number;
  isMain?: boolean;
}

interface Props {
  city?: string;
  temp?: number;
  lang?: string;
}

/* ── Static world cities (approximate SVG positions in 400×230 space) ── */
const WORLD_PINS: Pin[] = [
  { label: "New York",  temp: "18°", x: 98,  y: 88  },
  { label: "London",    temp: "14°", x: 196, y: 66  },
  { label: "Dubai",     temp: "38°", x: 278, y: 115 },
  { label: "Tokyo",     temp: "22°", x: 345, y: 90  },
  { label: "Sydney",    temp: "20°", x: 358, y: 180 },
  { label: "São Paulo", temp: "26°", x: 128, y: 188 },
];

export default function WorldMapCard({ city, temp, lang }: Props) {
  const F  = "var(--font-nunito), var(--font-inter), sans-serif";
  const FH = "var(--font-varela), var(--font-nunito), sans-serif";

  return (
    <div style={{
      background: "linear-gradient(145deg,rgba(2,132,199,0.55) 0%,rgba(3,105,161,0.60) 45%,rgba(7,89,133,0.65) 100%)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderRadius: 22,
      boxShadow: "0 6px 32px rgba(2,132,199,0.28)",
      overflow: "hidden",
      position: "relative",
      fontFamily: F,
    }}>
      {/* Decorative circles */}
      <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: -20, left: 10, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />

      {/* Header */}
      <div className="px-5 pt-4 pb-2" style={{ position: "relative", zIndex: 2 }}>
        <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: "rgba(255,255,255,0.50)" }}>
          {lang === "az" ? "Dünya Havası" : "World Weather"}
        </p>
        {city && (
          <p className="text-sm font-bold" style={{ color: "#ffffff" }}>
            {lang === "az" ? "Mövcud məkan" : "Current location"}: {city}
          </p>
        )}
      </div>

      {/* SVG World map */}
      <div style={{ position: "relative", zIndex: 2 }}>
        <svg viewBox="0 0 400 230" width="100%" style={{ display: "block" }}>
          <defs>
            <filter id="landShadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="rgba(0,0,0,0.18)" />
            </filter>
            <radialGradient id="pinGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* ── Continent shapes (simplified) ────────────────────────── */}
          {/* North America */}
          <path d="M28 28 L58 20 L85 26 L98 42 L110 54 L112 78 L104 102 L98 122 L86 138 L72 148 L56 142 L44 128 L34 108 L28 82 L22 58 Z"
            fill="rgba(110,231,183,0.55)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" filter="url(#landShadow)" />
          {/* Greenland */}
          <path d="M110 14 L128 10 L136 22 L128 32 L114 32 Z"
            fill="rgba(110,231,183,0.35)" />
          {/* South America */}
          <path d="M88 148 L112 144 L120 158 L122 178 L118 202 L106 218 L90 214 L78 196 L76 174 L80 158 Z"
            fill="rgba(110,231,183,0.55)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" filter="url(#landShadow)" />
          {/* Europe */}
          <path d="M170 22 L192 18 L204 24 L210 36 L214 52 L206 62 L194 66 L182 62 L172 54 L166 40 Z"
            fill="rgba(110,231,183,0.55)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" filter="url(#landShadow)" />
          {/* Scandinavia bump */}
          <path d="M188 10 L196 6 L200 14 L194 22 L186 22 Z"
            fill="rgba(110,231,183,0.45)" />
          {/* Africa */}
          <path d="M170 68 L198 62 L212 72 L218 92 L220 116 L216 148 L208 174 L196 186 L182 182 L170 168 L162 144 L158 118 L160 92 Z"
            fill="rgba(110,231,183,0.55)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" filter="url(#landShadow)" />
          {/* Asia (big) */}
          <path d="M208 18 L242 12 L278 10 L310 16 L338 24 L356 36 L364 54 L360 74 L348 86 L332 96 L312 104 L290 108 L268 110 L248 104 L232 94 L218 80 L210 62 L206 44 Z"
            fill="rgba(110,231,183,0.55)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" filter="url(#landShadow)" />
          {/* Indian subcontinent */}
          <path d="M266 104 L280 100 L284 116 L278 132 L268 138 L260 130 L256 116 Z"
            fill="rgba(110,231,183,0.50)" />
          {/* Southeast Asia blob */}
          <path d="M320 100 L340 94 L352 106 L344 120 L328 118 Z"
            fill="rgba(110,231,183,0.45)" />
          {/* Japan */}
          <path d="M350 68 L358 62 L364 72 L358 80 L350 76 Z"
            fill="rgba(110,231,183,0.50)" />
          {/* Australia */}
          <path d="M306 152 L336 146 L358 152 L366 168 L362 188 L344 198 L320 196 L304 182 L300 166 Z"
            fill="rgba(110,231,183,0.55)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" filter="url(#landShadow)" />
          {/* New Zealand */}
          <path d="M370 182 L378 176 L382 188 L376 196 Z"
            fill="rgba(110,231,183,0.40)" />

          {/* ── Temperature pins ─────────────────────────────────────── */}
          {WORLD_PINS.map((pin, i) => (
            <g key={i}>
              {/* Glow ring */}
              <circle cx={pin.x} cy={pin.y} r="10" fill="rgba(251,191,36,0.18)" />
              {/* Pin dot */}
              <circle cx={pin.x} cy={pin.y} r="4" fill="#fbbf24" />
              <circle cx={pin.x} cy={pin.y} r="2" fill="rgba(255,255,255,0.60)" />
              {/* Temp label */}
              <text x={pin.x + 8} y={pin.y - 6} fill="white" fontSize="9" fontWeight="700"
                fontFamily="var(--font-nunito),sans-serif" opacity="0.90">
                {pin.temp}
              </text>
            </g>
          ))}

          {/* ── Current city pin (large, red) ───────────────────────── */}
          {city && temp && (
            <g>
              {/* Pin at approximate center (Baku area) */}
              <circle cx="248" cy="68" r="12" fill="rgba(239,68,68,0.20)" />
              <circle cx="248" cy="68" r="7" fill="#ef4444" />
              <circle cx="248" cy="68" r="3.5" fill="rgba(255,255,255,0.70)" />
              {/* Drop shadow line */}
              <ellipse cx="248" cy="72" rx="4" ry="2" fill="rgba(0,0,0,0.18)" />
            </g>
          )}
        </svg>
      </div>

      {/* Bottom info card */}
      {city && temp && (
        <div className="mx-4 mb-4" style={{ position: "relative", zIndex: 2 }}>
          <div className="px-4 py-3 rounded-2xl flex items-center justify-between"
            style={{ background: "rgba(255,255,255,0.95)", boxShadow: "0 4px 16px rgba(0,0,0,0.14)" }}>
            <div>
              <p className="text-xl font-black leading-tight" style={{ color: "#0f172a", fontFamily: FH }}>
                {temp}°C
              </p>
              <p className="text-xs font-semibold truncate max-w-[120px]" style={{ color: "#64748b", fontFamily: F }}>
                {city}
              </p>
            </div>
            {/* Map zoom controls (decorative) */}
            <div className="flex flex-col gap-1.5">
              {["+", "−"].map((btn) => (
                <div key={btn}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer"
                  style={{ background: btn === "+" ? "#f97316" : "#f1f5f9", color: btn === "+" ? "#fff" : "#64748b" }}>
                  {btn}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
