"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SSOCallback() {
  const router = useRouter();
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    async function handle() {
      const url = new URL(window.location.href);
      const hashStr = window.location.hash.startsWith("#")
        ? window.location.hash.substring(1)
        : "";
      const hashParams = new URLSearchParams(hashStr);

      const oauthErr =
        url.searchParams.get("error_description") ||
        url.searchParams.get("error") ||
        hashParams.get("error_description") ||
        hashParams.get("error");

      if (oauthErr) {
        setErrMsg(oauthErr);
        setTimeout(() => router.replace("/auth"), 2500);
        return;
      }

      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");

      if (!accessToken || !refreshToken) {
        router.replace("/auth");
        return;
      }

      // Rəsmi Supabase metodu — sessiyanı düzgün qurur və saxlayır (yenilənə bilən)
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      // URL-dən token-ləri təmizlə
      window.history.replaceState({}, "", "/sso-callback");

      if (error) {
        setErrMsg(error.message);
        setTimeout(() => router.replace("/auth"), 2500);
        return;
      }

      router.replace("/hava");
    }

    handle();
  }, [router]);

  const isAz =
    typeof window !== "undefined" && navigator.language.startsWith("az");

  return (
    <div className="fixed inset-0 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {errMsg ? (
          <>
            <div className="text-red-300/90 text-sm mb-2">
              {isAz ? "Giriş alınmadı" : "Sign-in failed"}
            </div>
            <div className="text-white/40 text-xs">{errMsg}</div>
          </>
        ) : (
          <div className="text-white/40 text-sm">
            {isAz ? "Yüklənir..." : "Loading..."}
          </div>
        )}
      </div>
    </div>
  );
}
