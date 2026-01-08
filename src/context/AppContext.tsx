import React, { createContext, ReactNode, useEffect, useState } from "react";
import { useAppData } from "../hooks/useAppData";
import { AppData, DivisionData } from "../types";

interface AppContextType {
  appData: AppData | null;
  setAppData: (data: AppData | ((prev: AppData | null) => AppData)) => void;
  currentDivision: string;
  setCurrentDivision: (division: string) => void;
  divisions: string[];
  currentDivisionData: DivisionData;
  addDivision: (divisionName: string) => void;
  deleteDivision: (divisionName: string) => void;
  isLoading: boolean;
  error: string | null;
  refreshData: () => void;
}

// Default empty division data
const defaultDivisionData: DivisionData = {
  id: 1,
  name: "",
  employees: [],
  history: [],
  pendingApprovals: [],
  kpiConfigs: [],
  bonusSchemes: [],
  kpiIndicators: [
    {
      id: 1,
      uuid: "",
      name: "Bad Perform",
      threshold: -25,
      color: "bg-red-600",
    },
    {
      id: 2,
      uuid: "",
      name: "Under Perform",
      threshold: 40,
      color: "bg-pink-500",
    },
    { id: 3, uuid: "", name: "Average", threshold: 60, color: "bg-yellow-500" },
    { id: 4, uuid: "", name: "Good", threshold: 80, color: "bg-blue-500" },
    {
      id: 5,
      uuid: "",
      name: "Excellent",
      threshold: 100,
      color: "bg-green-500",
    },
  ],
  bonusCalculationMethod: "OMSET_BASED",
};

