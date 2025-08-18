import KpiHistoryService from "@/services/historyService";
import { Star, Users, Wallet } from "lucide-react";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { AppContext } from "../../context/AppContext";
import { formatCurrency } from "../../utils/formatters";

const SummaryCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  value: string | number;
  color: string;
  isLoading?: boolean;
}> = ({ icon, title, value, color, isLoading = false }) => (
  <div className="flex items-center gap-6 rounded-xl bg-slate-100 p-6 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
    <div
      className={`flex h-16 w-16 items-center justify-center rounded-lg ${color} bg-opacity-10`}
    >
      <span className={`text-4xl ${color}`}>{icon}</span>
    </div>
    <div className="flex-1">
      <h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
        {title}
      </h3>
      {isLoading ? (
        <div className="mt-1 flex items-center">
          <div className="h-8 w-20 animate-pulse rounded bg-slate-300 dark:bg-slate-600"></div>
        </div>
      ) : (
        <p className="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-200">
          {value}
        </p>
      )}
    </div>
  </div>
);

interface SummaryData {
  totalEmployees: number;
  highestPoints: number;
  totalBonus: number;
  historyCount: number;
}

const SummaryCards: React.FC = () => {
  const { currentDivisionData } = useContext(AppContext);

  // State for summary data
  const [summaryData, setSummaryData] = useState<SummaryData>({
    totalEmployees: 0,
    highestPoints: 0,
    totalBonus: 0,
    historyCount: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize service
  const historyService = useMemo(() => new KpiHistoryService(), []);

  const isNonSales =
    currentDivisionData?.bonusCalculationMethod === "NON_SALES";
  const divisionId = currentDivisionData?.id;

  // Fetch summary data from API
  const fetchSummaryData = async () => {
    if (!divisionId) {
      setSummaryData({
        totalEmployees: 0,
        highestPoints: 0,
        totalBonus: 0,
        historyCount: 0,
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    console.log("------- masuk");

    try {
      // Fetch history data
      const historyData = await historyService.getSummaryHistory(divisionId); // Get more data for accurate summary
      console.log("------- historyData", historyData);
      // Calculate summary statistics
      const totalEmployees = currentDivisionData?.employees?.length || 0;
      const highestPoints = historyData.highest_points;
      const totalBonus = historyData.total_bonus;
      const historyCount = 0;

      setSummaryData({
        totalEmployees,
        highestPoints,
        totalBonus,
        historyCount,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to fetch summary data";
      setError(errorMessage);
      console.error("Failed to fetch summary data:", error);

      // Fallback to context data if API fails
      const fallbackEmployees = currentDivisionData?.employees?.length || 0;
      const fallbackHistory = currentDivisionData?.history || [];
      const fallbackHighestPoints =
        fallbackHistory.length > 0
          ? Math.max(...fallbackHistory.map((h) => h.totalPoints))
          : 0;
      const fallbackTotalBonus = fallbackHistory.reduce(
        (acc, h) => acc + h.bonus,
        0,
      );

      setSummaryData({
        totalEmployees: fallbackEmployees,
        highestPoints: fallbackHighestPoints,
        totalBonus: fallbackTotalBonus,
        historyCount: fallbackHistory.length,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data when division changes
  useEffect(() => {
    fetchSummaryData();
  }, [divisionId]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    if (!divisionId) return;

    const interval = setInterval(
      () => {
        fetchSummaryData();
      },
      5 * 60 * 1000,
    ); // 5 minutes

    return () => clearInterval(interval);
  }, [divisionId]);

  // Manual refresh function
  const handleRefresh = () => {
    fetchSummaryData();
  };

  return (
    <div className="space-y-4">
      {/* Error Display */}
      {error && (
        <div className="rounded-lg bg-yellow-50 p-4 dark:bg-yellow-900/20">
          <div className="flex items-center justify-between">
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              ⚠️ Using cached data. {error}
            </p>
            <button
              onClick={handleRefresh}
              className="text-sm text-yellow-600 hover:text-yellow-800 dark:text-yellow-400"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          icon={<Users className="h-8 w-8" />}
          title="Total Staff"
          value={summaryData.totalEmployees}
          color="text-blue-500"
          isLoading={isLoading}
        />

        <SummaryCard
          icon={<Star className="h-8 w-8" />}
          title="Poin Tertinggi Diraih"
          value={summaryData.highestPoints.toFixed(3)}
          color="text-amber-500"
          isLoading={isLoading}
        />

        {!isNonSales && (
          <SummaryCard
            icon={<Wallet className="h-8 w-8" />}
            title="Total Bonus Dicatat"
            value={formatCurrency(summaryData.totalBonus)}
            color="text-green-500"
            isLoading={isLoading}
          />
        )}
      </div>

      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-lg bg-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-300 disabled:opacity-50 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600"
          title="Refresh Summary Data"
        >
          <div className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`}>🔄</div>
          <span className="hidden sm:inline">
            {isLoading ? "Updating..." : "Refresh"}
          </span>
        </button>
      </div>
    </div>
  );
};

export default SummaryCards;
