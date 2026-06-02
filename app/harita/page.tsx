"use client";
import dynamic from "next/dynamic";

const WeatherMap = dynamic(() => import("@/components/WeatherMap"), {
  ssr: false,
  loading: () => (
    <div
      className="flex items-center justify-center"
      style={{
        height: "calc(100vh - 80px)",
        background: "linear-gradient(135deg,#E0F2FE 0%,#F0F9FF 100%)",
        borderRadius: 20,
        fontFamily: "var(--font-jakarta),system-ui,sans-serif",
      }}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-14 h-14">
          <div
            className="absolute inset-0 rounded-full animate-ping"
            style={{ background: "rgba(2,132,199,0.20)" }}
          />
          <div
            className="absolute inset-2 rounded-full"
            style={{ background: "linear-gradient(135deg,#0284C7,#0EA5E9)" }}
          />
          <span
            className="absolute inset-0 flex items-center justify-center text-xl"
          >
            🌍
          </span>
        </div>
        <p
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "#64748B",
            fontFamily: "var(--font-jakarta),system-ui,sans-serif",
          }}
        >
          Loading weather map…
        </p>
      </div>
    </div>
  ),
});

export default function HaritaPage() {
  return <WeatherMap />;
}