export const AppContext = createContext<AppContextType>({} as AppContextType);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { appData, setAppData, isLoading, error, refreshData } = useAppData();

  // Safe divisions calculation
  const divisions = appData ? Object.keys(appData) : [];

  const [currentDivision, setCurrentDivision] = useState<string>("");

  // Initialize currentDivision when appData loads
  useEffect(() => {
    if (appData && divisions.length > 0 && !currentDivision) {
      setCurrentDivision(divisions[0]);
    }
  }, [appData, divisions, currentDivision]);

  // Ensure currentDivision is always valid, especially after deletion
  useEffect(() => {
    if (
      appData &&
      !divisions.includes(currentDivision) &&
      divisions.length > 0
    ) {
      setCurrentDivision(divisions[0]);
    }
  }, [appData, divisions, currentDivision]);

  const addDivision = (divisionName: string) => {
    if (!appData) {
      alert("Data belum dimuat. Silakan tunggu atau refresh halaman.");
      return;
    }

    if (appData[divisionName]) {
      alert(`Divisi dengan nama "${divisionName}" sudah ada.`);
      return;
    }

    const newDivisionData: DivisionData = {
      id: 1,
      name: "",
      employees: [],
      history: [],
      kpiConfigs: [],
      bonusSchemes: [],
      kpiIndicators: [
        {
          id: 1,
          uuid: "",
          name: "Bad Perform",
          threshold: -25,
          color: "bg-red-600",
        },
        {
          id: 2,
          uuid: "",
          name: "Under Perform",
          threshold: 40,
          color: "bg-pink-500",
        },
        {
          id: 3,
          uuid: "",
          name: "Average",
          threshold: 60,
          color: "bg-yellow-500",
        },
        { id: 4, uuid: "", name: "Good", threshold: 80, color: "bg-blue-500" },
        {
          id: 5,
          uuid: "",
          name: "Excellent",
          threshold: 100,
          color: "bg-green-500",
        },
      ],
      bonusCalculationMethod: "OMSET_BASED",
    };

    setAppData((prevData) => {
      if (!prevData) return { [divisionName]: newDivisionData };
      return {
        ...prevData,
        [divisionName]: newDivisionData,
      };
    });

    setCurrentDivision(divisionName);
  };

  const deleteDivision = (divisionName: string) => {
    if (!appData) {
      alert("Data belum dimuat. Silakan tunggu atau refresh halaman.");
      return;
    }

    const remainingDivisions = Object.keys(appData).filter(
      (d) => d !== divisionName,
    );

    if (remainingDivisions.length === 0) {
      alert("Tidak bisa menghapus divisi terakhir.");
      return;
    }

    const nextDivision =
      currentDivision === divisionName
        ? remainingDivisions[0]
        : currentDivision;

    setAppData((prevData) => {
      // If no previous data, return empty object instead of null
      if (!prevData) {
        return {};
      }

      // Create a copy and delete the division
      const newData = { ...prevData };
      delete newData[divisionName];

      // Always return an AppData object, never null
      return newData;
    });

    setCurrentDivision(nextDivision);
  };

  // Safe currentDivisionData calculation
  const currentDivisionData =
    appData && currentDivision && appData[currentDivision]
      ? appData[currentDivision]
      : defaultDivisionData;

  return (
    <AppContext.Provider
      value={{
        appData,
        setAppData,
        currentDivision,
        setCurrentDivision,
        divisions,
        currentDivisionData,
        addDivision,
        deleteDivision,
        isLoading,
        error,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Hook to use the context with better error handling
export const useAppContext = () => {
  const context = React.useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }

  return context;
};

// Enhanced context hook with additional helper functions
export const useAppContextWithHelpers = () => {
  const context = useAppContext();

  // Helper to safely update division data
  const updateDivisionData = (
    divisionName: string,
    updater: (data: DivisionData) => DivisionData,
  ) => {
    context.setAppData((prevData) => {
      if (!prevData || !prevData[divisionName]) {
        console.warn(`Division ${divisionName} not found`);
        return prevData || {};
      }

      return {
        ...prevData,
        [divisionName]: updater(prevData[divisionName]),
      };
    });
  };

  // Helper to add history entry safely
  const addHistoryEntry = (divisionName: string, historyEntry: any) => {
    updateDivisionData(divisionName, (data) => ({
      ...data,
      history: [...(data.history || []), historyEntry],
    }));
  };

  // Helper to add employee safely
  const addEmployee = (divisionName: string, employee: any) => {
    updateDivisionData(divisionName, (data) => ({
      ...data,
      employees: [...(data.employees || []), employee],
    }));
  };

  // Helper to remove employee safely
  const removeEmployee = (divisionName: string, employeeId: number) => {
    updateDivisionData(divisionName, (data) => ({
      ...data,
      employees: (data.employees || []).filter((emp) => emp.id !== employeeId),
    }));
  };

  return {
    ...context,
    updateDivisionData,
    addHistoryEntry,
    addEmployee,
    removeEmployee,

    // Computed properties for easier access
    hasData: !!context.appData && Object.keys(context.appData).length > 0,
    isDivisionSelected: !!context.currentDivision,
    currentDivisionExists:
      !!context.appData && !!context.appData[context.currentDivision],
  };
};

// Loading wrapper component
export const AppWithLoading: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  return (
    <AppProvider>
      <AppLoadingWrapper>{children}</AppLoadingWrapper>
    </AppProvider>
  );
};

// Internal loading wrapper with better error handling
const AppLoadingWrapper: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isLoading, error, refreshData, appData } = useAppContext();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-gray-600 dark:text-gray-400">Memuat data KPI...</p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
            Mohon tunggu sebentar
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md rounded-lg bg-white p-8 text-center shadow-lg dark:bg-gray-800">
          <div className="mb-4 text-3xl">⚠️</div>
          <h2 className="mb-2 text-xl font-semibold text-gray-800 dark:text-gray-200">
            Terjadi Kesalahan
          </h2>
          <p className="mb-6 text-gray-600 dark:text-gray-400">{error}</p>
          <div className="space-y-3">
            <button
              onClick={refreshData}
              className="w-full rounded bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              Coba Lagi
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full rounded bg-gray-600 px-4 py-2 text-white transition hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:outline-none"
            >
              Refresh Halaman
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!appData || Object.keys(appData).length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md rounded-lg bg-white p-8 text-center shadow-lg dark:bg-gray-800">
          <div className="mb-4 text-3xl">📋</div>
          <h2 className="mb-2 text-xl font-semibold text-gray-800 dark:text-gray-200">
            Tidak Ada Data
          </h2>
          <p className="mb-6 text-gray-600 dark:text-gray-400">
            Tidak ada data divisi yang tersedia. Silakan refresh atau hubungi
            administrator.
          </p>
          <div className="space-y-3">
            <button
              onClick={refreshData}
              className="w-full rounded bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              Refresh Data
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full rounded bg-gray-600 px-4 py-2 text-white transition hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:outline-none"
            >
              Reload Halaman
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
