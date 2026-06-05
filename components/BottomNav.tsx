"use client";

import React from "react";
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
  const [keyboardOpen, setKeyboardOpen] = React.useState(false);

  // Mobil klaviatura açıldıqda BottomNav-ı gizlət — input-u örtməmək üçün.
  // visualViewport hündürlüyü azalanda klaviatura açılıb deməkdir.
  React.useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const threshold = window.screen.height * 0.15; // ekranın 15%-dən çox azalsa klaviatura
    const onResize = () => setKeyboardOpen(window.screen.height - vv.height > threshold);
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  if (HIDE_ON.includes(pathname)) return null;
  if (keyboardOpen) return null;

  const tabs = getTabs(authState);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div
        className="flex items-stretch justify-around"
        style={{
          background: "var(--wm-island-bg)",
          borderTop: "1px solid var(--wm-island-border)",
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
                {/* Active indicator — mavi xətt (desktop ilə eyni) */}
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-pip"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 h-[2px] rounded-full"
                    style={{ width: 24, background: "#4b8eef" }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.38 }}
                  />
                )}

                {/* Icon */}
                <div className="relative">
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.2 : 1.5}
                    style={{
                      color: isActive ? "#4b8eef" : "var(--wm-dim)",
                      transition: "color 0.18s",
                    }}
                  />
                  {locked && (
                    <Lock
                      size={8}
                      strokeWidth={2.5}
                      className="absolute -top-0.5 -right-1"
                      style={{ color: "rgba(251,191,36,0.80)" }}
                    />
                  )}
                </div>

                {/* Label */}
                <span
                  className="text-[9.5px] font-semibold leading-none tracking-wide"
                  style={{
                    color: isActive ? "#4b8eef" : "var(--wm-dim)",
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
