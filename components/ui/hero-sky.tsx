"use client";

/*
  HeroSky — Landing page light-mode hero background.
  Pure CSS gradient sky + drifting SVG cloud shapes.
  No image files, no external deps. Always renders instantly.
*/
export default function HeroSky() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {/* Sky gradient base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #b8d4ee 0%, #cfe3f5 18%, #e2eff9 38%, #edf5f2 60%, #f2f5ef 80%, #f4f4f1 100%)",
        }}
      />

      {/* Subtle glow — right sky brightness */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 72% 8%, rgba(255,255,255,0.72) 0%, transparent 70%)",
        }}
      />

      {/* Left diffused light */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 45% 35% at 18% 12%, rgba(200,224,245,0.55) 0%, transparent 65%)",
        }}
      />

      {/* Horizon haze */}
      <div
        className="absolute bottom-0 inset-x-0"
        style={{
          height: "38%",
          background:
            "linear-gradient(to top, #f4f4f1 0%, rgba(244,244,241,0.0) 100%)",
        }}
      />

      {/* SVG clouds */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="cloud-blur-lg">
            <feGaussianBlur stdDeviation="18" />
          </filter>
          <filter id="cloud-blur-sm">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter id="cloud-blur-xs">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Cloud 1 — large, far left, top */}
        <g filter="url(#cloud-blur-lg)" opacity="0.55">
          <ellipse cx="180" cy="95" rx="220" ry="55" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 28,6; 0,0"
              dur="38s"
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse cx="260" cy="72" rx="140" ry="40" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 28,6; 0,0"
              dur="38s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* Cloud 2 — medium, right top */}
        <g filter="url(#cloud-blur-lg)" opacity="0.48">
          <ellipse cx="1180" cy="68" rx="200" ry="44" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; -22,4; 0,0"
              dur="46s"
              repeatCount="indefinite"
            />
          </ellipse>
          <ellipse cx="1260" cy="50" rx="110" ry="30" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; -22,4; 0,0"
              dur="46s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* Cloud 3 — small, center-upper */}
        <g filter="url(#cloud-blur-sm)" opacity="0.38">
          <ellipse cx="680" cy="55" rx="130" ry="30" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 16,3; 0,0"
              dur="55s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* Cloud 4 — wide thin, mid-height */}
        <g filter="url(#cloud-blur-lg)" opacity="0.30">
          <ellipse cx="400" cy="160" rx="300" ry="35" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 20,5; 0,0"
              dur="62s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* Cloud 5 — right, mid-height */}
        <g filter="url(#cloud-blur-sm)" opacity="0.28">
          <ellipse cx="1060" cy="148" rx="170" ry="28" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; -14,4; 0,0"
              dur="49s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>

        {/* Soft atmospheric streaks */}
        <g filter="url(#cloud-blur-lg)" opacity="0.18">
          <ellipse cx="720" cy="200" rx="500" ry="18" fill="white">
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 10,2; 0,0"
              dur="72s"
              repeatCount="indefinite"
            />
          </ellipse>
        </g>
      </svg>
    </div>
  );
}
