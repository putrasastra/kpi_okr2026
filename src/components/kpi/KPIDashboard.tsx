"use client";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import { Award, TrendingUp, Users } from "lucide-react";
import React from "react";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

interface KPIDashboardProps {
  currentDivision: string | null;
}

const KPIDashboard: React.FC<KPIDashboardProps> = ({ currentDivision }) => {
  // Mock Data for Leaderboard
  const leaderboardData = [
    { rank: 1, name: "Budi Santoso", points: 1250, division: "Marketing (Creative)", avatar: "https://ui-avatars.com/api/?name=Budi+Santoso&background=random" },
    { rank: 2, name: "Siti Aminah", points: 1100, division: "Advertiser", avatar: "https://ui-avatars.com/api/?name=Siti+Aminah&background=random" },
    { rank: 3, name: "Rudi Hartono", points: 950, division: "Admin Support", avatar: "https://ui-avatars.com/api/?name=Rudi+Hartono&background=random" },
    { rank: 4, name: "Dewi Lestari", points: 920, division: "Marketing (Creative)", avatar: "https://ui-avatars.com/api/?name=Dewi+Lestari&background=random" },
    { rank: 5, name: "Agus Pratama", points: 880, division: "Advertiser", avatar: "https://ui-avatars.com/api/?name=Agus+Pratama&background=random" },
  ];

  // Filter leaderboard based on division if selected
  const filteredLeaderboard = currentDivision
    ? leaderboardData.filter((user) => user.division === currentDivision)
    : leaderboardData;

  // Mock Data for Charts
  const chartData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"],
    datasets: [
      {
        label: "Rata-rata Poin Kinerja",
        data: [75, 78, 80, 85, 82, 88],
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.5)",
        tension: 0.3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const barChartData = {
    labels: filteredLeaderboard.map(u => u.name),
    datasets: [
      {
        label: "Total Poin",
        data: filteredLeaderboard.map(u => u.points),
        backgroundColor: "rgba(34, 197, 94, 0.6)", // Green
        borderColor: "rgb(34, 197, 94)",
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-indigo-100 p-3 dark:bg-indigo-900/30">
              <TrendingUp className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Rata-rata Kinerja
              </p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                88%
              </h3>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-yellow-100 p-3 dark:bg-yellow-900/30">
              <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Poin Tertinggi
              </p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                1,250
              </h3>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
              <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Karyawan
              </p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
                {filteredLeaderboard.length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Charts Section */}
        <div className="rounded-xl bg-white p-6 shadow-sm lg:col-span-2 dark:bg-slate-800">
          <h3 className="mb-6 text-lg font-semibold text-slate-800 dark:text-white">
            Tren Kinerja & Poin User
          </h3>
          <div className="grid grid-cols-1 gap-6">
            <div className="h-64">
                <h4 className="mb-2 text-sm font-medium text-slate-500">Tren Kinerja Bulanan</h4>
                <Line data={chartData} options={chartOptions} />
            </div>
            <div className="h-64">
                <h4 className="mb-2 text-sm font-medium text-slate-500">Poin User Tertinggi</h4>
                <Bar data={barChartData} options={{...chartOptions, scales: {y: {beginAtZero: true}}}} />
            </div>
          </div>
        </div>

        {/* Leaderboard Section */}
        <div className="rounded-xl bg-white p-6 shadow-sm dark:bg-slate-800">
          <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-white">
            Peringkat Teratas
          </h3>
          <div className="space-y-4">
            {filteredLeaderboard.length > 0 ? (
              filteredLeaderboard.map((user, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/50"
                >
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full font-bold ${
                      index === 0 ? "bg-yellow-100 text-yellow-700" :
                      index === 1 ? "bg-slate-200 text-slate-700" :
                      index === 2 ? "bg-orange-100 text-orange-700" :
                      "bg-slate-50 text-slate-500"
                  }`}>
                    {index + 1}
                  </div>
                  <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full" />
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.division}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {user.points}
                    </p>
                    <p className="text-xs text-slate-400">Pts</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-slate-500">
                Tidak ada data untuk divisi ini.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KPIDashboard;
