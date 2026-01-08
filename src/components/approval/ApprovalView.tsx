"use client";

import { AppContext } from "@/context/AppContext";
import { getFileUrlS3 } from "@/services/file-services";
import KpiHistoryService, { KpiHistoryRequest } from "@/services/historyService";
import { useContext, useMemo, useState } from "react";
import { formatCurrency } from "@/utils/formatters";
import { logActivity } from "@/services/activityLog";
import { useSession } from "next-auth/react";

const ApprovalView: React.FC = () => {
  const { data: session } = useSession();
  const { currentDivision, currentDivisionData, setAppData, refreshData } =
    useContext(AppContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const historyService = useMemo(() => new KpiHistoryService(), []);

  const approvals = currentDivisionData?.pendingApprovals || [];
  const [showPreview, setShowPreview] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<any>(null);

  const handleApprove = async (id: number, payload: KpiHistoryRequest) => {
    try {
      setIsLoading(true);
      setError(null);
      await historyService.create(payload);

      setAppData((prev) => {
        if (!prev) return prev as any;
        const division = prev[currentDivision];
        const updated = {
          ...(division || currentDivisionData),
          pendingApprovals: (division?.pendingApprovals || []).filter(
            (a) => a.id !== id,
          ),
        };
        return {
          ...prev,
          [currentDivision]: updated,
        };
      });

      await refreshData();
      alert("✅ Data diterbitkan ke Riwayat Perhitungan Bonus.");
      logActivity({
        user: session?.user?.name || "Unknown",
        action: "Approve KPI History",
        detail: `${payload.user_id} ${payload.history_date}`,
        route: "/approval",
        division: currentDivision,
      });
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : "Gagal menerbitkan data ke riwayat";
      setError(msg);
      alert("❌ " + msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = (id: number) => {
    setAppData((prev) => {
      if (!prev) return prev as any;
      const division = prev[currentDivision];
      const updated = {
        ...(division || currentDivisionData),
        pendingApprovals: (division?.pendingApprovals || []).filter(
          (a) => a.id !== id,
        ),
      };
      return {
        ...prev,
        [currentDivision]: updated,
      };
    });
    alert("⛔ Data ditolak dan dihapus dari daftar approval.");
    logActivity({
      user: session?.user?.name || "Unknown",
      action: "Reject KPI History",
      detail: `id=${id}`,
      route: "/approval",
      division: currentDivision,
    });
  };

  return (
    <div className="rounded-xl bg-white p-6 shadow-md dark:bg-slate-800">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Approval KPI
        </h2>
        {isLoading && (
          <div className="inline-flex items-center gap-2 text-sm text-gray-600">
            <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-blue-600"></div>
            Processing...
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </div>
      )}

      {approvals.length === 0 ? (
        <div className="text-slate-500 dark:text-slate-400">
          Belum ada data yang menunggu persetujuan.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b-2 border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Bulan-Tahun KPI
                </th>
                <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Staff
                </th>
                <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  PDF
                </th>
                <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {approvals.map((a) => (
                <tr
                  key={a.id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {a.kpiMonthYear}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {a.employeeName}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <a
                      href={getFileUrlS3(a.pdfUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedApproval(a);
                        setShowPreview(true);
                      }}
                    >
                      Lihat PDF
                    </a>
                  </td>
                  <td className="px-4 py-4 text-right text-sm">
                    <button
                      onClick={() => handleApprove(a.id, a.requestPayload)}
                      disabled={isLoading}
                      className="mr-2 rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      Terbitkan
                    </button>
                    <button
                      onClick={() => handleReject(a.id)}
                      disabled={isLoading}
                      className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Tolak
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showPreview && selectedApproval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-lg dark:bg-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                Preview KPI
              </h3>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="font-medium">Staff</div>
                  <div>{selectedApproval.employeeName}</div>
                </div>
                <div>
                  <div className="font-medium">Bulan-Tahun KPI</div>
                  <div>{selectedApproval.kpiMonthYear}</div>
                </div>
                <div>
                  <div className="font-medium">Total Poin</div>
                  <div>{selectedApproval.requestPayload.total_points}</div>
                </div>
                <div>
                  <div className="font-medium">Bonus</div>
                  <div>{selectedApproval.requestPayload.bonus_amount}</div>
                </div>
                <div>
                  <div className="font-medium">Omset</div>
                  <div>{selectedApproval.requestPayload.total_omset}</div>
                </div>
                <div>
                  <div className="font-medium">Level</div>
                  <div>{selectedApproval.requestPayload.performance_level}</div>
                </div>
              </div>
              <div className="mt-4">
                <div className="font-medium mb-2">Detil KPI</div>
                <div className="max-h-64 overflow-y-auto rounded border border-slate-200 dark:border-slate-700">
                  <table className="min-w-full text-xs">
                    <thead>
                      <tr className="text-slate-500 dark:text-slate-400">
                        <th className="px-3 py-2 text-left">KPI</th>
                        <th className="px-3 py-2 text-left">Platform</th>
                        <th className="px-3 py-2 text-right">Bobot</th>
                        <th className="px-3 py-2 text-right">Target</th>
                        <th className="px-3 py-2 text-right">Realisasi</th>
                        <th className="px-3 py-2 text-right">Poin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {(selectedApproval.requestPayload.details || []).map(
                        (d: any, idx: number) => {
                          const kpi =
                            (currentDivisionData?.kpiConfigs || []).find(
                              (k) => k.id === d.kpi_config_id,
                            );
                          const targetText = kpi
                            ? kpi.isCurrency
                              ? formatCurrency(kpi.target)
                              : kpi.isPercentage
                                ? `${kpi.target.toString().replace(".", ",")}%`
                                : kpi.target.toString().replace(".", ",")
                            : "-";
                          return (
                            <tr key={idx}>
                              <td className="px-3 py-2">{kpi?.name ?? d.kpi_config_id}</td>
                              <td className="px-3 py-2">{kpi?.platform ?? "-"}</td>
                              <td className="px-3 py-2 text-right">{kpi?.bobot ?? "-"}</td>
                              <td className="px-3 py-2 text-right">{targetText}</td>
                              <td className="px-3 py-2 text-right">{d.actual_value}</td>
                              <td className="px-3 py-2 text-right">{d.point_earned}</td>
                            </tr>
                          );
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="mt-4 flex justify-between">
                <a
                  href={getFileUrlS3(selectedApproval.pdfUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Buka PDF asli
                </a>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="rounded-lg bg-slate-200 px-4 py-2 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalView;
