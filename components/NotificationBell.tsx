"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellOff, X, CheckCheck } from "lucide-react";
import { useApp } from "@/lib/context";
import Link from "next/link";

const STORAGE_KEY = "havai_notif_inbox";
const MAX_NOTIFS  = 30;

export interface InboxNotif {
  id:    string;
  title: string;
  body:  string;
  tag:   string;
  time:  string;
  read:  boolean;
}

function loadInbox(): InboxNotif[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"); }
  catch { return []; }
}

function saveInbox(items: InboxNotif[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_NOTIFS)));
}

function tagIcon(tag: string) {
  const map: Record<string, string> = {
    rain: "🌧️", storm: "⛈️", cold: "🥶", heat: "🌡️",
    morning: "☀️", uv: "🔆", aqi: "💨", havai: "🔔",
  };
  return map[tag] ?? "🔔";
}

function timeAgo(iso: string, az: boolean): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)   return az ? "İndicə" : "Just now";
  if (diff < 3600) return az ? `${Math.floor(diff/60)} dəq` : `${Math.floor(diff/60)}m ago`;
  if (diff < 86400)return az ? `${Math.floor(diff/3600)} saat` : `${Math.floor(diff/3600)}h ago`;
  return az ? `${Math.floor(diff/86400)} gün` : `${Math.floor(diff/86400)}d ago`;
}

const C = {
  border: "var(--wm-island-border)",
  muted:  "var(--wm-muted)",
  text:   "var(--wm-text)",
};

export default function NotificationBell() {
  const { authState, lang } = useApp();
  const az = lang === "az";

  const [inbox, setInbox]   = useState<InboxNotif[]>([]);
  const [open, setOpen]     = useState(false);
  const panelRef            = useRef<HTMLDivElement>(null);
  const btnRef              = useRef<HTMLButtonElement>(null);

  // localStorage-dən yüklə
  useEffect(() => { setInbox(loadInbox()); }, []);

  // SW-dən gələn mesajları dinlə
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const handler = (event: MessageEvent) => {
      if (event.data?.type !== "PUSH_RECEIVED") return;
      const notif: InboxNotif = {
        id:    crypto.randomUUID(),
        title: event.data.title,
        body:  event.data.body,
        tag:   event.data.tag,
        time:  event.data.time,
        read:  false,
      };
      setInbox((prev) => {
        const updated = [notif, ...prev].slice(0, MAX_NOTIFS);
        saveInbox(updated);
        return updated;
      });
    };

    navigator.serviceWorker.addEventListener("message", handler);
    return () => navigator.serviceWorker.removeEventListener("message", handler);
  }, []);

  // Panel xaricinə klik → bağla
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        btnRef.current   && !btnRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const unread = inbox.filter((n) => !n.read).length;

  const markAllRead = () => {
    const updated = inbox.map((n) => ({ ...n, read: true }));
    setInbox(updated);
    saveInbox(updated);
  };

  const markRead = (id: string) => {
    const updated = inbox.map((n) => n.id === id ? { ...n, read: true } : n);
    setInbox(updated);
    saveInbox(updated);
  };

  const remove = (id: string) => {
    const updated = inbox.filter((n) => n.id !== id);
    setInbox(updated);
    saveInbox(updated);
  };

  if (authState === "guest") return null;

  return (
    <div className="relative">
      {/* ── Bell düyməsi ── */}
      <motion.button
        ref={btnRef}
        whileTap={{ scale: 0.88 }}
        onClick={() => { setOpen((o) => !o); if (!open && unread > 0) markAllRead(); }}
        className="relative flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-200 cursor-pointer"
        style={{ border: `1px solid ${C.border}`, color: C.muted, background: "transparent" }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(75,142,239,0.10)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
        aria-label="Notifications"
      >
        <Bell size={13} strokeWidth={2} />

        {/* Sayac badge */}
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 rounded-full flex items-center justify-center text-[9px] font-bold text-white z-10"
            style={{ background: "linear-gradient(135deg,#ef4444,#f97316)" }}
          >
            {unread > 99 ? "99+" : unread}
          </motion.span>
        )}
      </motion.button>

      {/* ── Panel ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full mt-2.5 w-80 rounded-2xl overflow-hidden z-[300]"
            style={{
              background: "rgba(8,13,34,0.97)",
              border: "1px solid rgba(75,142,239,0.18)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              boxShadow: "0 16px 48px rgba(0,0,0,0.55)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: "rgba(255,255,255,0.07)" }}>
              <span className="text-sm font-semibold" style={{ color: "rgba(238,242,255,0.90)" }}>
                {az ? "Bildirişlər" : "Notifications"}
              </span>
              <div className="flex items-center gap-1.5">
                {inbox.some((n) => !n.read) && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-[11px] cursor-pointer transition-colors"
                    style={{ color: "rgba(147,197,253,0.75)" }}
                  >
                    <CheckCheck size={12} />
                    {az ? "Hamısını oxu" : "Mark all read"}
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto">
              {inbox.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8">
                  <BellOff size={22} style={{ color: "rgba(255,255,255,0.18)" }} />
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.30)" }}>
                    {az ? "Bildiriş yoxdur" : "No notifications yet"}
                  </p>
                </div>
              ) : (
                inbox.map((notif) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative flex items-start gap-3 px-4 py-3 border-b cursor-pointer transition-all"
                    style={{
                      borderColor: "rgba(255,255,255,0.05)",
                      background: notif.read ? "transparent" : "rgba(75,142,239,0.05)",
                    }}
                    onClick={() => markRead(notif.id)}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = notif.read ? "transparent" : "rgba(75,142,239,0.05)"; }}
                  >
                    {/* Oxunmamış nöqtə */}
                    {!notif.read && (
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
                        style={{ background: "#4b8eef" }} />
                    )}

                    <span className="text-base shrink-0 mt-0.5">{tagIcon(notif.tag)}</span>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold leading-tight truncate"
                        style={{ color: "rgba(238,242,255,0.88)" }}>
                        {notif.title}
                      </p>
                      <p className="text-xs mt-0.5 leading-relaxed line-clamp-2"
                        style={{ color: "rgba(255,255,255,0.45)" }}>
                        {notif.body}
                      </p>
                      <p className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.25)" }}>
                        {timeAgo(notif.time, az)}
                      </p>
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); remove(notif.id); }}
                      className="shrink-0 mt-0.5 cursor-pointer transition-colors"
                      style={{ color: "rgba(255,255,255,0.20)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(252,165,165,0.80)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.20)"; }}
                    >
                      <X size={12} />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
              <Link href="/profil" onClick={() => setOpen(false)}>
                <p className="text-xs text-center cursor-pointer transition-colors"
                  style={{ color: "rgba(147,197,253,0.70)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(147,197,253,1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(147,197,253,0.70)"; }}>
                  {az ? "Bildiriş ayarları →" : "Notification settings →"}
                </p>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
