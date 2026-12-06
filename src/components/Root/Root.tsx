"use client";

import { type PropsWithChildren, useEffect, useState } from "react";
import Script from "next/script";
import { TonConnectUIProvider } from "@tonconnect/ui-react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ErrorPage } from "@/components/ErrorPage";
import Loading from "@/components/Loading";
import { TelegramSessionContext } from "@/hooks/useSession";

export function Root({ children }: PropsWithChildren) {
  const [scriptState, setScriptState] = useState<"loading" | "timeout" | "ready" | "error">("loading");

  // Keep the browser preview usable when a network policy blocks Telegram's script.
  useEffect(() => {
    const timer = window.setTimeout(() => setScriptState(previous => previous === "loading" ? "timeout" : previous), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={() => setScriptState("ready")}
        onError={() => setScriptState("error")}
      />
      {scriptState !== "loading" ? (
        <ErrorBoundary fallback={ErrorPage}>
          <RootInner>{children}</RootInner>
        </ErrorBoundary>
      ) : <Loading />}
    </>
  );
}

export function RootInner({ children }: PropsWithChildren) {
  const candidate = window.Telegram?.WebApp;
  const webApp = candidate && (candidate.platform !== "unknown" || candidate.initData) ? candidate : undefined;
  const launchParam = webApp?.initDataUnsafe?.start_param;
  const tgId = webApp?.initDataUnsafe?.user?.id ?? 0;
  const startParam = /^ref_(\d+)$/.exec(launchParam ?? "")?.[1] ?? "0";
  const [appearance, setAppearance] = useState(webApp?.colorScheme ?? "light");
  const debug = process.env.NODE_ENV === "development" && launchParam === "debug";

  useEffect(() => {
    if (!webApp) return;
    webApp.ready();
    const syncTheme = () => setAppearance(webApp.colorScheme);
    syncTheme();
    webApp.onEvent("themeChanged", syncTheme);
    return () => webApp.offEvent("themeChanged", syncTheme);
  }, [webApp]);

  useEffect(() => {
    if (!debug) return;
    let cancelled = false;
    let consoleInstance: { destroy: () => void } | undefined;
    import("eruda").then(({ default: eruda }) => {
      if (cancelled) return;
      eruda.init();
      consoleInstance = eruda;
    }).catch(() => {
      // An optional debugger failing to load must not block the app.
    });
    return () => {
      cancelled = true;
      consoleInstance?.destroy();
    };
  }, [debug]);

  return (
    <TelegramSessionContext.Provider value={{ webApp, initDataRaw: webApp?.initData, tgId, startParam, launchParam }}>
      <TonConnectUIProvider manifestUrl={new URL("/tonconnect-manifest.json", window.location.origin).href}>
        <div data-telegram-theme={appearance}>{children}</div>
      </TonConnectUIProvider>
    </TelegramSessionContext.Provider>
  );
}
