export type Activity = { id: string; title: string; points: number; at: number };

const key = "tg-template-activity";
let pending: Activity[] = [];

function isActivity(value: unknown): value is Activity {
  if (typeof value !== "object" || value === null) return false;
  return "id" in value && typeof value.id === "string"
    && "title" in value && typeof value.title === "string"
    && "points" in value && Number.isFinite(value.points)
    && "at" in value && Number.isFinite(value.at);
}

export function readActivity(): Activity[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    const saved = Array.isArray(value) ? value.filter(isActivity) : [];
    return [...pending.filter(record => !saved.some(item => item.id === record.id)), ...saved];
  } catch {
    return [...pending];
  }
}

export function recordActivity(id: string, title: string, points: number) {
  const records = readActivity();
  if (records.some(record => record.id === id)) return records;
  const next = [{ id, title, points, at: Date.now() }, ...records];
  try {
    localStorage.setItem(key, JSON.stringify(next));
    pending = [];
  } catch {
    pending = [next[0], ...pending];
  }
  return next;
}
