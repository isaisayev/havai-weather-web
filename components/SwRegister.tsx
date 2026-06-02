"use client";

import { useEffect } from "react";

export default function SwRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    // Yeni service worker idarəni ələ alanda səhifəni bir dəfə yenilə (avtomatik update)
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        reg.update();
        setInterval(() => reg.update(), 60_000);
      })
      .catch(() => {});
  }, []);

  return null;
}
