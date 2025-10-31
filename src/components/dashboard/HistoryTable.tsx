import { getFileUrlS3 } from "@/services/file-services";
import KpiHistoryService, {
  HistoryTableEntry,
} from "@/services/historyService";
import { RefreshCw, Trash2 } from "lucide-react";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AppContext } from "../../context/AppContext";
import { formatCurrency, getIndicatorColor } from "../../utils/formatters";

const HistoryTable: React.FC = () => {
  const { setAppData, currentDivision, currentDivisionData } =
    useContext(AppContext);

  // Initialize service
  const historyService = useMemo(() => new KpiHistoryService(), []);

  // Local state
  const [searchTerm, setSearchTerm] = useState("");
  const [historyData, setHistoryData] = useState<HistoryTableEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreData, setHasMoreData] = useState(true);

  // Constants
  const isNonSales =
    currentDivisionData?.bonusCalculationMethod === "NON_SALES";
  const divisionId = currentDivisionData?.id;
  const itemsPerPage = 10;

  // Load history data from API
  const loadHistoryData = useCallback(
    async (page: number = 1, search?: string, append: boolean = false) => {
      if (!divisionId) return;

      setIsLoading(true);
      setError(null);

      try {
        const data = await historyService.getByDivision(
          divisionId,
          100,
          // page,
          // itemsPerPage,
          // search
        );

        if (append) {
          setHistoryData((prev) => [...prev, ...data]);
        } else {
          setHistoryData(data);
        }

        // Check if there's more data
        setHasMoreData(data.length === itemsPerPage);

        // Update local context data (optional, for backward compatibility)
        // if (!append && setAppData) {
        //   const transformedData = data.map((entry) => ({
        //     id: entry.id,
        //     tanggal: entry.created_at,
        //     staff_name: entry.user?.name || "",
        //     username: entry.user?.username || "",
        //     total_points: entry.total_points,
        //     bonus_amount: entry.bonus_amount,
        //     performance_level: entry.performance_level,
        //     created_at: entry.created_at,
        //   }));

        // setAppData((prev) => {
        //   if (!prev) {
        //     return {
        //       [currentDivision]: {
        //         ...currentDivisionData,
        //         history: transformedData,
        //       },
        //     } as AppData;
        //   }

        //   return {
        //     ...prev,
        //     [currentDivision]: {
        //       ...(prev[currentDivision] || currentDivisionData),
        //       history: transformedData,
        //     },
        //   };
        // });
        // }
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to load history data";
        setError(errorMessage);
        console.error("Failed to load history data:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [
      divisionId,
      historyService,
      currentDivision,
      currentDivisionData,
      setAppData,
    ],
  );

  // Load data on component mount and when division changes
  useEffect(() => {
    if (divisionId) {
      setCurrentPage(1);
      setHistoryData([]);
      loadHistoryData(1);
    }
  }, [divisionId]); // Removed loadHistoryData from dependencies

  // Handle search with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (divisionId) {
        setCurrentPage(1);
        setHistoryData([]);
        loadHistoryData(1, searchTerm);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, divisionId]); // Removed loadHistoryData from dependencies

  // Load more data (pagination)
  const loadMore = useCallback(() => {
    if (!isLoading && hasMoreData && divisionId) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      loadHistoryData(nextPage, searchTerm, true);
    }
  }, [currentPage, isLoading, hasMoreData, searchTerm, divisionId]); // Removed loadHistoryData

  // Handle refresh
  const handleRefresh = useCallback(() => {
    if (divisionId) {
      setCurrentPage(1);
      setHistoryData([]);
      loadHistoryData(1, searchTerm);
    }
  }, [searchTerm, divisionId]); // Removed loadHistoryData

  // Handle delete with API integration
  const handleDelete = useCallback(
    async (id: number) => {
      if (!window.confirm("Apakah Anda yakin ingin menghapus riwayat ini?")) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        await historyService.delete(id);

        // Remove from local state
        setHistoryData((prev) => prev.filter((item) => item.id !== id));

        // Update context data
        // if (setAppData) {
        //   setAppData((prevData) => {
        //     if (!prevData) return null;

        //     const newAppData = { ...prevData };
        //     if (newAppData[currentDivision]) {
        //       const updatedHistory = newAppData[currentDivision].history.filter(
        //         (h) => h.id !== id,
        //       );
        //       newAppData[currentDivision] = {
        //         ...newAppData[currentDivision],
        //         history: updatedHistory,
        //       };
        //     }
        //     return newAppData;
        //   });
        // }

        alert("Riwayat berhasil dihapus!");
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to delete history entry";
        setError(errorMessage);
        alert("Gagal menghapus riwayat. Silakan coba lagi.");
      } finally {
        setIsLoading(false);
      }
    },
    [currentDivision, setAppData, historyService],
  );

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString || "-";
    }
  };

  // Show loading state
  if (isLoading && historyData.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600">Memuat riwayat...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Error Display */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
          <div className="flex items-center justify-between">
            <p className="text-red-700 dark:text-red-300">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Search and Refresh */}
      <div className="mb-4 flex items-center justify-between">
        <input
          type="text"
          placeholder="Cari berdasarkan nama staff..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-sm rounded-lg border-none bg-slate-100 p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700"
        />
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="ml-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          title="Refresh Data"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b-2 border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Bulan-Tahun KPI
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Tanggal dibuat
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Staff
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Username
              </th>
              <th className="px-4 pb-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Indikator KPI
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Total Poin
              </th>
              {!isNonSales && (
                <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Bonus
                </th>
              )}
              <th className="px-4 pb-3 text-center text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                PDF
              </th>
              <th className="px-4 pb-3 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {historyData.length > 0 ? (
              historyData.map((record) => (
                <tr
                  key={record.id}
                  className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                >
                  <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {record.kpi_month_year}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {formatDate(record.created_at)}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {record.staff_name}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
                    @{record.username}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`rounded-full px-2 py-1 text-xs text-white ${getIndicatorColor(record.performance_level)}`}
                    >
                      {record.performance_level}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-sm text-slate-500 dark:text-slate-400">
                    {record.total_points.toFixed(3)}
                  </td>
                  {!isNonSales && (
                    <td className="px-4 py-4 text-right text-sm font-semibold text-green-600 dark:text-green-400">
                      {formatCurrency(record.bonus_amount)}
                    </td>
                  )}
                  <td className="px-4 py-4 text-center text-sm">
                    {record.pdf_url ? (
                      <a
                        href={getFileUrlS3(record.pdf_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Download PDF
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400">
                        Not Available
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right text-sm font-medium">
                    <button
                      type="button"
                      onClick={() => handleDelete(record.id)}
                      disabled={isLoading}
                      className="rounded-full p-1 transition hover:bg-red-100 disabled:opacity-50 dark:hover:bg-red-500/20"
                      title="Hapus Riwayat"
                    >
                      <Trash2 className="h-5 w-5 text-red-600" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={isNonSales ? 7 : 8}
                  className="py-12 text-center text-slate-500 dark:text-slate-400"
                >
                  <div className="flex flex-col items-center">
                    <div className="mb-2 text-4xl">📋</div>
                    <span>
                      {searchTerm
                        ? "Tidak ada hasil yang cocok."
                        : "Belum ada riwayat."}
                    </span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Load More Button */}
        {hasMoreData && historyData.length > 0 && (
          <div className="mt-4 text-center">
            <button
              onClick={loadMore}
              disabled={isLoading}
              className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? "Loading..." : "Load More"}
            </button>
          </div>
        )}

        {/* Loading indicator for pagination */}
        {isLoading && historyData.length > 0 && (
          <div className="mt-4 text-center">
            <div className="inline-flex items-center gap-2 text-sm text-gray-600">
              <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-blue-600"></div>
              Loading more data...
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default HistoryTable;
