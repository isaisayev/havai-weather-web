"use client";

import { useState, useRef, useEffect, forwardRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useApp, AuthState, AppUser, ThemeName } from "@/lib/context";
import { t, Lang } from "@/lib/translations";
import {
  Home, Bookmark, Bot, MessageSquare,
  Crown, Globe, CloudSun, Lock,
  LogOut, User, ChevronDown, Zap, Sun, Moon, MoonStar, Check,
} from "lucide-react";
import NotificationBell from "@/components/NotificationBell";

type Tr = typeof t["az"];

/* ── Design tokens (CSS vars — gecə/gündüz rejimi) ───────────────────── */
const C = {
  text:    "var(--wm-text)",
  muted:   "var(--wm-muted)",
  dimmed:  "var(--wm-dim)",
  accent:  "#4b8eef",
  border:  "var(--wm-island-border)",
  card:    "var(--wm-island-bg)",
  premium: { text: "rgba(251,191,36,0.88)", border: "rgba(251,191,36,0.28)", bg: "rgba(251,191,36,0.10)" },
};

const coreNavItems = [
  { href: "/hava",       icon: Home,          key: "weather"  },
  { href: "/saved",      icon: Bookmark,      key: "saved" },
  { href: "/ai-meslehet",icon: Bot,           key: "aiAdvice" },
  { href: "/ai-chat",    icon: MessageSquare, key: "aiChat"   },
] as const;

const LOCKED_ROUTES = ["/ai-meslehet", "/ai-chat"];

