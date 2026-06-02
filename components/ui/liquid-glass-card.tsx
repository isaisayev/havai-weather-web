"use client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import React from "react";

type Glow = "none" | "sky" | "purple" | "amber" | "emerald" | "rose";

export interface LiquidGlassCardProps {
  children?: React.ReactNode;
  className?: string;
  glow?: Glow;
  interactive?: boolean;
  style?: React.CSSProperties;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  id?: string;
}

const glowStyles: Record<Glow, { shadow: string; border?: string }> = {
  none:    { shadow: "shadow-[0_8px_40px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.09)]" },
  sky:     { shadow: "shadow-[0_8px_40px_rgba(0,0,0,0.38),0_0_70px_rgba(56,189,248,0.09),inset_0_1px_0_rgba(255,255,255,0.09)]" },
  purple:  { shadow: "shadow-[0_8px_40px_rgba(0,0,0,0.38),0_0_70px_rgba(192,132,252,0.09),inset_0_1px_0_rgba(255,255,255,0.09)]" },
  amber:   { shadow: "shadow-[0_8px_40px_rgba(0,0,0,0.38),0_0_70px_rgba(251,191,36,0.10),inset_0_1px_0_rgba(255,255,255,0.09)]" },
  emerald: { shadow: "shadow-[0_8px_40px_rgba(0,0,0,0.38),0_0_70px_rgba(52,211,153,0.09),inset_0_1px_0_rgba(255,255,255,0.09)]" },
  rose:    { shadow: "shadow-[0_8px_40px_rgba(0,0,0,0.38),0_0_70px_rgba(251,113,133,0.09),inset_0_1px_0_rgba(255,255,255,0.09)]" },
};

export function LiquidGlassCard({
  children,
  className,
  glow = "none",
  interactive = false,
  style,
  onClick,
  id,
}: LiquidGlassCardProps) {
  return (
    <motion.div
      id={id}
      whileHover={interactive ? { scale: 1.005, transition: { duration: 0.2 } } : undefined}
      whileTap={interactive ? { scale: 0.997, transition: { duration: 0.1 } } : undefined}
      className={cn(
        "relative overflow-hidden rounded-3xl",
        "bg-white/[0.068] backdrop-blur-2xl",
        "border border-white/[0.092]",
        glowStyles[glow].shadow,
        className
      )}
      style={style}
      onClick={onClick}
    >
      {/* Top highlight edge */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none z-20" />
      {/* Bottom subtle edge */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent pointer-events-none z-20" />
      {/* Inner gradient for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.045] to-transparent pointer-events-none rounded-[inherit] z-10" />
      {/* Side inner light */}
      <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-white/10 via-white/[0.03] to-transparent pointer-events-none z-20" />
      <div className="relative z-30">{children}</div>
    </motion.div>
  );
}
