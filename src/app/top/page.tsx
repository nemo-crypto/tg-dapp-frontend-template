"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { readActivity } from "@/lib/activity";

export default function Leaderboard() {
  const [points, setPoints] = useState(0);
  const [descending, setDescending] = useState(true);
  useEffect(() => setPoints(readActivity().reduce((sum, record) => sum + record.points, 0)), []);
  const ranking = [
    { name: "Avery", points: 30 },
    { name: "Morgan", points: 15 },
    { name: "Taylor", points: 5 },
    { name: "You (local)", points },
  ].sort((a, b) => descending ? b.points - a.points : a.points - b.points);

  return (
    <DemoPage title="Leaderboard">
      <Panel title="Sample standings">
        <DemoButton onClick={() => setDescending(value => !value)}>
          {descending ? "Show lowest first" : "Show highest first"}
        </DemoButton>
        <table className="w-full text-left">
          <thead><tr><th scope="col">Player</th><th scope="col">Points</th></tr></thead>
          <tbody>{ranking.map(player => <tr key={player.name}><td>{player.name}</td><td>{player.points}</td></tr>)}</tbody>
        </table>
      </Panel>
    </DemoPage>
  );
}
