import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "../../context/AppContext";

// Register Chart.js components (including LineController for line charts)
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
);

const TrendChart: React.FC = () => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<ChartJS | null>(null);
  const { currentDivisionData } = useContext(AppContext);

  console.log(currentDivisionData, "000");

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    currentDivisionData?.employees?.[0]?.id.toString() || "",
  );

  // Update selected employee when division data changes
  useEffect(() => {
    if (
      currentDivisionData?.employees?.length > 0 &&
      !currentDivisionData.employees.find(
        (e) => e.id.toString() === selectedEmployeeId,
      )
    ) {
      setSelectedEmployeeId(currentDivisionData.employees[0].id.toString());
    }
  }, [currentDivisionData?.employees, selectedEmployeeId]);

  // Get employee history data
  const getEmployeeHistory = () => {
    if (!currentDivisionData?.history || !selectedEmployeeId) return [];

    return currentDivisionData.history
      .filter((h) => h.employeeId.toString() === selectedEmployeeId)
      .sort((a, b) => a.id - b.id);
  };

  const employeeHistory = getEmployeeHistory();
  const hasHistoryData = employeeHistory.length > 0;

  // Create and update chart
  useEffect(() => {
    if (
      !chartRef.current ||
      !selectedEmployeeId ||
      !currentDivisionData ||
      !hasHistoryData
    ) {
      // Destroy chart if no data
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
      return;
    }

    const gridColor = "rgba(255, 255, 255, 0.1)";
    const tickColor = "#cbd5e1";

    const chartData = {
      labels: employeeHistory.map((h) => h.date),
      datasets: [
        {
          label: "Tren Poin",
          data: employeeHistory.map((h) => h.totalPoints),
          fill: false,
          borderColor: "rgb(75, 192, 192)",
          backgroundColor: "rgb(75, 192, 192)",
          tension: 0.1,
          pointBackgroundColor: "rgb(75, 192, 192)",
          pointBorderColor: "rgb(75, 192, 192)",
          pointHoverBackgroundColor: "rgb(75, 192, 192)",
          pointHoverBorderColor: "rgb(75, 192, 192)",
        },
      ],
    };

    // Destroy existing chart instance
    if (chartInstance.current) {
      chartInstance.current.destroy();
      chartInstance.current = null;
    }

    // Create new chart
    chartInstance.current = new ChartJS(chartRef.current, {
      type: "line",
      data: chartData,
      options: {
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { color: tickColor },
            title: {
              display: true,
              text: "Total Poin",
              color: tickColor,
            },
          },
          x: {
            grid: { color: gridColor },
            ticks: { color: tickColor },
            title: {
              display: true,
              text: "Periode",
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
            mode: "index",
            intersect: false,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${context.parsed.y!.toFixed(2)} poin`;
              },
            },
          },
        },
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "nearest",
          axis: "x",
          intersect: false,
        },
        elements: {
          point: {
            radius: 4,
            hoverRadius: 6,
          },
          line: {
            borderWidth: 2,
          },
        },
      },
    });

    // Cleanup function
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [
    currentDivisionData,
    selectedEmployeeId,
    hasHistoryData,
    employeeHistory,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, []);

  // Handle case when no data is available
  if (
    !currentDivisionData ||
    !currentDivisionData.employees ||
    currentDivisionData.employees.length === 0
  ) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">
        <div className="text-center">
          <div className="mb-2 text-slate-500 dark:text-slate-400">📊</div>
          <p className="text-slate-600 dark:text-slate-300">
            Tidak ada data karyawan tersedia
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 max-w-xs">
        <label
          htmlFor="trend-employee-selector"
          className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          Pilih Staff:
        </label>
        <select
          id="trend-employee-selector"
          className="w-full rounded-lg border-none bg-slate-100 p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700 dark:text-slate-200"
          value={selectedEmployeeId}
          onChange={(e) => setSelectedEmployeeId(e.target.value)}
          disabled={currentDivisionData.employees.length === 0}
        >
          {currentDivisionData.employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
        {hasHistoryData ? (
          // Show chart when data is available
          <div style={{ height: "300px" }}>
            <canvas ref={chartRef}></canvas>
          </div>
        ) : (
          // Show no data message when no history data
          <div className="flex h-64 items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-slate-400">📈</div>
              <p className="text-slate-500 dark:text-slate-400">
                Belum ada data historis untuk karyawan ini
              </p>
              <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
                Pilih karyawan lain atau tambahkan data historis
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrendChart;
