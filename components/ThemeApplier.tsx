"use client";

import { useEffect } from "react";
import { useApp } from "@/lib/context";

export default function ThemeApplier() {
  const { theme } = useApp();

  useEffect(() => {
    const html = document.documentElement;
    // midnight = dark + qara fon override → hər iki class əlavə olunur
    html.classList.toggle("dark", theme === "dark" || theme === "midnight");
    html.classList.toggle("midnight", theme === "midnight");
  }, [theme]);

  return null;
}
