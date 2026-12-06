"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { readActivity, recordActivity } from "@/lib/activity";

export default function Game() {
  const [round, setRound] = useState({ end: 0, score: 0 });
  const [seconds, setSeconds] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => setBest(Math.max(0, ...readActivity().filter(item => item.id.startsWith("game-")).map(item => item.points))), []);
  useEffect(() => {
    if (!round.end) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((round.end - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining > 0) return;
      window.clearInterval(timer);
      recordActivity("game-" + round.end, "Tap challenge", round.score);
      setBest(previous => Math.max(previous, round.score));
      setRound(previous => ({ ...previous, end: 0 }));
    }, 100);
    return () => window.clearInterval(timer);
  }, [round]);

  return (
    <DemoPage title="Tap challenge">
      <Panel title="Ten-second round">
        <p>Time {seconds}s · Score {round.score} · Best {best}</p>
        {round.end ? <DemoButton onClick={() => {
          if (Date.now() < round.end) setRound(previous => ({ ...previous, score: previous.score + 1 }));
        }}>Tap</DemoButton> : <DemoButton onClick={() => {
          setSeconds(10);
          setRound({ end: Date.now() + 10000, score: 0 });
        }}>Start round</DemoButton>}
      </Panel>
    </DemoPage>
  );
}
