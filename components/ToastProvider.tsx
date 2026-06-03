"use client";

import { Toast } from "@base-ui/react/toast";
import { X, CheckCircle, AlertTriangle, Info, XCircle } from "lucide-react";
import { toastManager, type ToastData, type ToastType } from "@/lib/toast";
import { cn } from "@/lib/utils";

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle   size={16} className="text-emerald-400 shrink-0" />,
  error:   <XCircle       size={16} className="text-red-400    shrink-0" />,
  warning: <AlertTriangle size={16} className="text-amber-400  shrink-0" />,
  info:    <Info          size={16} className="text-sky-400    shrink-0" />,
};

const borders: Record<ToastType, string> = {
  success: "rgba(52,211,153,0.25)",
  error:   "rgba(248,113,113,0.25)",
  warning: "rgba(251,191,36,0.25)",
  info:    "rgba(56,189,248,0.25)",
};

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const manager = Toast.useToastManager<ToastData>();

  return (
    <Toast.Provider toastManager={toastManager}>
      {children}
      <Toast.Portal>
        <Toast.Viewport
          className="fixed bottom-24 right-4 z-[9999] flex flex-col gap-2 w-80 pointer-events-none"
        />
        {manager.toasts.map((t) => {
          const type: ToastType = t.data?.type ?? "info";
          return (
            <Toast.Root
              key={t.id}
              toast={t}
              className={cn(
                "pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3.5 shadow-2xl",
                "data-[ending-style]:translate-x-2 data-[ending-style]:opacity-0",
                "data-[starting-style]:translate-x-2 data-[starting-style]:opacity-0",
                "transition-all duration-300"
              )}
              style={{
                background: "rgba(8,13,34,0.95)",
                border: `1px solid ${borders[type]}`,
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
              }}
            >
              {icons[type]}
              <div className="flex-1 min-w-0">
                {t.data?.title && (
                  <Toast.Title className="text-sm font-semibold text-white/90 leading-tight">
                    {t.data.title}
                  </Toast.Title>
                )}
                {t.data?.description && (
                  <Toast.Description className="text-xs text-white/50 mt-0.5 leading-relaxed">
                    {t.data.description}
                  </Toast.Description>
                )}
              </div>
              <Toast.Close className="text-white/30 hover:text-white/70 transition-colors cursor-pointer shrink-0 mt-0.5">
                <X size={13} />
              </Toast.Close>
            </Toast.Root>
          );
        })}
      </Toast.Portal>
    </Toast.Provider>
  );
}
