"use client";

import { MeshGradient } from "@paper-design/shaders-react";

/**
 * Gecə modu üçün animasiyalı WebGL fon (gecə səması).
 * @paper-design/shaders-react MeshGradient əsaslı — öz canvas-ını render edir.
 * Landing səhifəsində yalnız dark/gecə rejimində göstərilir.
 * SSR-dən qaçmaq üçün page.tsx-də `dynamic(..., { ssr:false })` ilə yüklənir.
 */
export default function ShaderBackground() {
  return (
    <div className="pointer-events-none" style={{ position: "fixed", inset: 0, zIndex: -1 }} aria-hidden>
      <MeshGradient
        className="w-full h-full"
        colors={["#05060c", "#0b1230", "#221a4e", "#0a2742"]}
        speed={0.6}
      />
      {/* yuxarı/aşağı tündləşmə — mətn oxunaqlılığı üçün */}
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at 50% 0%, transparent 0%, rgba(5,6,12,0.55) 75%), linear-gradient(to bottom, rgba(5,6,12,0.4), transparent 30%, transparent 70%, rgba(5,6,12,0.6))",
      }} />
    </div>
  );
}
