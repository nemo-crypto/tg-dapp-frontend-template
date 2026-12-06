"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { useSession } from "@/hooks/useSession";

const storageKey = "tg_template_demo";

export default function TelegramDemo() {
  const { webApp, initDataRaw, launchParam } = useSession();
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [verifyStatus, setVerifyStatus] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [nativeButtons, setNativeButtons] = useState(false);
  const [preparedId, setPreparedId] = useState("");
  const [invoice, setInvoice] = useState("");
  const [keyboardLaunch, setKeyboardLaunch] = useState(false);
  const [chatRequestId, setChatRequestId] = useState("");
  const support = (version: string) => Boolean(webApp?.isVersionAtLeast(version));

  useEffect(() => {
    setKeyboardLaunch(new URLSearchParams(window.location.search).get("launch") === "keyboard");
  }, []);

  useEffect(() => {
    if (!webApp || !nativeButtons) return;
    const back = () => router.push("/");
    const main = () => setStatus("Main button pressed.");
    const secondary = () => setNativeButtons(false);
    webApp.BackButton.onClick(back).show();
    webApp.MainButton.setText("Try main button").onClick(main).show();
    const hasSecondary = webApp.isVersionAtLeast("7.10");
    if (hasSecondary) webApp.SecondaryButton.setText("Hide buttons").onClick(secondary).show();
    return () => {
      webApp.BackButton.offClick(back).hide();
      webApp.MainButton.offClick(main).hide();
      if (hasSecondary) webApp.SecondaryButton.offClick(secondary).hide();
    };
  }, [nativeButtons, router, webApp]);

  async function verify() {
    if (!initDataRaw) return;
    setVerifying(true);
    try {
      const response = await fetch("/api/telegram/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: initDataRaw }),
      });
      const result = await response.json();
      setVerifyStatus(response.ok ? "Verified Telegram user " + result.userId : result.error);
    } catch {
      setVerifyStatus("Verification service unavailable.");
    } finally {
      setVerifying(false);
    }
  }

  function run(action: () => void) {
    try {
      setStatus("");
      action();
    } catch {
      setStatus("This action could not open. Check the Telegram client and input.");
    }
  }

  function openInvoice() {
    if (!webApp) return;
    const url = new URL(invoice);
    if (url.origin !== "https://t.me" || !/^\/(?:\$|invoice\/)[\w-]+$/.test(url.pathname)) {
      setStatus("Enter a Telegram invoice link from your own bot.");
      return;
    }
    webApp.openInvoice(url.href, result => setStatus("Invoice status: " + result));
  }

  return (
    <DemoPage title="Telegram API demos">
      <p>{webApp ? `Host ${webApp.platform} · Web App ${webApp.version}` : "Browser preview. Open this app in Telegram to try native controls."} · Start parameter {launchParam ?? "—"}</p>
      <Panel title="Launch data and identity">
        <p>Send Telegram’s original launch data to the server for signature and expiry validation.</p>
        <DemoButton disabled={!initDataRaw || verifying} onClick={verify}>{verifying ? "Verifying…" : "Verify Telegram launch"}</DemoButton>
        <p role="status">{verifyStatus}</p>
      </Panel>

      <Panel title="Viewport, buttons and feedback">
        <p>Toggle the native buttons or change viewport size. Secondary buttons require 7.10 and fullscreen requires 8.0.</p>
        <div className="demo-actions">
          <DemoButton disabled={!support("6.1")} aria-pressed={nativeButtons} onClick={() => setNativeButtons(value => !value)}>Toggle native buttons</DemoButton>
          <DemoButton disabled={!webApp} onClick={() => run(() => webApp?.expand())}>Expand</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.requestFullscreen())}>Fullscreen</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.exitFullscreen())}>Exit fullscreen</DemoButton>
          <DemoButton disabled={!support("6.1")} onClick={() => run(() => webApp?.HapticFeedback.impactOccurred("light"))}>Haptics</DemoButton>
          <DemoButton disabled={!support("6.2")} onClick={() => run(() => webApp?.showConfirm("Confirm this demo action?", ok => setStatus(ok ? "Confirmed." : "Cancelled.")))}>Confirm dialog</DemoButton>
        </div>
      </Panel>

      <Panel title="Sharing and device access">
        <div className="demo-actions">
          <DemoButton disabled={!support("7.8")} onClick={() => run(() => webApp?.shareToStory(new URL("/images/story.png", window.location.origin).href))}>Share story</DemoButton>
          <DemoButton disabled={!support("6.4")} onClick={() => run(() => webApp?.showScanQrPopup({ text: "Scan a QR code" }, text => {
            setStatus(`QR read successfully (${text.length} characters).`);
            webApp.closeScanQrPopup();
          }))}>Scan QR</DemoButton>
          <DemoButton disabled={!support("6.9")} onClick={() => run(() => webApp?.requestWriteAccess(ok => setStatus(ok ? "Bot messaging allowed." : "Messaging permission declined.")))}>Allow bot messages</DemoButton>
          <DemoButton disabled={!support("6.9")} onClick={() => run(() => webApp?.requestContact(ok => setStatus(ok ? "Contact shared with the bot." : "Contact sharing declined.")))}>Share contact</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.LocationManager.init(() => webApp.LocationManager.getLocation(value => setStatus(value ? "Location received." : "Location unavailable or declined."))))}>Request location</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.checkHomeScreenStatus(value => setStatus("Home screen status: " + value)))}>Check home screen</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.addToHomeScreen())}>Add to home screen</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.requestEmojiStatusAccess(ok => setStatus(ok ? "Emoji access granted." : "Emoji access declined.")))}>Request emoji access</DemoButton>
          <DemoButton disabled={!support("8.0")} onClick={() => run(() => webApp?.downloadFile({
            url: new URL("/telegram-demo.txt", window.location.origin).href,
            file_name: "telegram-demo.txt",
          }, ok => setStatus(ok ? "Download accepted." : "Download cancelled.")))}>Download sample</DemoButton>
          <DemoButton disabled={!webApp || !keyboardLaunch} onClick={() => run(() => webApp?.sendData('{"event":"template_demo"}'))}>Send sample to bot</DemoButton>
        </div>
        <label>Prepared message ID <input value={preparedId} onChange={event => setPreparedId(event.target.value)} /></label>
        <DemoButton disabled={!support("8.0") || !preparedId.trim()} onClick={() => run(() => webApp?.shareMessage(preparedId.trim(), ok => setStatus(ok ? "Message shared." : "Message not shared.")))}>Share prepared message</DemoButton>
        <label>Bot chat request ID <input value={chatRequestId} onChange={event => setChatRequestId(event.target.value)} /></label>
        <DemoButton disabled={!support("9.6") || !chatRequestId.trim()} onClick={() => run(() => webApp?.requestChat(chatRequestId.trim(), ok => setStatus(ok ? "Chat selected." : "Chat selection cancelled.")))}>Request chat</DemoButton>
      </Panel>

      <Panel title="Cloud, device and secure storage">
        <p>Write or read the same sample value. Only a dedicated demo key is used.</p>
        <div className="demo-actions">
          {([
            ["Cloud", "6.9", webApp?.CloudStorage],
            ["Device", "9.0", webApp?.DeviceStorage],
            ["Secure", "9.0", webApp?.SecureStorage],
          ] as const).map(([name, version, storage]) => (
            <div key={name} className="demo-actions" aria-label={name + " storage"}>
              <DemoButton disabled={!storage || !support(version)} onClick={() => run(() => storage?.setItem(storageKey, "demo value", (error, ok) => setStatus(error || (ok ? name + " value saved." : "Save declined."))))}>Save {name}</DemoButton>
              <DemoButton disabled={!storage || !support(version)} onClick={() => run(() => storage?.getItem(storageKey, (error, value) => setStatus(error || value || "No stored value.")))}>Read {name}</DemoButton>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Telegram Stars invoice">
        <p>Use an invoice from your own test bot. Fulfillment in a real app follows the server’s successful_payment update.</p>
        <label>Invoice link <input type="url" value={invoice} onChange={event => setInvoice(event.target.value)} placeholder="https://t.me/$…" /></label>
        <DemoButton disabled={!support("6.1") || !invoice.trim()} onClick={() => run(openInvoice)}>Open invoice</DemoButton>
      </Panel>
      <p className="demo-message" role="status" aria-live="polite">{status}</p>
    </DemoPage>
  );
}
