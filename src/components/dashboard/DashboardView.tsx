import { BarChart3, History, TrendingUp, Users } from "lucide-react";
import React from "react";
import ComparisonChart from "./ComparisonChart";
import HistoryTable from "./HistoryTable";
import SummaryCards from "./SummaryCards";
import TrendChart from "./TrendChart";

const DashboardView: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="rounded-xl bg-white p-6 shadow-md sm:p-8 dark:bg-slate-800">
        <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-white">
          <BarChart3 className="h-7 w-7 text-blue-600" />
          Dashboard Performa Tim
        </h2>
        <SummaryCards />
        <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-6 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
            <h3 className="mb-4 flex items-center gap-3 text-xl font-semibold text-slate-800 dark:text-white">
              <Users className="h-6 w-6 text-green-600" />
              Perbandingan Poin Staff (Terbaru)
            </h3>
            <ComparisonChart />
          </div>
          <div className="rounded-xl bg-slate-50 p-6 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
            <h3 className="mb-4 flex items-center gap-3 text-xl font-semibold text-slate-800 dark:text-white">
              <TrendingUp className="h-6 w-6 text-purple-600" />
              Tren Performa Individu
            </h3>
            <TrendChart />
          </div>
        </div>
      </div>
      <div className="rounded-xl bg-white p-6 shadow-md sm:p-8 dark:bg-slate-800">
        <h2 className="mb-4 flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-white">
          <History className="h-7 w-7 text-orange-600" />
          Riwayat Perhitungan Bonus
        </h2>
        <HistoryTable />
      </div>
    </div>
  );
};

export default DashboardView;
