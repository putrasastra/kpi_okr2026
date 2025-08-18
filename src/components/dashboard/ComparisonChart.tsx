import {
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

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const ComparisonChart: React.FC = () => {
  const { currentDivisionData } = useContext(AppContext);

  if (!currentDivisionData) {
    return <div>Loading...</div>;
  }

  const data = currentDivisionData;
  const latestScores = data.employees.map((emp) => {
    const empHistory = data.history.filter((h) => h.employeeId === emp.id);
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
      },
    ],
  };

  const options = {
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { color: tickColor },
      },
      x: {
        grid: { display: false },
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
  };

  return (
    <div style={{ height: "300px" }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default ComparisonChart;
