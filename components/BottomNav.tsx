"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home, CalendarDays, Bot, Crown, User,
  MessageSquare, LogIn, Lock,
} from "lucide-react";
import { useApp } from "@/lib/context";

const HIDE_ON = ["/", "/auth", "/sso-callback"];
const LOCKED_ROUTES = ["/ai-meslehet", "/ai-chat"];

type TabItem = {
  href: string;
  icon: React.ElementType;
  labelAz: string;
  labelEn: string;
};

function getTabs(authState: string): TabItem[] {
  const hava:    TabItem = { href: "/hava",        icon: Home,           labelAz: "Hava",    labelEn: "Weather"  };
  const proqnoz: TabItem = { href: "/proqnoz",     icon: CalendarDays,   labelAz: "Proqnoz", labelEn: "Forecast" };
  const ai:      TabItem = { href: "/ai-meslehet", icon: Bot,            labelAz: "AI",      labelEn: "AI"       };
  const chat:    TabItem = { href: "/ai-chat",      icon: MessageSquare,  labelAz: "Söhbət",  labelEn: "Chat"     };
  const premium: TabItem = { href: "/premium",     icon: Crown,          labelAz: "Premium", labelEn: "Premium"  };
  const profil:  TabItem = { href: "/profil",      icon: User,           labelAz: "Profil",  labelEn: "Profile"  };
  const giris:   TabItem = { href: "/auth",        icon: LogIn,          labelAz: "Giriş",   labelEn: "Sign In"  };

  if (authState === "premium") return [hava, proqnoz, ai, chat, profil];
  if (authState === "free")    return [hava, proqnoz, ai, premium, profil];
  /* guest */                  return [hava, proqnoz, ai, premium, giris];
}

export default function BottomNav() {
  const pathname  = usePathname();
  const { lang, authState } = useApp();

  if (HIDE_ON.includes(pathname)) return null;

  const tabs = getTabs(authState);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div
        className="flex items-stretch justify-around"
        style={{
          background: "rgba(8,13,34,0.94)",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          backdropFilter: "blur(28px)",
          WebkitBackdropFilter: "blur(28px)",
          paddingTop: "0.5rem",
          paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))",
        }}
      >
        {tabs.map(({ href, icon: Icon, labelAz, labelEn }) => {
          const isActive = pathname === href;
          const label    = lang === "az" ? labelAz : labelEn;
          const locked   = authState !== "premium" && LOCKED_ROUTES.includes(href);

          return (
            <Link key={href} href={href} className="flex-1 outline-none">
              <motion.div
                whileTap={{ scale: 0.84 }}
                transition={{ duration: 0.12 }}
                className="flex flex-col items-center gap-[3px] py-1 relative select-none"
              >
                {/* Active indicator — amber line on top */}
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-pip"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 h-[2px] rounded-full"
                    style={{ width: 24, background: "#d49653" }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.38 }}
                  />
                )}

                {/* Icon */}
                <div className="relative">
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.2 : 1.5}
                    style={{
                      color: isActive
                        ? "#d49653"
                        : "rgba(255,255,255,0.35)",
                      transition: "color 0.18s",
                    }}
                  />
                  {locked && (
                    <Lock
                      size={8}
                      strokeWidth={2.5}
                      className="absolute -top-0.5 -right-1"
                      style={{ color: "rgba(212,150,83,0.75)" }}
                    />
                  )}
                </div>

                {/* Label */}
                <span
                  className="text-[9.5px] font-semibold leading-none tracking-wide"
                  style={{
                    color: isActive
                      ? "rgba(212,150,83,0.90)"
                      : "rgba(255,255,255,0.30)",
                    transition: "color 0.18s",
                  }}
                >
                  {label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
