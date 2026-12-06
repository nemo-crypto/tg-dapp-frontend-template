"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { readActivity, recordActivity } from "@/lib/activity";

function today() {
  return "daily-" + new Date().toLocaleDateString("en-CA");
}

export default function Daily() {
  const [claimed, setClaimed] = useState(false);
  useEffect(() => setClaimed(readActivity().some(record => record.id === today())), []);

  return (
    <DemoPage title="Daily check-in">
      <Panel title="Daily reward">
        <p>Claim 5 demo points per calendar day on this device.</p>
        <DemoButton disabled={claimed} onClick={() => {
          recordActivity(today(), "Daily check-in", 5);
          setClaimed(true);
        }}>{claimed ? "Claimed today" : "Claim 5 points"}</DemoButton>
      </Panel>
    </DemoPage>
  );
}
