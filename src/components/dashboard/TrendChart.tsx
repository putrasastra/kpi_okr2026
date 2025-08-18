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
import React, { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "../../context/AppContext";

// Register Chart.js components (including LineElement and PointElement for line charts)
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
);

const TrendChart: React.FC = () => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);
  const { currentDivisionData } = useContext(AppContext);

  console.log(currentDivisionData, "000");

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    currentDivisionData.employees[0]?.id.toString() || "",
  );

  useEffect(() => {
    if (
      currentDivisionData.employees.length > 0 &&
      !currentDivisionData.employees.find(
        (e) => e.id.toString() === selectedEmployeeId,
      )
    ) {
      setSelectedEmployeeId(currentDivisionData.employees[0].id.toString());
    }
  }, [currentDivisionData.employees, selectedEmployeeId]);

  useEffect(() => {
    if (!chartRef.current || !selectedEmployeeId) return;

    const data = currentDivisionData;
    console.log(data);

    const employeeHistory = data.history
      .filter((h) => h.employeeId.toString() === selectedEmployeeId)
      .sort((a, b) => a.id - b.id);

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
        },
      ],
    };

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new ChartJS(chartRef.current, {
      type: "line",
      data: chartData,
      options: {
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { color: tickColor },
          },
          x: {
            grid: { color: gridColor },
            ticks: { color: tickColor },
          },
        },
        plugins: {
          legend: {
            labels: {
              color: tickColor,
            },
          },
        },
        responsive: true,
        maintainAspectRatio: false,
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [currentDivisionData, selectedEmployeeId]);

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
          className="w-full rounded-lg border-none bg-slate-100 p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-slate-700"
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
      <div style={{ height: "300px" }}>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};

export default TrendChart;
