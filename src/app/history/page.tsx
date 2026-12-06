"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { useSession } from "@/hooks/useSession";
import { readActivity, type Activity } from "@/lib/activity";
import fetcher from "@/utils/fetch/client/fetcher";

type RemoteRecord = { recordCodeMsg: string; changePoints: number };

export default function History() {
  const { initDataRaw, tgId } = useSession();
  const [local, setLocal] = useState<Activity[]>([]);
  const [remote, setRemote] = useState<RemoteRecord[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => setLocal(readActivity()), []);

  async function loadHistory() {
    if (!initDataRaw || busy) return;
    if (localStorage.getItem("tgId") !== String(tgId) || !localStorage.getItem("token")) {
      setMessage("Open the demo catalog to start the backend session, then try again.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetcher.post("point_getList", { pageNum: page, pageSize: 10 }, initDataRaw);
      const result = response.json?.result;
      if (response.status !== 200 || !result?.success || !Array.isArray(result.data?.dataList)) {
        setMessage("Could not load the points history. Try again.");
        return;
      }
      const records = [...remote, ...result.data.dataList];
      setRemote(records);
      setHasMore(result.data.dataList.length > 0 && records.length < result.data.totalCount);
      setPage(page + 1);
    } catch {
      setMessage("The backend is unavailable.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DemoPage title="Points history">
      <Panel title="This browser">
        {local.length ? <ul>{local.map(item => <li key={item.id}>{item.title} · +{item.points} points</li>)}</ul> :
          <p>Complete a task, check in or play a round to create your first record.</p>}
      </Panel>
      {initDataRaw && process.env.NEXT_PUBLIC_LEGACY_RPC === "1" && <Panel title="Backend points">
        {remote.length > 0 && <ul>{remote.map((item, index) => <li key={index}>{item.recordCodeMsg} · {item.changePoints}</li>)}</ul>}
        {hasMore && <DemoButton disabled={busy} onClick={loadHistory}>{busy ? "Loading…" : "Load records"}</DemoButton>}
        {!hasMore && <p>{remote.length ? "All records loaded." : "No records yet."}</p>}
        <p role="status">{message}</p>
      </Panel>}
    </DemoPage>
  );
}
