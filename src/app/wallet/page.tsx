"use client";

import { useRef, useState } from "react";
import { TonConnectButton, useTonAddress, useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";

const testnet = "-3";
const amount = "10000000";

export default function WalletDemo() {
  const [ui] = useTonConnectUI();
  const wallet = useTonWallet();
  const address = useTonAddress();
  const inFlight = useRef(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  async function transfer() {
    const account = ui.account;
    if (!account || String(account.chain) !== testnet || inFlight.current) return;
    if (!address || wallet?.account.address !== account.address || wallet.account.chain !== account.chain) {
      setStatus("Wallet changed. Check the connected account and try again.");
      return;
    }
    inFlight.current = true;
    setSending(true);
    setStatus("Waiting for wallet confirmation…");
    try {
      await ui.sendTransaction({
        network: testnet,
        from: account.address,
        validUntil: Math.floor(Date.now() / 1000) + 300,
        messages: [{ address, amount }],
      });
      setStatus("Wallet returned a signed transaction. Check Testnet for confirmation.");
    } catch {
      setStatus("Wallet request cancelled or failed.");
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }

  return (
    <DemoPage title="TON wallet">
      <Panel title="Connect and inspect">
        <TonConnectButton />
        {wallet && <p className="break-all">Network {wallet.account.chain} · {address}</p>}
      </Panel>
      <Panel title="Testnet self-transfer">
        <p>Connect a TON Testnet wallet to send 0.01 test TON to the same wallet. The wallet displays the transfer and network fee for your approval.</p>
        <DemoButton disabled={String(wallet?.account.chain) !== testnet || !address || sending} onClick={transfer}>
          {sending ? "Waiting for wallet…" : "Open Testnet wallet confirmation"}
        </DemoButton>
        <p role="status">{status}</p>
      </Panel>
    </DemoPage>
  );
}
