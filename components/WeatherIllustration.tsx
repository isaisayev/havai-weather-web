/* ──────────────────────────────────────────────────────────────────────
   WeatherIllustration — Dribbble-style SVG weather illustrations
   Hand-crafted with SVG gradients, filters and depth effects.
   ────────────────────────────────────────────────────────────────────── */

interface Props {
  condition: string;
  isDay?: boolean;
  size?: number;
  className?: string;
}

/* ── Night moon orb (cloud arxasında günəş əvəzi) ──────────────────────── */
function NightOrb({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const gid = `nightOrb_${Math.round(cx)}_${Math.round(cy)}`;
  return (
    <g>
      <defs>
        <radialGradient id={gid} cx="40%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#eef2ff" />
          <stop offset="100%" stopColor="#aab4cf" />
        </radialGradient>
      </defs>
      {/* Halo */}
      <circle cx={cx} cy={cy} r={r + 10} fill="rgba(180,196,236,0.14)" />
      {/* Moon */}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} />
      {/* Craters */}
      <circle cx={cx - r * 0.30} cy={cy - r * 0.15} r={r * 0.16} fill="#9aa6c4" opacity="0.50" />
      <circle cx={cx + r * 0.25} cy={cy + r * 0.28} r={r * 0.12} fill="#9aa6c4" opacity="0.45" />
      <circle cx={cx + r * 0.10} cy={cy - r * 0.35} r={r * 0.09} fill="#9aa6c4" opacity="0.40" />
    </g>
  );
}

