"use client";

import { useEffect } from "react";
import { toast } from "react-toastify";
import { useSession } from "@/hooks/useSession";
import fetcher from "@/utils/fetch/client/fetcher";

export function LegacyLogin() {
  const { initDataRaw, tgId, startParam } = useSession();

  useEffect(() => {
    if (!initDataRaw || !tgId || process.env.NEXT_PUBLIC_LEGACY_RPC !== "1") return;
    if (localStorage.getItem("token") && localStorage.getItem("tgId") === String(tgId) &&
        Number(localStorage.getItem("refreshTokenExpireAt")) * 1000 > Date.now()) return;

    if (localStorage.getItem("tgId") !== String(tgId)) {
      for (const key of ["token", "refreshToken", "refreshTokenExpireAt", "tgId"]) {
        localStorage.removeItem(key);
      }
    }

    let active = true;
    fetcher.post("user_login", { refTgUserId: Number(startParam) }, initDataRaw)
      .then(response => {
        if (!active) return;
        const result = response.json?.result;
        if (response.status !== 200 || !result?.success) {
          toast.error("Could not start the backend session. Reopen from Telegram to try again.");
          return;
        }
        const { token, refreshToken, refreshTokenExpireAt } = result.data;
        localStorage.setItem("token", token);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("refreshTokenExpireAt", refreshTokenExpireAt);
        localStorage.setItem("tgId", String(tgId));
      })
      .catch(() => { if (active) toast.error("Backend session unavailable."); });
    return () => { active = false; };
  }, [initDataRaw, startParam, tgId]);

  return null;
}
