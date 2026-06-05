"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function ReturnInner() {
  const params = useSearchParams();
  const [manual, setManual] = useState<string | null>(null);

  useEffect(() => {
    const to = params.get("to");
    if (!to) return;
    // App-ə deep link ilə qayıt
    const timer = setTimeout(() => {
      try {
        window.location.replace(to);
      } catch {
        setManual(to);
      }
      // Avtomatik açılmasa, düyməni göstər
      setTimeout(() => setManual(to), 1200);
    }, 300);
    return () => clearTimeout(timer);
  }, [params]);

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 20, padding: 24,
      background: "linear-gradient(160deg,#0a0f28,#080d22)", color: "#eef2ff",
      fontFamily: "system-ui, sans-serif", textAlign: "center",
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: 20,
        background: "linear-gradient(135deg,#fbbf24,#f97316)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30,
      }}>✓</div>
      <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Ödəniş tamamlandı</h1>
      <p style={{ fontSize: 14, color: "rgba(238,242,255,0.6)", margin: 0 }}>
        Tətbiqə qayıdırsınız…
      </p>
      {manual && (
        <a href={manual} style={{
          marginTop: 8, padding: "12px 24px", borderRadius: 14,
          background: "linear-gradient(135deg,#4b8eef,#818cf8)", color: "#fff",
          fontWeight: 700, textDecoration: "none", fontSize: 15,
        }}>
          Tətbiqə qayıt
        </a>
      )}
    </div>
  );
}

export default function AppReturnPage() {
  return (
    <Suspense fallback={null}>
      <ReturnInner />
    </Suspense>
  );
}
