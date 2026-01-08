import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import React, { useContext } from "react";
import { Bar } from "react-chartjs-2";
import { AppContext } from "../../context/AppContext";

// Register Chart.js components including BarController
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarController, // Added - this is required for Bar charts
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const ComparisonChart: React.FC = () => {
  const { currentDivisionData } = useContext(AppContext);

  if (!currentDivisionData) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">
        <div className="text-center">
          <div className="mx-auto mb-4 h-6 w-6 animate-spin rounded-full border-b-2 border-blue-600"></div>
          <p className="text-slate-600 dark:text-slate-300">Memuat data...</p>
        </div>
      </div>
    );
  }

  const data = currentDivisionData;

  // Handle case when no employees or history data
  if (!data.employees || data.employees.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">
        <div className="text-center">
          <div className="mb-2 text-slate-500 dark:text-slate-400">👥</div>
          <p className="text-slate-600 dark:text-slate-300">
            Tidak ada data karyawan tersedia
          </p>
        </div>
      </div>
    );
  }

  const latestScores = data.employees.map((emp) => {
    const empHistory =
      data.history?.filter((h) => h.employeeId === emp.id) || [];
    const latestEntry = empHistory.sort((a, b) => b.id - a.id)[0];
    return latestEntry ? latestEntry.totalPoints : 0;
  });

  const gridColor = "rgba(255, 255, 255, 0.1)";
  const tickColor = "#cbd5e1";

  const chartData = {
    labels: data.employees.map((emp) => emp.name),
    datasets: [
      {
        label: "Total Poin Terakhir",
        data: latestScores,
        backgroundColor: "rgba(59, 130, 246, 0.6)", // blue-500
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: gridColor,
          borderColor: gridColor,
        },
        ticks: {
          color: tickColor,
          callback: function (value: any) {
            return value.toFixed(1);
          },
        },
        title: {
          display: true,
          text: "Total Poin",
          color: tickColor,
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: tickColor,
          maxRotation: 45,
          minRotation: 0,
        },
        title: {
          display: true,
          text: "Karyawan",
          color: tickColor,
        },
      },
    },
    plugins: {
      legend: {
        labels: {
          color: tickColor,
        },
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} poin`;
          },
        },
      },
    },
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index" as const,
    },
    elements: {
      bar: {
        borderWidth: 2,
      },
    },
  };

  // Check if there's any data to display
  const hasData = latestScores.some((score) => score > 0);

  return (
    <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
      <div style={{ height: "300px" }} className="relative">
        <Bar data={chartData} options={options} />

        {/* Show message if no data */}
        {!hasData && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-slate-50/80 dark:bg-slate-800/80">
            <div className="text-center">
              <div className="mb-2 text-slate-400">📊</div>
              <p className="text-slate-500 dark:text-slate-400">
                Belum ada data poin untuk ditampilkan
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparisonChart;
