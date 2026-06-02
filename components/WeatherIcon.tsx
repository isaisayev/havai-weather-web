"use client";
import { motion, type TargetAndTransition, type Transition } from "framer-motion";
import {
  Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudSun, Wind,
  Moon, CloudMoon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WeatherCondition } from "@/lib/mockData";

interface Config {
  Icon: React.ElementType;
  color: string;
  animate: TargetAndTransition;
  transition: Transition;
}

const config: Record<WeatherCondition, Config> = {
  sunny: {
    Icon: Sun,
    color: "text-amber-400",
    animate: { rotate: 360, scale: [1, 1.06, 1] },
    transition: { rotate: { repeat: Infinity, duration: 18, ease: "linear" }, scale: { repeat: Infinity, duration: 3, ease: "easeInOut" } },
  },
  partly_cloudy: {
    Icon: CloudSun,
    color: "text-sky-300",
    animate: { x: [0, 4, 0], y: [0, -2, 0] },
    transition: { repeat: Infinity, duration: 5, ease: "easeInOut" },
  },
  cloudy: {
    Icon: Cloud,
    color: "text-slate-300",
    animate: { x: [0, 6, 0] },
    transition: { repeat: Infinity, duration: 7, ease: "easeInOut" },
  },
  rainy: {
    Icon: CloudRain,
    color: "text-blue-400",
    animate: { y: [0, 4, 0] },
    transition: { repeat: Infinity, duration: 1.8, ease: "easeInOut" },
  },
  snowy: {
    Icon: CloudSnow,
    color: "text-sky-200",
    animate: { y: [0, 5, 0], rotate: [0, 10, -10, 0] },
    transition: { repeat: Infinity, duration: 4.5, ease: "easeInOut" },
  },
  stormy: {
    Icon: CloudLightning,
    color: "text-violet-400",
    animate: { opacity: [1, 0.35, 1, 0.60, 1], scale: [1, 1.05, 1, 1.05, 1] },
    transition: { repeat: Infinity, duration: 2.2, ease: "easeInOut", times: [0, 0.1, 0.2, 0.3, 0.5] },
  },
  foggy: {
    Icon: Wind,
    color: "text-slate-400",
    animate: { x: [0, 8, 0], opacity: [0.55, 1, 0.55] },
    transition: { repeat: Infinity, duration: 5.5, ease: "easeInOut" },
  },
};

// Gecə variantları — aydın/az buludlu havada günəş əvəzinə ay
const NIGHT_CONFIG: Partial<Record<WeatherCondition, Pick<Config, "Icon" | "color">>> = {
  sunny:         { Icon: Moon,      color: "text-indigo-200" },
  partly_cloudy: { Icon: CloudMoon, color: "text-indigo-200" },
};

interface WeatherIconProps {
  condition: WeatherCondition;
  size?: number;
  className?: string;
  strokeWidth?: number;
  isDay?: boolean;
}

export function WeatherIcon({
  condition,
  size = 48,
  className,
  strokeWidth = 1.5,
  isDay,
}: WeatherIconProps) {
  const base = config[condition] ?? config.partly_cloudy;
  const night = isDay === false ? NIGHT_CONFIG[condition] : undefined;
  const Icon      = night?.Icon  ?? base.Icon;
  const color     = night?.color ?? base.color;
  // Gecə (ay) üçün sakit üzən animasiya — günəşin fırlanması ayda yaraşmır
  const animate   = night ? { y: [0, -3, 0], opacity: [0.85, 1, 0.85] } : base.animate;
  const transition = night ? { repeat: Infinity, duration: 4, ease: "easeInOut" as const } : base.transition;

  return (
    <motion.div
      animate={animate}
      transition={transition}
      className={cn("inline-flex shrink-0 drop-shadow-[0_0_12px_currentColor]", className)}
      style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
    >
      <Icon size={size} className={cn(color, "opacity-90")} strokeWidth={strokeWidth} />
    </motion.div>
  );
}
