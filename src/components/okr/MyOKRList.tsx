"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import React, { useState } from "react";

export type Status = "ON_TRACK" | "AT_RISK" | "BEHIND" | "COMPLETED";

export interface KeyResult {
  id: string;
  title: string;
  currentValue: number;
  targetValue: number;
  unit: string;
}

export interface Objective {
  id: string;
  title: string;
  department: string;
  progress: number;
  status: Status;
  keyResults: KeyResult[];
  note?: string; // Optional note field
}

interface MyOKRListProps {
  objectives: Objective[];
  onUpdateKeyResult: (
    objId: string,
    krId: string,
    newValue: number,
  ) => void;
  onDeleteObjective: (id: string) => void;
}

const statusColors: Record<Status, string> = {
  ON_TRACK: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  AT_RISK: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  BEHIND: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  COMPLETED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400",
};

const statusLabels: Record<Status, string> = {
  ON_TRACK: "On Track",
  AT_RISK: "At Risk",
  BEHIND: "Behind",
  COMPLETED: "Completed",
};

const CircularProgress: React.FC<{ percentage: number }> = ({ percentage }) => {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  let colorClass = "text-indigo-600 dark:text-indigo-400";
  if (percentage >= 100) colorClass = "text-green-600 dark:text-green-400";
  else if (percentage < 30) colorClass = "text-red-600 dark:text-red-400";
  else if (percentage < 70) colorClass = "text-yellow-600 dark:text-yellow-400";

  return (
    <div className="relative flex items-center justify-center">
      <svg className="h-12 w-12 -rotate-90 transform">
        <circle
          className="text-slate-200 dark:text-slate-700"
          strokeWidth="4"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="24"
          cy="24"
        />
        <circle
          className={`${colorClass} transition-all duration-500 ease-out`}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="24"
          cy="24"
        />
      </svg>
      <span className="absolute text-xs font-bold text-slate-700 dark:text-slate-200">
        {Math.round(percentage)}%
      </span>
    </div>
  );
};

const ObjectiveCard: React.FC<{
  objective: Objective;
  index: number;
  onUpdateKeyResult: (objId: string, krId: string, newValue: number) => void;
  onDeleteObjective: (id: string) => void;
}> = ({ objective, index, onUpdateKeyResult, onDeleteObjective }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className="animate-slideIn mb-4 overflow-hidden rounded-xl bg-white shadow-sm transition-all duration-300 hover:shadow-md dark:bg-slate-800"
      style={{ animationDelay: `${index * 100}ms`, opacity: 0 }} // Start opacity 0 for animation
    >
      {/* Header */}
      <div
        className="flex cursor-pointer flex-col gap-4 p-5 sm:flex-row sm:items-center"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Progress & Info */}
        <div className="flex flex-1 items-center gap-4">
          <CircularProgress percentage={objective.progress} />
          
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {objective.department}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[objective.status]}`}
              >
                {statusLabels[objective.status]}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              {objective.title}
            </h3>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-200">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteObjective(objective.id);
            }}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400"
            title="Delete Objective"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Expanded Key Results */}
      {isExpanded && (
        <div className="animate-fadeIn border-t border-slate-100 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/50">
          <h4 className="mb-4 text-sm font-semibold text-slate-500 dark:text-slate-400">
            Key Results ({objective.keyResults.length})
          </h4>
          <div className="space-y-6">
            {objective.note && (
              <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200">
                <span className="font-semibold">Catatan:</span> {objective.note}
              </div>
            )}
            {objective.keyResults.map((kr) => (
              <div key={kr.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {kr.title}
                  </span>
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                    {kr.currentValue} / {kr.targetValue} {kr.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={kr.targetValue}
                  value={kr.currentValue}
                  onChange={(e) =>
                    onUpdateKeyResult(
                      objective.id,
                      kr.id,
                      Number(e.target.value),
                    )
                  }
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-slate-700"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MyOKRList: React.FC<MyOKRListProps> = ({
  objectives,
  onUpdateKeyResult,
  onDeleteObjective,
}) => {
  if (!objectives || objectives.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 py-16 text-center dark:border-slate-700 dark:bg-slate-800/50">
        <div className="mb-4 rounded-full bg-indigo-100 p-4 dark:bg-indigo-900/30">
          <Plus className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
          Belum ada OKR
        </h3>
        <p className="mt-2 max-w-sm text-slate-500 dark:text-slate-400">
          Mulai dengan membuat Objektif baru untuk memantau target pemasaran Anda.
        </p>
        <button className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700">
          Buat OKR Baru
        </button>
      </div>
    );
  }

  return (
    <div className="w-full">
      {objectives.map((obj, index) => (
        <ObjectiveCard
          key={obj.id}
          objective={obj}
          index={index}
          onUpdateKeyResult={onUpdateKeyResult}
          onDeleteObjective={onDeleteObjective}
        />
      ))}
    </div>
  );
};

export default MyOKRList;
