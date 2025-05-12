"use client";

import React from "react";

type ProgressBarProps = {
  progress: number;
  label: string;
  value: string;
  color?: string;
};

export default function ProgressBarCustom({
  progress,
  label,
  value,
  color = "blue",
}: ProgressBarProps) {
  const normalizedProgress = Math.min(Math.max(progress, 0), 100);

  const colorClasses = {
    blue: "bg-primary-500",
    red: "bg-red-600",
    green: "bg-green-600",
    yellow: "bg-yellow-500",
    purple: "bg-purple-600",
  };

  const progressColorClass =
    colorClasses[color as keyof typeof colorClasses] || colorClasses.blue;

  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-1 flex justify-between text-gray-700 dark:text-gray-300">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm font-medium">{value}</span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-gray-200 dark:bg-gray-400">
        <div
          className={`h-full rounded-full ${progressColorClass} transition-all duration-300 ease-in-out`}
          style={{ width: `${normalizedProgress}%` }}
        >
          <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
            {normalizedProgress}%
          </span>
        </div>
      </div>
    </div>
  );
}
