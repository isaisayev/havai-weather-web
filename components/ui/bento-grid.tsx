"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface BentoItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  href?: string;
  status?: string;
  tags?: string[];
  meta?: string;
  cta?: string;
  colSpan?: number;
  hasPersistentHover?: boolean;
  accent?: "blue" | "sky" | "purple" | "amber" | "emerald" | "rose" | "none";
}

const BLUE = {
  glow: "group-hover:shadow-[#4b8eef]/12",
  tag:  "bg-[#4b8eef]/8 text-[rgba(238,242,255,0.50)] border-[rgba(75,142,239,0.16)]",
  icon: "bg-[rgba(75,142,239,0.12)] text-[#4b8eef]",
  bar:  "from-[#4b8eef]/60 to-[#818cf8]/10",
};

const AMBER = {
  glow: "group-hover:shadow-[#fbbf24]/12",
  tag:  "bg-[#fbbf24]/8 text-[rgba(251,191,36,0.70)] border-[rgba(251,191,36,0.22)]",
  icon: "bg-[rgba(251,191,36,0.12)] text-[#fbbf24]",
  bar:  "from-[#fbbf24]/60 to-[#fbbf24]/5",
};

const accentMap: Record<NonNullable<BentoItem["accent"]>, typeof BLUE> = {
  blue:    BLUE,
  sky:     BLUE,
  purple:  BLUE,
  amber:   AMBER,
  emerald: BLUE,
  rose:    BLUE,
  none:    BLUE,
};

interface BentoGridProps {
  items: BentoItem[];
  className?: string;
}

export function BentoGrid({ items, className }: BentoGridProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-3", className)}>
      {items.map((item, index) => {
        const acc = accentMap[item.accent ?? "none"] ?? BLUE;
        const colClass = item.colSpan === 2 ? "md:col-span-2" : "col-span-1";

        const inner = (
          <motion.div
            whileHover={{ y: -2, transition: { duration: 0.18, ease: "easeOut" } }}
            whileTap={{ scale: 0.985 }}
            style={{
              background: "rgba(8,13,34,0.88)",
              border: "1px solid rgba(75,142,239,0.16)",
              borderRadius: 16,
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
            className={cn(
              "group relative p-4 overflow-hidden h-full cursor-pointer",
              "shadow-[0_2px_18px_rgba(0,0,0,0.30)] transition-shadow duration-300",
              acc.glow,
              item.hasPersistentHover && "-translate-y-0.5",
            )}
          >
            {/* Top hairline */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(75,142,239,0.30)] to-transparent pointer-events-none" />
            {/* Hover overlay */}
            <div className={cn(
              "absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300",
              "bg-gradient-to-br from-[rgba(75,142,239,0.05)] to-transparent",
              item.hasPersistentHover ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            )} />

            {/* Accent bar */}
            <div className={cn(
              "absolute top-0 left-4 right-4 h-[2px] rounded-full bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300",
              acc.bar
            )} />

            <div className="relative flex flex-col space-y-3">
              <div className="flex items-center justify-between">
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", acc.icon)}>
                  {item.icon}
                </div>
                {item.status && (
                  <span className={cn("text-[10px] font-semibold px-2.5 py-1 rounded-xl border", acc.tag)}>
                    {item.status}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <h3 className="text-[rgba(238,242,255,0.88)] text-base font-semibold leading-snug tracking-tight">
                  {item.title}
                  {item.meta && <span className="ml-2 text-xs text-[rgba(238,242,255,0.40)] font-normal">{item.meta}</span>}
                </h3>
                <p className="text-[13px] text-[rgba(238,242,255,0.46)] leading-relaxed">{item.description}</p>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {item.tags?.map((tag, i) => (
                    <span key={i} className={cn("text-[10px] px-2 py-0.5 rounded-lg border font-medium", acc.tag)}>
                      {tag}
                    </span>
                  ))}
                </div>
                {item.cta && (
                  <span className={cn(
                    "text-xs text-[#4b8eef] font-medium transition-all duration-200 group-hover:translate-x-0.5",
                    item.hasPersistentHover ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  )}>
                    {item.cta}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        );

        return item.href ? (
          <Link key={index} href={item.href} className={cn("block outline-none", colClass)}>
            {inner}
          </Link>
        ) : (
          <div key={index} className={colClass}>{inner}</div>
        );
      })}
    </div>
  );
}
