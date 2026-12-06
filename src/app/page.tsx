"use client";

import Link from "next/link";
import { TonConnectButton, useTonAddress, useTonWallet } from "@tonconnect/ui-react";
import { Panel } from "@/components/Demo/Demo";
import { useSession } from "@/hooks/useSession";
import { LegacyLogin } from "@/components/Demo/LegacyLogin";

const demos = [
  { path: "/telegram", title: "Telegram APIs", text: "Launch, identity, theme, native buttons, sharing, permissions, storage and invoices." },
  { path: "/wallet", title: "TON wallet", text: "Inspect your account and try a Testnet self-transfer." },
  { path: "/task", title: "Tasks", text: "Complete sample tasks and see their points." },
  { path: "/daily", title: "Daily check-in", text: "Claim a local reward once per day." },
  { path: "/game", title: "Mini game", text: "Play a ten-second tap challenge and save your best score." },
  { path: "/top", title: "Leaderboard", text: "Sort sample scores and see your local score." },
  { path: "/invite", title: "Invites", text: "Generate and share a Telegram deep link with startapp." },
  { path: "/history", title: "Points history", text: "Review local activity or query the configured legacy backend." },
];

export default function Page() {
  const { webApp } = useSession();
  const wallet = useTonWallet();
  const address = useTonAddress();

  return (
    <main className="demo-page">
      <LegacyLogin />
      <header className="demo-hero">
        <p>{webApp ? `Telegram · ${webApp.platform}` : "Browser preview"}</p>
        <h1>Telegram Mini App<br /> & TON demos</h1>
        <p>Try the activity flows in a browser. Open the same app inside Telegram to test native features.</p>
      </header>
      <div className="demo-grid">
        {demos.map(({ path, title, text }) => (
          <Link className="demo-panel demo-link" key={path} href={path}>
            <h2>{title} <span aria-hidden="true">→</span></h2><p>{text}</p>
          </Link>
        ))}
      </div>
      <Panel title="TON wallet connection">
        <p>Connect a TON wallet to inspect its public address and network.</p>
        <TonConnectButton />
        {wallet && <p className="break-all">Network {wallet.account.chain} · {address}</p>}
      </Panel>
    </main>
  );
}
