"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";

const FULL_BLEED = ["/"];
const NO_BOTTOM_NAV = ["/", "/auth", "/sso-callback"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const fullBleed  = FULL_BLEED.includes(pathname);
  const hasBottomNav = !NO_BOTTOM_NAV.includes(pathname);

  return (
    <>
      <Navbar />
      {fullBleed ? (
        children
      ) : (
        <main className={`pt-20 md:pt-22 min-h-screen ${hasBottomNav ? "pb-24 md:pb-8" : "pb-8"}`}>
          <div className="max-w-5xl mx-auto px-4 py-6">{children}</div>
        </main>
      )}
      <BottomNav />
    </>
  );
}
