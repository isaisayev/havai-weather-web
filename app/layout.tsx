import type { Metadata, Viewport } from "next";
import { Playfair_Display, Nunito, Varela_Round, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/context";
import AppShell from "@/components/AppShell";
import WeatherBackground from "@/components/WeatherBackground";
import ThemeApplier from "@/components/ThemeApplier";
import SwRegister from "@/components/SwRegister";
import InstallPrompt from "@/components/InstallPrompt";
import ToastProvider from "@/components/ToastProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

const varelaRound = Varela_Round({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-varela",
});

// Plus Jakarta Sans — Dribbble dashboard font (UI UX Pro Max skill recommendation)
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "HAVAİ — AI Hava Assistanı",
  description: "AI dəstəkli fərdiləşdirilmiş hava proqnozu tətbiqi",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "HAVAİ",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0ea5e9",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" suppressHydrationWarning className={`dark ${playfair.variable} ${nunito.variable} ${varelaRound.variable} ${jakarta.variable}`}>
      <body style={{ fontFamily: "var(--font-jakarta), var(--font-nunito), ui-sans-serif, sans-serif" }} suppressHydrationWarning>
        <AppProvider>
          <ToastProvider>
            <ThemeApplier />
            <WeatherBackground>
              <AppShell>{children}</AppShell>
            </WeatherBackground>
            <InstallPrompt />
          </ToastProvider>
        </AppProvider>
        <SwRegister />
      </body>
    </html>
  );
}
