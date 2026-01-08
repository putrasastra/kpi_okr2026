export type ActivityLogEntry = {
  id: string;
  when: string;
  user: string;
  action: string;
  detail?: string;
  route?: string;
  division?: string;
};

const KEY = "activityLogs";

export function logActivity(entry: Omit<ActivityLogEntry, "id" | "when">) {
  try {
    const now = new Date();
    const when = now.toISOString();
    const id = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
    const payload: ActivityLogEntry = { id, when, ...entry };
    const raw = localStorage.getItem(KEY);
    const arr: ActivityLogEntry[] = raw ? JSON.parse(raw) : [];
    arr.unshift(payload);
    localStorage.setItem(KEY, JSON.stringify(arr.slice(0, 500)));
  } catch {}
}

export function getLogs(): ActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function clearLogs() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