export default function WeatherIllustration({ condition, isDay = true, size = 200, className = "" }: Props) {
  const s = size;
  const vb = `0 0 200 200`;

  /* ── Sunny / Clear day ──────────────────────────────────────────────── */
  if ((condition === "sunny" || condition === "clear") && isDay) {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="sunCore" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <filter id="sunGlow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feFlood floodColor="#fbbf24" floodOpacity="0.35" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="sunShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="rgba(245,158,11,0.30)" />
          </filter>
        </defs>
        {/* Halo */}
        <circle cx="100" cy="100" r="72" fill="rgba(253,230,138,0.18)" />
        <circle cx="100" cy="100" r="56" fill="rgba(253,230,138,0.22)" />
        {/* Rays */}
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i * 45 * Math.PI) / 180;
          const x1 = 100 + Math.cos(angle) * 60;
          const y1 = 100 + Math.sin(angle) * 60;
          const x2 = 100 + Math.cos(angle) * 78;
          const y2 = 100 + Math.sin(angle) * 78;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />;
        })}
        {/* Sun */}
        <circle cx="100" cy="100" r="44" fill="url(#sunCore)" filter="url(#sunShadow)" />
        {/* Shine */}
        <circle cx="88" cy="88" r="12" fill="rgba(255,255,255,0.22)" />
      </svg>
    );
  }

  /* ── Night (any "sunny/clear" condition when isDay=false) ────────────── */
  if ((condition === "sunny" || condition === "clear") && !isDay) {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="moonG" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
        </defs>
        {/* Stars */}
        {[[50,40,3],[160,60,2],[140,130,2.5],[60,160,2],[170,150,1.8],[80,90,1.5]].map(([cx,cy,r],i)=>(
          <circle key={i} cx={cx} cy={cy} r={r} fill="#e2e8f0" opacity="0.7"/>
        ))}
        {/* Moon */}
        <circle cx="110" cy="100" r="52" fill="url(#moonG)" />
        {/* Crescent mask */}
        <circle cx="130" cy="88" r="44" fill="#c7d2e8" opacity="0.95" />
        {/* Shine */}
        <circle cx="94" cy="84" r="10" fill="rgba(255,255,255,0.20)" />
      </svg>
    );
  }

  /* ── Cloudy ─────────────────────────────────────────────────────────── */
  if (condition === "cloudy") {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="cloud1G" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </radialGradient>
          <radialGradient id="cloud2G" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
          <filter id="cShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="rgba(15,23,42,0.12)" />
          </filter>
        </defs>
        {/* Back cloud */}
        <g filter="url(#cShadow)" opacity="0.7">
          <circle cx="130" cy="90" r="35" fill="url(#cloud2G)" />
          <circle cx="158" cy="100" r="28" fill="url(#cloud2G)" />
          <circle cx="105" cy="100" r="30" fill="url(#cloud2G)" />
          <rect x="105" y="100" width="80" height="28" fill="url(#cloud2G)" rx="14" />
        </g>
        {/* Front cloud */}
        <g filter="url(#cShadow)">
          <circle cx="80" cy="112" r="38" fill="url(#cloud1G)" />
          <circle cx="112" cy="100" r="44" fill="url(#cloud1G)" />
          <circle cx="148" cy="112" r="33" fill="url(#cloud1G)" />
          <rect x="60" y="112" width="120" height="32" fill="url(#cloud1G)" rx="16" />
        </g>
        {/* Shine */}
        <ellipse cx="96" cy="95" rx="14" ry="8" fill="rgba(255,255,255,0.35)" />
      </svg>
    );
  }

  /* ── Partly cloudy (+ drizzle / windy) ──────────────────────────────── */
  if (condition === "partly_cloudy" || condition === "windy" || condition === "drizzle") {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="pcSun" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <radialGradient id="pcCloud" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </radialGradient>
          <filter id="pcShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="rgba(15,23,42,0.14)" />
          </filter>
          <filter id="pcSunGlow">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feFlood floodColor="#fbbf24" floodOpacity="0.25" result="c" />
            <feComposite in="c" in2="b" operator="in" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {isDay ? (
          <>
            {/* Sun glow */}
            <circle cx="148" cy="72" r="50" fill="rgba(251,191,36,0.12)" />
            {/* Sun rays */}
            {Array.from({ length: 8 }, (_, i) => {
              const angle = (i * 45 * Math.PI) / 180;
              const x1 = 148 + Math.cos(angle) * 44;
              const y1 = 72 + Math.sin(angle) * 44;
              const x2 = 148 + Math.cos(angle) * 58;
              const y2 = 72 + Math.sin(angle) * 58;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" opacity="0.7" />;
            })}
            {/* Sun */}
            <circle cx="148" cy="72" r="34" fill="url(#pcSun)" filter="url(#pcSunGlow)" />
            <circle cx="138" cy="63" r="9" fill="rgba(255,255,255,0.22)" />
          </>
        ) : (
          <NightOrb cx={148} cy={72} r={30} />
        )}
        {/* Cloud */}
        <g filter="url(#pcShadow)">
          <circle cx="82" cy="118" r="36" fill="url(#pcCloud)" />
          <circle cx="116" cy="106" r="42" fill="url(#pcCloud)" />
          <circle cx="152" cy="118" r="30" fill="url(#pcCloud)" />
          <rect x="62" y="118" width="118" height="30" fill="url(#pcCloud)" rx="15" />
        </g>
        <ellipse cx="100" cy="102" rx="14" ry="8" fill="rgba(255,255,255,0.30)" />
        {/* Drizzle drops */}
        {condition === "drizzle" && [70,95,120,145,168].map((x, i) => (
          <ellipse key={i} cx={x} cy={162 + (i % 2) * 10} rx="2.5" ry="7" fill="#93c5fd" opacity="0.75" />
        ))}
        {/* Wind lines */}
        {condition === "windy" && [0,1,2].map(i => (
          <path key={i} d={`M55 ${158+i*12} Q90 ${153+i*12} 130 ${158+i*12}`} stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.6" />
        ))}
      </svg>
    );
  }

  /* ── Rainy ──────────────────────────────────────────────────────────── */
  if (condition === "rainy") {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="rainSun" cx="50%" cy="40%" r="50%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <radialGradient id="rainCloud" cx="50%" cy="25%" r="70%">
            <stop offset="0%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
          <filter id="rShadow">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="rgba(15,23,42,0.15)" />
          </filter>
          <filter id="rSunGlow">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feFlood floodColor="#fbbf24" floodOpacity="0.22" result="c" />
            <feComposite in="c" in2="b" operator="in" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {isDay ? (
          <>
            {/* Sun (partial, behind cloud) */}
            <circle cx="148" cy="68" r="48" fill="rgba(251,191,36,0.10)" />
            {Array.from({ length: 6 }, (_, i) => {
              const angle = (-30 + i * 45) * Math.PI / 180;
              const x1 = 148 + Math.cos(angle) * 42;
              const y1 = 68 + Math.sin(angle) * 42;
              const x2 = 148 + Math.cos(angle) * 56;
              const y2 = 68 + Math.sin(angle) * 56;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" opacity="0.60" />;
            })}
            <circle cx="148" cy="68" r="32" fill="url(#rainSun)" filter="url(#rSunGlow)" />
            <circle cx="139" cy="60" r="8" fill="rgba(255,255,255,0.22)" />
          </>
        ) : (
          <NightOrb cx={148} cy={68} r={28} />
        )}
        {/* Main cloud */}
        <g filter="url(#rShadow)">
          <circle cx="75" cy="115" r="38" fill="url(#rainCloud)" />
          <circle cx="110" cy="102" r="46" fill="url(#rainCloud)" />
          <circle cx="152" cy="114" r="32" fill="url(#rainCloud)" />
          <rect x="55" y="114" width="128" height="32" fill="url(#rainCloud)" rx="16" />
        </g>
        <ellipse cx="96" cy="100" rx="16" ry="9" fill="rgba(255,255,255,0.28)" />
        {/* Rain drops — 3 rows, offset */}
        <g opacity="0.82">
          {[72,96,118,140,164].map((x, i) => (
            <ellipse key={`r1-${i}`} cx={x + (i%2)*4} cy={158} rx="2.8" ry="8" fill="#93c5fd" />
          ))}
          {[82,106,128,152].map((x, i) => (
            <ellipse key={`r2-${i}`} cx={x} cy={174} rx="2.5" ry="7" fill="#60a5fa" opacity="0.65" />
          ))}
        </g>
      </svg>
    );
  }

  /* ── Stormy ─────────────────────────────────────────────────────────── */
  if (condition === "stormy") {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="stormCloud" cx="50%" cy="25%" r="70%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </radialGradient>
          <filter id="stShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="rgba(15,23,42,0.30)" />
          </filter>
        </defs>
        {/* Dark cloud */}
        <g filter="url(#stShadow)">
          <circle cx="75" cy="110" r="40" fill="url(#stormCloud)" />
          <circle cx="112" cy="96" r="48" fill="url(#stormCloud)" />
          <circle cx="155" cy="110" r="34" fill="url(#stormCloud)" />
          <rect x="55" y="110" width="132" height="32" fill="url(#stormCloud)" rx="16" />
        </g>
        {/* Lightning */}
        <path d="M112 148 L98 172 L108 172 L94 196" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" filter="url(#stShadow)" />
        <path d="M134 148 L122 170 L130 170 L116 194" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        {/* Rain drops */}
        {[68,90,150,170].map((x, i) => (
          <ellipse key={i} cx={x} cy={160 + (i%2)*10} rx="2.5" ry="7" fill="#64748b" opacity="0.70" />
        ))}
      </svg>
    );
  }

  /* ── Snowy ──────────────────────────────────────────────────────────── */
  if (condition === "snowy") {
    return (
      <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
        <defs>
          <radialGradient id="snowCloud" cx="50%" cy="25%" r="70%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </radialGradient>
          <filter id="snShadow">
            <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="rgba(15,23,42,0.10)" />
          </filter>
        </defs>
        <g filter="url(#snShadow)">
          <circle cx="78" cy="112" r="38" fill="url(#snowCloud)" />
          <circle cx="112" cy="100" r="44" fill="url(#snowCloud)" />
          <circle cx="150" cy="112" r="32" fill="url(#snowCloud)" />
          <rect x="58" y="112" width="122" height="30" fill="url(#snowCloud)" rx="15" />
        </g>
        <ellipse cx="98" cy="98" rx="14" ry="8" fill="rgba(255,255,255,0.40)" />
        {/* Snowflakes */}
        {[[76,158,10],[100,168,9],[124,158,10],[148,168,9],[88,182,8],[136,180,8]].map(([cx,cy,r],i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r*0.28} fill="#bfdbfe" />
            {[0,60,120].map(a => {
              const rad = a * Math.PI/180;
              return <g key={a}>
                <line x1={cx} y1={cy} x2={cx+Math.cos(rad)*r} y2={cy+Math.sin(rad)*r} stroke="#93c5fd" strokeWidth="1.8" strokeLinecap="round"/>
                <line x1={cx} y1={cy} x2={cx-Math.cos(rad)*r} y2={cy-Math.sin(rad)*r} stroke="#93c5fd" strokeWidth="1.8" strokeLinecap="round"/>
              </g>;
            })}
          </g>
        ))}
      </svg>
    );
  }

  /* ── Foggy / default fallback ────────────────────────────────────────── */
  return (
    <svg width={s} height={s} viewBox={vb} fill="none" className={className}>
      <defs>
        <radialGradient id="fogCloud" cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>
      <circle cx="82" cy="110" r="36" fill="url(#fogCloud)" />
      <circle cx="114" cy="98" r="44" fill="url(#fogCloud)" />
      <circle cx="150" cy="110" r="30" fill="url(#fogCloud)" />
      <rect x="60" y="110" width="118" height="28" fill="url(#fogCloud)" rx="14" />
      {[52,70,88,106,124,142,160].map((x, i) => (
        <line key={i} x1={x} y1={148+(i%3)*10} x2={x+18} y2={148+(i%3)*10}
          stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      ))}
    </svg>
  );
}