/* ── Language toggle ─────────────────────────────────────────────────── */
const LANGS: { code: Lang; label: string }[] = [
  { code: "az", label: "Azərbaycan" },
  { code: "en", label: "English" },
  { code: "tr", label: "Türkçe" },
  { code: "ru", label: "Русский" },
];
function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <motion.button
        whileTap={{ scale: 0.88 }}
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer select-none"
        style={{ border: `1px solid ${C.border}`, color: open ? C.text : C.muted, background: open ? "rgba(75,142,239,0.10)" : "transparent" }}
        aria-label="Change language"
      >
        <Globe size={11} strokeWidth={2.2} />
        {lang.toUpperCase()}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Kənara klik bağlasın */}
            <div className="fixed inset-0 z-[290]" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.14 }}
              className="absolute right-0 top-full mt-2 z-[300] rounded-xl overflow-hidden min-w-[150px] py-1"
              style={{ background: C.card, border: `1px solid ${C.border}`, boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}
            >
              {LANGS.map(({ code, label }) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    onClick={() => { setLang(code); setOpen(false); }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 text-xs font-medium cursor-pointer transition-colors"
                    style={{ color: active ? "#93c5fd" : C.muted, background: active ? "rgba(75,142,239,0.10)" : "transparent" }}
                    onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "rgba(75,142,239,0.07)"; }}
                    onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                  >
                    <span><span className="uppercase opacity-50 mr-1.5">{code}</span>{label}</span>
                    {active && <Check size={12} strokeWidth={2.5} />}
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Theme toggle ────────────────────────────────────────────────────── */
function ThemeToggle({ theme, toggle }: { theme: ThemeName; toggle: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      onClick={toggle}
      className="flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-200 cursor-pointer"
      style={{ border: `1px solid ${C.border}`, color: C.muted, background: "transparent" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(75,142,239,0.10)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
      aria-label="Change theme"
    >
      {theme === "light"
        ? <Sun      size={13} strokeWidth={2} style={{ color: "#fbbf24" }} />
        : theme === "midnight"
          ? <MoonStar size={13} strokeWidth={2} style={{ color: "#818cf8" }} />
          : <Moon     size={13} strokeWidth={2} style={{ color: "#818cf8" }} />}
    </motion.button>
  );
}

/* ── Locked nav item ─────────────────────────────────────────────────── */
function LockedItem({ href, Icon, label, tooltip }: {
  href: string; Icon: React.ElementType; label: string; tooltip: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <Link href={href}>
        <motion.div
          whileTap={{ scale: 0.9 }}
          className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm cursor-pointer transition-colors duration-150 select-none"
          style={{ color: C.dimmed }}
        >
          <Icon size={15} strokeWidth={1.8} className="relative z-10" />
          <span className="relative z-10 font-medium leading-none">{label}</span>
          <Lock size={8} strokeWidth={2.5} className="relative z-10 ml-0.5" style={{ color: "rgba(251,191,36,0.55)" }} />
        </motion.div>
      </Link>
      <AnimatePresence>
        {hover && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.94 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 rounded-xl text-[11px] whitespace-nowrap z-[300] pointer-events-none"
            style={{
              background: C.card,
              border: `1px solid ${C.border}`,
              color: C.muted,
              boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
            }}
          >
            {tooltip}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Avatar dropdown ─────────────────────────────────────────────────── */
const AvatarDropdown = forwardRef<HTMLDivElement, {
  initials: string; user: AppUser | null; authState: AuthState;
  open: boolean; setOpen: (v: boolean) => void; tr: Tr; logout: () => void;
}>(function AvatarDropdown({ initials, user, authState, open, setOpen, tr, logout }, ref) {
  const isPremium = authState === "premium";

  return (
    <div ref={ref} className="relative">
      <motion.button
        whileTap={{ scale: 0.93 }}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-xl transition-all duration-200 cursor-pointer select-none"
        style={{ color: C.muted }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(75,142,239,0.08)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
      >
        <div className="w-7 h-7 rounded-full border flex items-center justify-center text-[11px] font-bold shrink-0"
          style={isPremium
            ? { background: C.premium.bg, borderColor: C.premium.border, color: C.premium.text }
            : { background: "rgba(75,142,239,0.12)", borderColor: "rgba(75,142,239,0.30)", color: C.accent }
          }>
          {initials}
        </div>
        <span className="text-sm font-medium hidden lg:block max-w-[80px] truncate" style={{ color: C.muted }}>
          {user?.name?.split(" ")[0]}
        </span>
        <ChevronDown size={11} strokeWidth={2.2}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          style={{ color: C.dimmed }} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full mt-2.5 w-54 rounded-2xl overflow-hidden z-[300]"
            style={{
              background: "rgba(8,13,34,0.96)",
              border: `1px solid ${C.border}`,
              boxShadow: "0 20px 48px rgba(0,0,0,0.60)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            <div className="px-4 py-3.5" style={{ borderBottom: `1px solid ${C.border}` }}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full border flex items-center justify-center text-xs font-bold shrink-0"
                  style={isPremium
                    ? { background: C.premium.bg, borderColor: C.premium.border, color: C.premium.text }
                    : { background: "rgba(75,142,239,0.12)", borderColor: "rgba(75,142,239,0.30)", color: C.accent }
                  }>
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold truncate" style={{ color: C.text }}>{user?.name}</div>
                  <div className="text-[11px] truncate mt-0.5" style={{ color: C.dimmed }}>{user?.email}</div>
                </div>
              </div>
              {isPremium && (
                <div className="flex items-center gap-1.5 mt-2.5 px-2.5 py-1 rounded-lg w-fit"
                  style={{ background: C.premium.bg, border: `1px solid ${C.premium.border}` }}>
                  <Zap size={9} strokeWidth={2.5} style={{ color: C.premium.text }} />
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: C.premium.text }}>Premium</span>
                </div>
              )}
            </div>

            <div className="py-1.5 px-1.5 space-y-0.5">
              <Link href="/profil" onClick={() => setOpen(false)}>
                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-pointer"
                  style={{ color: C.muted }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(75,142,239,0.08)"; e.currentTarget.style.color = C.text; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.muted; }}>
                  <User size={13} strokeWidth={2} />
                  {tr.myAccount}
                </div>
              </Link>

              {authState === "free" && (
                <Link href="/premium" onClick={() => setOpen(false)}>
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-pointer"
                    style={{ color: C.premium.text }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = C.premium.bg; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
                    <Crown size={13} strokeWidth={2} />
                    {tr.upgrade}
                  </div>
                </Link>
              )}

              <button
                onClick={() => { logout(); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-pointer"
                style={{ color: C.dimmed }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.09)"; e.currentTarget.style.color = "rgba(252,165,165,0.9)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.dimmed; }}
              >
                <LogOut size={13} strokeWidth={2} />
                {tr.logout}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

/* ── Main Navbar ─────────────────────────────────────────────────────── */
export default function Navbar() {
  const { lang, setLang, theme, toggleTheme, authState, user, logout } = useApp();
  const tr = t[lang];
  const pathname = usePathname();
  const router = useRouter();
  const [avatarOpen, setAvatarOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => { setAvatarOpen(false); }, [pathname]);

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  if (pathname === "/auth" || pathname === "/") return null;

  const visibleNav = authState === "guest"
    ? coreNavItems.filter((i) => ["/hava", "/proqnoz"].includes(i.href))
    : coreNavItems;

  return (
    <div className="fixed top-0 left-0 right-0 z-[200] flex justify-center px-4 py-3">
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-4xl glass-island rounded-2xl px-4 h-14 flex items-center justify-between gap-2"
      >
        {/* Logo */}
        <Link href={authState === "guest" ? "/" : "/hava"} className="shrink-0 outline-none">
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-2.5 select-none"
          >
            <motion.div
              animate={{ rotate: [0, 6, -6, 0] }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", repeatDelay: 2 }}
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: "linear-gradient(135deg,#4b8eef 0%,#818cf8 55%,#22d3ee 100%)", boxShadow: "0 0 16px rgba(75,142,239,0.44)" }}
            >
              <CloudSun size={16} className="text-white" strokeWidth={1.8} />
            </motion.div>
            <span className="text-[17px] hidden sm:block font-bold tracking-tight" style={{ color: C.text, fontFamily: "var(--font-playfair), serif" }}>
              HAVAİ
            </span>
          </motion.div>
        </Link>

        {/* ── Desktop center nav ── */}
        <div className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
          {visibleNav.map(({ href, icon: Icon, key }) => {
            const isActive = pathname === href;
            const locked = authState !== "premium" && LOCKED_ROUTES.includes(href);
            const label = tr[key as keyof typeof tr] as string;

            if (locked) {
              return <LockedItem key={href} href={href} Icon={Icon} label={label} tooltip={tr.lockedTooltip} />;
            }

            return (
              <Link key={href} href={href} className="outline-none">
                <motion.div
                  whileTap={{ scale: 0.91 }}
                  className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm cursor-pointer transition-colors duration-150 select-none"
                  style={{ color: isActive ? C.text : C.muted }}
                >
                  <AnimatePresence>
                    {isActive && (
                      <motion.span
                        key="pill"
                        layoutId="nav-pill"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
                        className="absolute inset-0 rounded-xl"
                        style={{ background: "rgba(75,142,239,0.14)", border: `1px solid rgba(75,142,239,0.28)` }}
                      />
                    )}
                  </AnimatePresence>
                  <Icon size={15} className="relative z-10" strokeWidth={isActive ? 2.2 : 1.8} />
                  <span className="relative z-10 font-medium leading-none">{label}</span>
                </motion.div>
              </Link>
            );
          })}
        </div>

        {/* ── Desktop right ── */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <NotificationBell />
          <LangToggle lang={lang} setLang={setLang} />

          {authState === "guest" ? (
            <>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/auth")}
                className="px-3.5 py-2 rounded-xl text-sm font-medium cursor-pointer transition-all duration-200"
                style={{ color: C.muted }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(75,142,239,0.08)"; e.currentTarget.style.color = C.text; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.muted; }}
              >
                {tr.login}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/auth")}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200"
                style={{ border: `1px solid rgba(75,142,239,0.30)`, color: C.text, background: "transparent" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(75,142,239,0.12)"; e.currentTarget.style.borderColor = "rgba(75,142,239,0.50)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(75,142,239,0.30)"; }}
              >
                {tr.register}
              </motion.button>
            </>
          ) : (
            <AvatarDropdown
              ref={avatarRef}
              initials={initials}
              user={user}
              authState={authState}
              open={avatarOpen}
              setOpen={setAvatarOpen}
              tr={tr}
              logout={logout}
            />
          )}
        </div>

        {/* ── Mobile right ── */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <NotificationBell />
          <LangToggle lang={lang} setLang={setLang} />
        </div>
      </motion.nav>
    </div>
  );
}
