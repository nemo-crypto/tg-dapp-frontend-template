"use client";

import type { WebApp } from "telegram-web-app";
import { createContext, useContext } from "react";

export type TelegramSession = {
  webApp?: WebApp;
  initDataRaw?: string;
  tgId: number;
  startParam: string;
  launchParam?: string;
};

export const TelegramSessionContext = createContext<TelegramSession>({
  tgId: 0,
  startParam: "0",
});

export function useSession() {
  return useContext(TelegramSessionContext);
}
