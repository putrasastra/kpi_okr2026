"use client";

import KPIDashboard from "@/components/kpi/KPIDashboard";
import MyOKRManager from "@/components/okr/MyOKRManager";
import { useAppContext } from "@/context/AppContext";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { AlertCircle, CheckCircle, Target, TrendingUp } from "lucide-react";
import React, { useMemo, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
);

const OKRDashboard: React.FC = () => {
  const { currentDivision } = useAppContext();
  const [activeTab, setActiveTab] = useState<"okr" | "kpi" | "my-okr">("kpi");

  // Mock Data for Charts (could be replaced with real data later)
  const barData = useMemo(() => {
    // Example: adjust data slightly based on division to simulate dynamic content
    const baseData = [0, 95, 75, 15];
    if (currentDivision === "Marketing (Creative)") {
      return {
        labels: ["Konten", "General", "SEO", "PPC"],
        datasets: [
          {
            label: "Pencapaian (%)",
            data: [80, 90, 70, 60], // Different mock data for Marketing
            backgroundColor: "#6366f1",
            borderRadius: 4,
            barThickness: 20,
          },
        ],
      };
    }
    return {
      labels: ["Konten", "General", "SEO", "PPC"],
      datasets: [
        {
          label: "Pencapaian (%)",
          data: baseData,
          backgroundColor: "#6366f1",
          borderRadius: 4,
          barThickness: 20,
        },
      ],
    };
  }, [currentDivision]);

  const barOptions = {
    indexAxis: "y" as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        min: 0,
        max: 100,
        grid: {
          display: true,
          color: "#f3f4f6",
        },
      },
      y: {
        grid: {
          display: false,
        },
      },
    },
  };

  const doughnutData = {
    labels: ["Sesuai Jalur", "Terlambat"],
    datasets: [
      {
        data: [50, 50],
        backgroundColor: ["#10b981", "#f59e0b"],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        {/* Header - Title Removed, Button moved to top right aligned with tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-700">
           <nav className="-mb-3 flex space-x-8" aria-label="Tabs">
             <button
              onClick={() => setActiveTab("kpi")}
              className={`whitespace-nowrap border-b-2 px-1 pb-2 text-sm font-medium ${
                activeTab === "kpi"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
              }`}
            >
              Dashboard KPI
            </button>
            <button
              onClick={() => setActiveTab("okr")}
              className={`whitespace-nowrap border-b-2 px-1 pb-2 text-sm font-medium ${
                activeTab === "okr"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
              }`}
            >
              Dashboard OKR
            </button>
            <button
              onClick={() => setActiveTab("my-okr")}
              className={`whitespace-nowrap border-b-2 px-1 pb-2 text-sm font-medium ${
                activeTab === "my-okr"
                  ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
              }`}
            >
              OKR Saya
            </button>
          </nav>
          
          <div className="flex items-center gap-2">
            {/* OKR Button Removed */}
          </div>
        </div>
      </div>

      {activeTab === "kpi" ? (
        <KPIDashboard currentDivision={currentDivision} />
      ) : activeTab === "okr" ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
                  <Target className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Total Objektif
                  </p>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                    4
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Rata-rata Progres
                  </p>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                    46%
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-purple-100 p-3 dark:bg-purple-900/30">
                  <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Selesai
                  </p>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                    0
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-red-100 p-3 dark:bg-red-900/30">
                  <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Berisiko / Terlambat
                  </p>
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                    2
                  </h3>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Bar Chart */}
            <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
              <h3 className="mb-6 text-lg font-semibold text-slate-800 dark:text-white">
                Performa per Departemen
              </h3>
              <div className="h-64">
                <Bar data={barData} options={barOptions} />
              </div>
            </div>

            {/* Doughnut Chart */}
            <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
              <h3 className="mb-6 text-lg font-semibold text-slate-800 dark:text-white">
                Ringkasan Kesehatan
              </h3>
              <div className="h-64">
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            </div>
          </div>
        </>
      ) : (
        <MyOKRManager />
      )}
    </div>
  );
};

export default OKRDashboard;
