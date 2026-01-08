"use client";
import { getLogs, ActivityLogEntry } from "@/services/activityLog";
import { useEffect, useState } from "react";

const formatDate = (iso: string) => {
  try {
    if (!iso) return "-";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso; // Invalid date

    const dd = String(d.getDate()).padStart(2, "0");
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const mon = months[d.getMonth()] || "-";
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${hh}:${mm}:${ss} ${dd}-${mon}-${yyyy}`;
  } catch {
    return iso;
  }
};

const ActivityLogView: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [filter, setFilter] = useState("");

  const reload = () => setLogs(getLogs());
  useEffect(() => {
    reload();
  }, []);

  const filtered = logs.filter(
    (l) =>
      !filter ||
      l.action.toLowerCase().includes(filter.toLowerCase()) ||
      (l.detail || "").toLowerCase().includes(filter.toLowerCase()) ||
      (l.user || "").toLowerCase().includes(filter.toLowerCase()) ||
      (l.division || "").toLowerCase().includes(filter.toLowerCase()),
  );

  return (
    <div className="rounded-xl bg-white p-6 shadow-md sm:p-8 dark:bg-slate-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Log Aktivitas
        </h2>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Cari aktivitas..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-800 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
          />
          <button
            type="button"
            onClick={reload}
            className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Refresh
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b-2 border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Waktu
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                User
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Divisi
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Aksi
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Detail
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Route
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-500">
                  Belum ada aktivitas.
                </td>
              </tr>
            ) : (
              filtered.map((l) => (
                <tr key={l.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
                    {formatDate(l.when)}
                  </td>
                  <td className="px-4 py-3 text-sm">{l.user}</td>
                  <td className="px-4 py-3 text-sm">{l.division || "-"}</td>
                  <td className="px-4 py-3 text-sm">{l.action}</td>
                  <td className="px-4 py-3 text-sm">{l.detail || "-"}</td>
                  <td className="px-4 py-3 text-sm">{l.route || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActivityLogView;
