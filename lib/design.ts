import type React from "react";

export const FJ = "var(--font-jakarta), ui-sans-serif, sans-serif";
export const FV = "var(--font-varela), var(--font-jakarta), ui-sans-serif, sans-serif";

export const C = {
  text:   "var(--wm-text)",
  muted:  "var(--wm-muted)",
  dim:    "var(--wm-dim)",
  accent: "#4b8eef",
  grad:   "linear-gradient(135deg,#4b8eef 0%,#818cf8 55%,#22d3ee 100%)",
  border: "var(--wm-glass-border)",
  amber:  "#fbbf24",
} as const;

export function glass(extra?: React.CSSProperties): React.CSSProperties {
  return {
    background:          "var(--wm-glass-bg)",
    backdropFilter:      "blur(20px)",
    WebkitBackdropFilter:"blur(20px)",
    border:              "1px solid var(--wm-glass-border)",
    borderRadius:        20,
    boxShadow:           "var(--wm-shadow)",
    fontFamily:          FJ,
    ...extra,
  };
}
