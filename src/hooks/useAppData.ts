import axiosInstance from "@/components/providers/axios-instance";
import { useCallback, useEffect, useState } from "react";
import { AppData } from "../types";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
// API Configuration
const API_CONFIG = {
  BASE_URL: BASE_URL,
  ENDPOINT: "/secure/v1/kpi_config/get_all_division",
};

// Types for hook state
interface UseAppDataState {
  appData: AppData | null;
  isLoading: boolean;
  error: string | null;
}

// Main hook
export const useAppData = () => {
  const [state, setState] = useState<UseAppDataState>({
    appData: null,
    isLoading: true,
    error: null,
  });

  // Fetch data from API
  const fetchData = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    try {
      const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINT}`;

      console.log("🚀 Fetching KPI data from:", url);

      const response = await axiosInstance.get(url);

      // Merge local tooltip descriptions (if backend doesn't provide them)
      const rawData = response.data.data as AppData;
      const mergedData: AppData = {};
      Object.keys(rawData || {}).forEach((divisionName) => {
        const division = rawData[divisionName];
        const descKey = typeof window !== "undefined" ? `kpiDescriptions:${division.id}` : "";
        let descMap: Record<number, string> = {};
        try {
          if (descKey) {
            const raw = localStorage.getItem(descKey);
            descMap = raw ? JSON.parse(raw) : {};
          }
        } catch {
          descMap = {};
        }
        const mergedKpis = (division.kpiConfigs || []).map((k) => ({
          ...k,
          description: k.description ?? descMap[k.id],
        }));
        mergedData[divisionName] = {
          ...division,
          kpiConfigs: mergedKpis,
        };
      });

      setState({
        appData: mergedData,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error("❌ Failed to fetch data:", error);

      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";

      setState({
        appData: null,
        isLoading: false,
        error: errorMessage,
      });
    }
  }, []);

  // Update app data (for local changes)
  const setAppData = useCallback(
    (newData: AppData | ((prev: AppData | null) => AppData)) => {
      setState((prev) => ({
        ...prev,
        appData:
          typeof newData === "function"
            ? prev.appData
              ? newData(prev.appData)
              : null
            : newData,
      }));
    },
    [],
  );

  // Refresh data
  const refreshData = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  // Initial data fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    appData: state.appData,
    setAppData,
    isLoading: state.isLoading,
    error: state.error,
    refreshData,
  };
};
