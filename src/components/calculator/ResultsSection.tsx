import React, { useState } from "react";
import { FcExport } from "react-icons/fc";
import { CalculationResult, DivisionData } from "../../types";
import { formatCurrency, getIndicatorColor } from "../../utils/formatters";

interface ResultsSectionProps {
  results: CalculationResult;
  onExport: (format: "excel" | "pdf") => void;
  bonusCalculationMethod: DivisionData["bonusCalculationMethod"];
}

const ResultsSection: React.FC<ResultsSectionProps> = ({
  results,
  onExport,
  bonusCalculationMethod,
}) => {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const {
    grandTotalPoin,
    finalBonus,
    activeMultiplier,
    kpiIndicator,
    omsetIndicator,
    totalOmsetRealisasi,
    totalOmsetTarget,
  } = results;

  const isPointsBased = bonusCalculationMethod === "POINTS_BASED";
  const isNonSales = bonusCalculationMethod === "NON_SALES";

  const renderPerformanceIndicator = () => {
    const hasThreshold = omsetIndicator && "threshold" in omsetIndicator;

    return (
      <div className="rounded-xl bg-slate-100 p-6 text-center ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
        <h3 className="text-md mb-2 font-medium text-slate-500 dark:text-slate-400">
          {isPointsBased ? "Indikator Performa" : "Indikator Omset"}
        </h3>
        <div
          className={`indicator-badge inline-block rounded-full px-4 py-2 text-center text-sm font-semibold text-white ${getIndicatorColor(omsetIndicator.name)}`}
        >
          {omsetIndicator.name}
        </div>
        <div className="mt-3 space-y-1 text-sm text-slate-500 dark:text-slate-400">
          {isPointsBased ? (
            <>
              <p>
                Poin Aktual:{" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {grandTotalPoin.toFixed(3)}
                </span>
              </p>
              <p>
                Target Poin:{" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {hasThreshold ? omsetIndicator.threshold : "N/A"}
                </span>
              </p>
            </>
          ) : (
            <>
              <p>
                Aktual:{" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatCurrency(totalOmsetRealisasi)}
                </span>
              </p>
              <p>
                Target:{" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {formatCurrency(totalOmsetTarget)}
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          Hasil Perhitungan
        </h2>
        <div className="relative inline-block text-left">
          <div>
            <button
              type="button"
              onClick={() => setExportMenuOpen(!exportMenuOpen)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-200 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
            >
              <FcExport className="bx bxs-download text-xl"></FcExport>
              <span>Export</span>
              <i className="bx bx-chevron-down -mr-1 ml-2 text-xl"></i>
            </button>
          </div>
          {exportMenuOpen && (
            <div className="ring-opacity-5 dark:ring-opacity-10 absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black focus:outline-none dark:bg-slate-800 dark:ring-white">
              <div className="py-1">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onExport("excel");
                    setExportMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <FcExport className="bx bxs-file-spreadsheet text-xl text-green-600"></FcExport>
                  <span>Export Excel (.xlsx)</span>
                </a>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onExport("pdf");
                    setExportMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <FcExport className="bx bxs-file-pdf text-xl text-red-600"></FcExport>
                  <span>Export PDF (.pdf)</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 p-8 text-center text-white shadow-lg shadow-blue-500/30 lg:col-span-1">
          <h3 className="text-lg font-medium opacity-80">GRAND TOTAL POIN</h3>
          <p className="mt-2 font-mono text-6xl font-bold">
            {grandTotalPoin.toFixed(3)}
          </p>
          {!isNonSales && (
            <p className="mt-2 text-sm opacity-80">
              Multiplier:{" "}
              <span className="text-lg font-bold">{activeMultiplier}</span>
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-2">
          <div className="rounded-xl bg-slate-100 p-6 text-center ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
            <h3 className="text-md mb-2 font-medium text-slate-500 dark:text-slate-400">
              Indikator KPI
            </h3>
            <div
              className={`indicator-badge inline-block rounded-full px-4 py-2 text-center text-sm font-semibold text-white ${kpiIndicator.color}`}
            >
              {kpiIndicator.name}
            </div>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Total Poin:{" "}
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {grandTotalPoin.toFixed(3)}
              </span>
            </p>
          </div>
          {!isNonSales && renderPerformanceIndicator()}
        </div>
        {!isNonSales && (
          <div className="mt-4 rounded-xl bg-white p-6 ring-1 ring-slate-200 lg:col-span-3 dark:bg-slate-800/50 dark:ring-slate-700">
            <div className="text-center">
              <h3 className="text-lg font-medium text-slate-500 dark:text-slate-400">
                Bonus yang Didapat:
              </h3>
              <p className="mt-1 text-5xl font-extrabold text-green-600 dark:text-green-400">
                {formatCurrency(finalBonus)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsSection;
