"use client";

import { useState } from "react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { useSession } from "@/hooks/useSession";

export default function Invite() {
  const { webApp, tgId, launchParam } = useSession();
  const [message, setMessage] = useState("");
  const base = process.env.NEXT_PUBLIC_TMA_URL;
  let invite: URL | undefined;
  try {
    const url = new URL(base ?? "");
    if (url.origin === "https://t.me") {
      url.searchParams.set("startapp", tgId ? "ref_" + tgId : "demo_invite");
      invite = url;
    }
  } catch {
    // The preview can explain which environment variable is required.
  }
  const share = new URL("https://t.me/share/url");
  if (invite) {
    share.searchParams.set("url", invite.href);
    share.searchParams.set("text", process.env.NEXT_PUBLIC_SHARE_MSG || "Try this Telegram Mini App");
  }

  return (
    <DemoPage title="Invites">
      <Panel title="Referral deep link">
        <p>Launch parameter: {launchParam || "None"}</p>
        {invite ? <>
          <p className="break-all">{invite.href}</p>
          <div className="demo-actions">
            <DemoButton onClick={async () => {
              try {
                await navigator.clipboard.writeText(invite.href);
                setMessage("Invite copied.");
              } catch { setMessage("Select the invite link above to copy it."); }
            }}>Copy invite</DemoButton>
            {webApp ? <DemoButton onClick={() => webApp.openTelegramLink(share.href)}>Share to Telegram</DemoButton> :
              <a className="demo-button" href={share.href} target="_blank" rel="noreferrer">Share to Telegram</a>}
          </div>
        </> : <p>Set NEXT_PUBLIC_TMA_URL to your Mini App t.me link to enable sharing.</p>}
        <p role="status">{message}</p>
      </Panel>
    </DemoPage>
  );
}
