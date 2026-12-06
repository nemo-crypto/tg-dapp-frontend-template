"use client";

import { useEffect, useState } from "react";
import { DemoButton, DemoPage, Panel } from "@/components/Demo/Demo";
import { readActivity, recordActivity, type Activity } from "@/lib/activity";

const tasks = [
  { id: "profile", title: "Review the onboarding checklist", points: 10 },
  { id: "guide", title: "Try an activity demo", points: 20 },
  { id: "feedback", title: "Write one improvement idea", points: 25 },
];

export default function Tasks() {
  const [records, setRecords] = useState<Activity[]>([]);
  useEffect(() => setRecords(readActivity()), []);

  return (
    <DemoPage title="Tasks">
      <p>Complete sample tasks to see one-time rewards in your local points history.</p>
      {tasks.map(task => {
        const done = records.some(record => record.id === task.id);
        return <Panel key={task.id} title={task.title}>
          <p>{task.points} points</p>
          <DemoButton disabled={done} onClick={() => setRecords(recordActivity(task.id, task.title, task.points))}>
            {done ? "Completed" : "Mark complete"}
          </DemoButton>
        </Panel>;
      })}
    </DemoPage>
  );
}
