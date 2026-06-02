"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, X } from "lucide-react";
import { useApp } from "@/lib/context";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const { lang } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setDeferredPrompt(null);
  }

  const show = !!deferredPrompt && !dismissed;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="fixed bottom-5 left-4 right-4 z-50 max-w-sm mx-auto"
        >
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-2xl backdrop-blur-2xl shadow-2xl"
            style={{
              background: "oklch(0.14 0.028 258 / 0.92)",
              border: "1px solid rgba(255,255,255,0.10)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
            }}
          >
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/20 flex items-center justify-center shrink-0">
              <Download size={16} className="text-sky-400" strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white/90 text-sm font-semibold">HAVAİ</p>
              <p className="text-white/40 text-xs truncate">
                {lang === "az" ? "Tətbiqi yükləyin" : "Install the app"}
              </p>
            </div>
            <button
              onClick={handleInstall}
              className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold transition-colors duration-200 cursor-pointer shrink-0"
            >
              {lang === "az" ? "Yüklə" : "Install"}
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="text-white/30 hover:text-white/60 transition-colors duration-200 cursor-pointer shrink-0"
            >
              <X size={15} strokeWidth={2} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
